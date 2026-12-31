import { describe, expect, it } from 'vitest';
import {
  TIER_1_JURISDICTIONS,
  TIER_2_JURISDICTIONS,
  TIER_3_DISPUTED_JURISDICTIONS,
  lookupJurisdiction,
} from '../../data/jurisdictions';
import {
  CORROBORATED_COMPANY_TYPES,
  SECONDARY_UNVERIFIED_COMPANY_TYPES,
  INFORMAL_ALIASES,
  lookupCompanyType,
} from '../../data/companyTypes';
import {
  NIC_2008_ENTRIES,
  NIC_2008_META,
  NIC_LEGACY_CAVEAT_MAX_YEAR,
  NIC_LEGACY_CAVEAT_MIN_YEAR,
  isLegacyNicCaveatYear,
  lookupNic2008,
} from '../../data/nicLookup';

describe('Reference Data Integrity (REF-28)', () => {
  it('maintains exact disjoint Jurisdiction Tiers 1 (16), 2 (23), and 3 (14)', () => {
    const t1 = Object.keys(TIER_1_JURISDICTIONS);
    const t2 = Object.keys(TIER_2_JURISDICTIONS);
    const t3 = Object.keys(TIER_3_DISPUTED_JURISDICTIONS);

    expect(t1).toHaveLength(16);
    expect(t2).toHaveLength(23);
    expect(t3).toHaveLength(14);
    expect(t1.length + t2.length).toBe(39);

    const set1 = new Set(t1);
    const set2 = new Set(t2);
    const set3 = new Set(t3);

    for (const code of t1) {
      expect(code).toMatch(/^[A-Z]{2}$/);
      expect(set2.has(code)).toBe(false);
      expect(set3.has(code)).toBe(false);
      expect(TIER_1_JURISDICTIONS[code]?.code).toBe(code);
    }
    for (const code of t2) {
      expect(code).toMatch(/^[A-Z]{2}$/);
      expect(set1.has(code)).toBe(false);
      expect(set3.has(code)).toBe(false);
      expect(TIER_2_JURISDICTIONS[code]?.code).toBe(code);
    }
    for (const code of t3) {
      expect(code).toMatch(/^[A-Z]{2}$/);
      expect(set1.has(code)).toBe(false);
      expect(set2.has(code)).toBe(false);
      expect(TIER_3_DISPUTED_JURISDICTIONS[code]?.code).toBe(code);
    }

    // UP corroborated in Phase 1; TN, WB, HR remain Tier 2 pending live CSV audit
    expect(lookupJurisdiction('UP')?.tier).toBe('tier_1_corroborated');
    expect(lookupJurisdiction('TN')?.tier).toBe('tier_2_baseline_secondary');
    expect(lookupJurisdiction('WB')?.tier).toBe('tier_2_baseline_secondary');
    expect(lookupJurisdiction('HR')?.tier).toBe('tier_2_baseline_secondary');
  });

  it('maintains disjoint Company Type lists: Corroborated (8), Secondary Unverified (4), Informal Aliases (2)', () => {
    const corr = Object.keys(CORROBORATED_COMPANY_TYPES);
    const sec = Object.keys(SECONDARY_UNVERIFIED_COMPANY_TYPES);
    const inf = Object.keys(INFORMAL_ALIASES);

    expect(corr).toHaveLength(8);
    expect(sec).toEqual(['FLC', 'ULT', 'ULL', 'GAP']);
    expect(inf).toEqual(['NPO', 'ULC']);

    const all = [...corr, ...sec, ...inf];
    expect(new Set(all).size).toBe(all.length);

    for (const code of sec) {
      const entry = lookupCompanyType(code);
      expect(entry?.registryTier).toBe('secondary_unverified');
      expect(entry?.verificationStatus).toBe('secondary_unverified');
      expect(entry?.sourceAttribution.length).toBeGreaterThan(10);
    }
  });

  it('validates extracted MoSPI NIC-2008 dataset provenance, format, and hierarchy consistency', () => {
    const keys = Object.keys(NIC_2008_ENTRIES);

    expect(NIC_2008_META.sourceFileSha256).toMatch(/^[0-9a-f]{64}$/);
    expect(NIC_2008_META.sourceReportedSubclassCount).toBe(1304);
    expect(NIC_2008_META.extractedSubclassCount).toBe(keys.length);
    expect(NIC_2008_META.duplicateCodesFound).toBe(0);
    expect(keys.length).toBeGreaterThan(1250);

    const documentedAnomalyCodes = new Set(NIC_2008_META.hierarchyAnomalies.map((a) => a.pdfCode));

    for (const code of keys) {
      const entry = NIC_2008_ENTRIES[code];
      expect(entry).toBeDefined();
      expect(code).toMatch(/^[0-9]{5}$/);
      expect(entry?.code).toBe(code);
      expect(entry?.section).toMatch(/^[A-U]$/);
      expect(entry?.division).toMatch(/^[0-9]{2}$/);
      expect(entry?.description.trim().length).toBeGreaterThan(3);

      // Every non-anomalous NIC code's first 2 digits must match its declared Division
      if (!documentedAnomalyCodes.has(code)) {
        expect(code.slice(0, 2)).toBe(entry?.division);
      }
    }

    // Directly verified MoSPI fixtures from docs/test-case-matrix.md
    expect(lookupNic2008('62011')?.division).toBe('62');
    expect(lookupNic2008('27101')?.division).toBe('27');
    expect(lookupNic2008('52101')?.division).toBe('52');
    expect(lookupNic2008('85101')?.division).toBe('85');
    expect(lookupNic2008('27100')).toBeUndefined();
    expect(lookupNic2008('72900')).toBeUndefined();
  });

  it('enforces centralized ADR-013 legacy caveat range (1 <= year <= 2008, excluding 0000)', () => {
    expect(NIC_LEGACY_CAVEAT_MIN_YEAR).toBe(1);
    expect(NIC_LEGACY_CAVEAT_MAX_YEAR).toBe(2008);
    expect(isLegacyNicCaveatYear(0)).toBe(false);
    expect(isLegacyNicCaveatYear(1)).toBe(true);
    expect(isLegacyNicCaveatYear(2008)).toBe(true);
    expect(isLegacyNicCaveatYear(2009)).toBe(false);
  });
});
