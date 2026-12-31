// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../App';

const FIXED_2026_IST_MS = Date.parse('2026-12-31T10:00:00+05:30');

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Category 14 & EXP-06: UI Workflows, Accessibility & Security', () => {
  it('UI-01: renders persistent disclaimer and clean empty state on initial load', () => {
    render(<App nowMs={FIXED_2026_IST_MS} />);
    expect(screen.getByText(/Not MCA21 registry-verified/i)).toBeInTheDocument();
    expect(screen.getByText(/Ready to validate Indian CIN & LLPIN formats/i)).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('UI-02, UI-03 & UI-07: loads hypothetical sample, validates, filters via aria-pressed, and manages dialog focus/Escape', async () => {
    const user = userEvent.setup();
    render(<App nowMs={FIXED_2026_IST_MS} />);

    // Load hypothetical sample & verify fixture banner
    const loadBtns = screen.getAllByRole('button', { name: /Load Hypothetical Sample/i });
    const firstLoadBtn = loadBtns[0];
    expect(firstLoadBtn).toBeDefined();
    if (!firstLoadBtn) throw new Error('Expected Load Hypothetical Sample button');
    await user.click(firstLoadBtn);
    expect(screen.getByText(/Hypothetical sample batch loaded/i)).toBeInTheDocument();

    // Validate
    await user.click(screen.getByRole('button', { name: /Validate Identifiers/i }));

    // Table renders with semantic scope="col" headers
    const table = await screen.findByRole('table');
    const colHeaders = within(table).getAllByRole('columnheader');
    expect(colHeaders.length).toBeGreaterThanOrEqual(5);
    for (const th of colHeaders) {
      expect(th).toHaveAttribute('scope', 'col');
    }

    // Compact table status badges appear
    expect(within(table).getAllByText('Format Valid').length).toBeGreaterThan(0);

    // Click Warnings filter card -> aria-pressed="true"
    const warningsFilter = screen.getByRole('button', { name: /Warnings/i });
    expect(warningsFilter).toHaveAttribute('aria-pressed', 'false');
    await user.click(warningsFilter);
    expect(warningsFilter).toHaveAttribute('aria-pressed', 'true');

    // Open detail dialog for first visible row and test Escape + focus restoration
    const inspectBtn = within(table).getAllByRole('button', { name: /Inspect row/i })[0];
    expect(inspectBtn).toBeDefined();
    if (!inspectBtn) throw new Error('Expected Inspect button');
    await user.click(inspectBtn);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(inspectBtn);
  });

  it('UI-04 & UI-05: shows LLPIN opacity without state/year fields, FLC secondary badge, and legacy NIC caveat', async () => {
    const user = userEvent.setup();
    render(<App nowMs={FIXED_2026_IST_MS} />);

    const textarea = screen.getByLabelText(/Enter CINs and\/or LLPINs/i);
    await user.type(textarea, 'AAA1234\nU62011DL2020FLC123456\nU52101MH2002PTC123456');
    await user.click(screen.getByRole('button', { name: /Validate Identifiers/i }));

    const table = await screen.findByRole('table');

    // Inspect normalized LLPIN AAA1234
    await user.click(within(table).getByRole('button', { name: /Inspect row 1/i }));
    const llpinDialog = screen.getByRole('dialog');
    expect(
      within(llpinDialog).getByText(
        /Syntactically Valid with Warnings \(Not MCA Registry-Verified\)/i,
      ),
    ).toBeInTheDocument();
    expect(within(llpinDialog).getByText('AAA1234')).toBeInTheDocument();
    expect(within(llpinDialog).getByRole('heading', { name: 'AAA-1234' })).toBeInTheDocument();
    expect(within(llpinDialog).getAllByText('AAA-1234').length).toBeGreaterThanOrEqual(2);
    expect(within(llpinDialog).getByText(/does NOT encode state/i)).toBeInTheDocument();
    expect(within(llpinDialog).queryByText(/Year of Incorporation/i)).not.toBeInTheDocument();
    await user.keyboard('{Escape}');

    // Inspect FLC secondary-unverified CIN
    await user.click(within(table).getByRole('button', { name: /Inspect row 2/i }));
    const flcDialog = screen.getByRole('dialog');
    expect(
      within(flcDialog).getByText(/Secondary-Source Documented — Not Officially Verified/i),
    ).toBeInTheDocument();
    await user.keyboard('{Escape}');

    // Inspect legacy NIC collision CIN (2002)
    await user.click(within(table).getByRole('button', { name: /Inspect row 3/i }));
    const legacyDialog = screen.getByRole('dialog');
    expect(
      within(legacyDialog).getByText(
        /NIC-2008 Reference Match — Historical Classification May Differ/i,
      ),
    ).toBeInTheDocument();
  });

  it('UI-06: renders <script>alert(1)</script> purely as inert text with UNKNOWN_IDENTIFIER_FORMAT', async () => {
    const user = userEvent.setup();
    render(<App nowMs={FIXED_2026_IST_MS} />);

    const textarea = screen.getByLabelText(/Enter CINs and\/or LLPINs/i);
    await user.type(textarea, '<script>alert(1)</script>');
    await user.click(screen.getByRole('button', { name: /Validate Identifiers/i }));

    const table = await screen.findByRole('table');
    expect(within(table).getByText(/Raw:\s*<script>alert\(1\)<\/script>/)).toBeInTheDocument();
    expect(document.querySelectorAll('script')).toHaveLength(0);

    await user.click(within(table).getByRole('button', { name: /Inspect row 1/i }));
    expect(
      within(screen.getByRole('dialog')).getByText(/UNKNOWN_IDENTIFIER_FORMAT/),
    ).toBeInTheDocument();
  });

  it('UI-08, UI-10 & EXP-06: handles pagination >50 rows, empty filter match, mobile cards, and clipboard failure', async () => {
    const user = userEvent.setup();

    // Mock clipboard rejection (EXP-06)
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: vi.fn().mockRejectedValue(new Error('Permission denied')),
      },
    });

    render(<App nowMs={FIXED_2026_IST_MS} />);
    const textarea = screen.getByLabelText(/Enter CINs and\/or LLPINs/i);
    const batch65 = Array.from(
      { length: 65 },
      (_, i) => `AAA-${String(i + 1).padStart(4, '0')}`,
    ).join('\n');

    await user.click(textarea);
    await user.paste(batch65);
    await user.click(screen.getByRole('button', { name: /Validate Identifiers/i }));

    expect(await screen.findByText(/Showing 1–50 of 65 results/i)).toBeInTheDocument();
    // Mobile ResultCardList is also mounted in DOM for responsive <768px rendering (UI-10)
    expect(screen.getByLabelText('Validation results list')).toBeInTheDocument();

    // Next page -> shows 51-65
    await user.click(screen.getByRole('button', { name: /^Next$/i }));
    expect(screen.getByText(/Showing 51–65 of 65 results/i)).toBeInTheDocument();

    // Clipboard failure shows accessible alert fallback (EXP-06)
    await user.click(screen.getByRole('button', { name: /Copy Summary/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Clipboard access was denied/i);

    // Search with no match renders empty filter state
    await user.type(screen.getByPlaceholderText(/Search results/i), 'NONEXISTENT_XYZ');
    expect(screen.getByText(/No results match your active filter/i)).toBeInTheDocument();
  });

  it('UI-09: cancels in-flight chunked batch cleanly on Clear without stale results flashing', async () => {
    const user = userEvent.setup();
    render(<App nowMs={FIXED_2026_IST_MS} />);

    const textarea = screen.getByLabelText(/Enter CINs and\/or LLPINs/i);
    const list800 = Array.from({ length: 800 }, () => 'AAA-1234').join('\n');
    await user.click(textarea);
    await user.paste(list800);

    await user.click(screen.getByRole('button', { name: /Validate Identifiers/i }));
    await user.click(screen.getByRole('button', { name: /Cancel & Clear/i }));

    await waitFor(() => {
      expect(screen.queryByRole('table')).not.toBeInTheDocument();
      expect(screen.getByText(/Ready to validate Indian CIN & LLPIN formats/i)).toBeInTheDocument();
    });
  });

  it('UI-11: updates live entry count, supports Ctrl+Enter submit, renders CIN anatomy, and traps modal Tab focus + body scroll lock', async () => {
    const user = userEvent.setup();
    render(<App nowMs={FIXED_2026_IST_MS} />);

    const textarea = screen.getByLabelText(/Enter CINs and\/or LLPINs/i);
    await user.click(textarea);
    await user.paste('U62011DL2020PTC123456\nAAA-1234');

    // Live entry count estimate updates before submission
    expect(screen.getByTestId('live-entry-count')).toHaveTextContent('2 entries');

    // Ctrl+Enter submits validation from textarea
    await user.keyboard('{Control>}{Enter}{/Control}');

    const table = await screen.findByRole('table');
    expect(within(table).getByText('U62011DL2020PTC123456')).toBeInTheDocument();

    // Filter to CIN -> toolbar reports active filtered count
    await user.click(screen.getByRole('button', { name: /^CIN$/i }));
    expect(screen.getByText(/1 of 2 shown/i)).toBeInTheDocument();

    // Open CIN detail drawer -> verify anatomy strip, aria-describedby, body scroll lock, and Tab focus trap
    const inspectBtn = within(table).getByRole('button', { name: /Inspect row 1/i });
    await user.click(inspectBtn);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-describedby');
    expect(document.body.classList.contains('drawer-open')).toBe(true);
    expect(
      within(dialog).getByText(/CIN Positional Anatomy \(21 Characters\)/i),
    ).toBeInTheDocument();

    const closeBtn = within(dialog).getByRole('button', { name: /Close detail dialog/i });
    const copyBtn = within(dialog).getByRole('button', { name: /Copy Identifier/i });
    expect(document.activeElement).toBe(closeBtn);

    // Tab moves from Close -> Copy -> wraps back to Close (never leaves dialog)
    await user.tab();
    expect(document.activeElement).toBe(copyBtn);
    await user.tab();
    expect(document.activeElement).toBe(closeBtn);

    // Shift+Tab wraps backward from Close -> Copy
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(copyBtn);

    // Escape closes dialog, unlocks body scroll, and restores focus to trigger
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.body.classList.contains('drawer-open')).toBe(false);
    expect(document.activeElement).toBe(inspectBtn);
  });
});
