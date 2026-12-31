// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../App';
import { ErrorBoundary } from '../../components/ErrorBoundary';

const FIXED_2026_IST_MS = Date.parse('2026-12-31T10:00:00+05:30');

afterEach(() => {
  cleanup();
  document.body.classList.remove('drawer-open');
  vi.restoreAllMocks();
});

describe('Phase 4 End-to-End Functional Scenarios (A–F) & Resilience', () => {
  it('Scenario A & B: first-time visitor CIN decoding and LLPIN missing-hyphen normalization workflow', async () => {
    const user = userEvent.setup();
    render(<App nowMs={FIXED_2026_IST_MS} />);

    // Skip link & disclaimer present on first load
    expect(screen.getByRole('link', { name: /Skip to main content/i })).toHaveAttribute(
      'href',
      '#main-content',
    );
    expect(screen.getByText(/Not MCA21 registry-verified/i)).toBeInTheDocument();
    expect(screen.getByText(/Ready to validate Indian CIN & LLPIN formats/i)).toBeInTheDocument();

    // Enter synthetic CIN + unhyphenated LLPIN
    const textarea = screen.getByLabelText(/Enter CINs and\/or LLPINs/i);
    await user.click(textarea);
    await user.paste('U62011DL2020PTC123456\naaa1234');
    await user.click(screen.getByRole('button', { name: /Validate Identifiers/i }));

    const table = await screen.findByRole('table');
    expect(within(table).getByText('U62011DL2020PTC123456')).toBeInTheDocument();
    expect(within(table).getByText('AAA-1234')).toBeInTheDocument();
    expect(within(table).getByText(/Raw:\s*aaa1234/)).toBeInTheDocument();

    // Inspect CIN
    await user.click(within(table).getByRole('button', { name: /Inspect row 1/i }));
    const cinDialog = screen.getByRole('dialog');
    expect(within(cinDialog).getByText(/Delhi \(NCT of Delhi\)/i)).toBeInTheDocument();
    expect(within(cinDialog).getByText(/not_verified_offline/)).toBeInTheDocument();
    await user.keyboard('{Escape}');

    // Inspect normalized LLPIN
    await user.click(within(table).getByRole('button', { name: /Inspect row 2/i }));
    const llpinDialog = screen.getByRole('dialog');
    expect(within(llpinDialog).getByText(/LLPIN_NORMALIZED_HYPHEN_INSERTED/)).toBeInTheDocument();
    expect(within(llpinDialog).getByText('aaa1234')).toBeInTheDocument();
    expect(within(llpinDialog).getByRole('heading', { name: 'AAA-1234' })).toBeInTheDocument();
    expect(within(llpinDialog).queryByText(/State \/ ROC Jurisdiction/i)).not.toBeInTheDocument();
    await user.keyboard('{Escape}');
  });

  it('Scenario C, D & F: mixed 55-row batch, XSS inert rendering, filtering, pagination, exports & copy', async () => {
    const user = userEvent.setup();

    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: writeTextMock },
    });

    const createdBlobs: Blob[] = [];
    const createObjectUrlMock = vi.fn((blob: Blob) => {
      createdBlobs.push(blob);
      return 'blob:mock-url';
    });
    const revokeObjectUrlMock = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: createObjectUrlMock,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: revokeObjectUrlMock,
    });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    render(<App nowMs={FIXED_2026_IST_MS} />);

    const lines = [
      'U62011DL2020PTC123456',
      'U62011DL2020PTC123456',
      'aaa1234',
      'ABCDE1234F',
      '<svg onload=alert(1)>',
      '<img src=x onerror=alert(1)>',
      '=CMD()',
      ...Array.from({ length: 48 }, (_, i) => `AAA-${String(i + 100).padStart(4, '0')}`),
    ];

    const textarea = screen.getByLabelText(/Enter CINs and\/or LLPINs/i);
    await user.click(textarea);
    await user.paste(lines.join('\n'));
    await user.click(screen.getByRole('button', { name: /Validate Identifiers/i }));

    // Semantic landmark region wraps the results table
    const tableRegion = await screen.findByRole('region', { name: /Validation results table/i });
    expect(within(tableRegion).getByRole('table')).toBeInTheDocument();

    // Zero injected XSS elements in DOM
    expect(document.querySelectorAll('img')).toHaveLength(0);
    expect(document.querySelectorAll('svg[onload]')).toHaveLength(0);

    // Pagination works (55 rows -> Page 1 shows 1-50, Page 2 shows 51-55)
    expect(screen.getByText(/Showing 1–50 of 55 results/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Next$/i }));
    expect(screen.getByText(/Showing 51–55 of 55 results/i)).toBeInTheDocument();

    // Filter to Out of Scope -> shows PAN only
    await user.click(screen.getByRole('button', { name: /^Out of Scope$/i }));
    expect(screen.getByText(/1 of 55 shown/i)).toBeInTheDocument();

    // Mobile card list renders matching record too (Scenario F)
    const mobileList = screen.getByLabelText('Validation results list');
    expect(within(mobileList).getByText('ABCDE1234F')).toBeInTheDocument();

    // Scenario D: Export CSV, Export JSON, and Copy Summary
    await user.click(screen.getByRole('button', { name: /Export CSV/i }));
    await user.click(screen.getByRole('button', { name: /Export JSON/i }));
    await user.click(screen.getByRole('button', { name: /Copy Summary/i }));

    expect(createObjectUrlMock).toHaveBeenCalledTimes(2);
    expect(createdBlobs).toHaveLength(2);
    // Deferred URL revocation (does not synchronously kill Blob URL before Safari/Firefox download starts)
    expect(revokeObjectUrlMock).toHaveBeenCalledTimes(0);

    expect(writeTextMock).toHaveBeenCalledTimes(1);
    const copiedText = String(writeTextMock.mock.calls[0]?.[0] ?? '');
    expect(copiedText).toContain('Not MCA Registry-Verified');
    expect(copiedText).toContain('ABCDE1234F');
  });

  it('Scenario E: cancels >500-entry run and replaces with a fresh 2-entry run without stale overwrite', async () => {
    const user = userEvent.setup();
    render(<App nowMs={FIXED_2026_IST_MS} />);

    const textarea = screen.getByLabelText(/Enter CINs and\/or LLPINs/i);
    const list800 = Array.from({ length: 800 }, () => 'AAA-1234').join('\n');

    await user.click(textarea);
    await user.paste(list800);
    await user.click(screen.getByRole('button', { name: /Validate Identifiers/i }));
    await user.click(screen.getByRole('button', { name: /Cancel & Clear/i }));

    await user.click(textarea);
    await user.paste('U62011DL2020PTC123456\nAAA-1234');
    await user.click(screen.getByRole('button', { name: /Validate Identifiers/i }));

    await waitFor(() => {
      expect(screen.getByText(/Showing 1–2 of 2 results/i)).toBeInTheDocument();
    });
  });

  it('ErrorBoundary renders accessible recovery fallback on unexpected render failure', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    function BrokenChild(): never {
      throw new Error('Synthetic render failure');
    }

    render(
      <ErrorBoundary>
        <BrokenChild />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent(/Something went wrong/i);
    expect(screen.getByText(/No identifiers were uploaded/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Reload Application/i })).toBeInTheDocument();
    consoleErrorSpy.mockRestore();
  });
});
