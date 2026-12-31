import { describe, expect, it } from 'vitest';
import { checkIdentifier } from '../../services/checkIdentifier';
import { wasNormalized } from '../../utils/normalize';

const FIXED_2026_IST_MS = Date.parse('2026-12-31T10:00:00+05:30');
const IST_ROLLOVER_2027_MS = Date.parse('2026-12-31T20:00:00Z'); // 2027-01-01T01:30:00+05:30

describe('Category 1: CIN Structural Validation (Hypothetical Fixtures)', () => {
  it('CIN-01: validates canonical modern CIN with NIC-2008 reference_catalog_match', () => {
    const res = checkIdentifier('U62011DL2020PTC123456', { nowMs: FIXED_2026_IST_MS });
    expect(res.candidateType).toBe('CIN');
    expect(res.identifierType).toBe('CIN');
    expect(res.status).toBe('valid');
    expect(res.errors).toEqual([]);
    expect(res.warnings).toEqual([]);
    expect(res.infos).toEqual([]);
    expect(wasNormalized(res)).toBe(false);
    expect(res.registryVerificationStatus).toBe('not_verified_offline');
    expect(res.structural).toMatchObject({ lengthOk: true, alphabetOk: true, patternOk: true });
    expect(res.decoded.kind).toBe('CIN');
    if (res.decoded.kind === 'CIN') {
      expect(res.decoded.nicCode.verificationStatus).toBe('reference_catalog_match');
      expect(res.decoded.nicCode.classificationVersion).toBe('NIC-2008');
      expect(res.decoded.nicCode.matchQualifier).toBe('NIC-2008 Reference Match');
    }
  });

  it('CIN-02: validates listed legacy CIN whose 27100 NIC is absent from NIC-2008', () => {
    const res = checkIdentifier('L27100MH1995PLC123456', { nowMs: FIXED_2026_IST_MS });
    expect(res.candidateType).toBe('CIN');
    expect(res.identifierType).toBe('CIN');
    expect(res.status).toBe('valid');
    expect(res.errors).toEqual([]);
    expect(res.warnings).toEqual([]);
    expect(res.infos.map((i) => i.code)).toEqual(['CIN_NIC_NOT_IN_2008']);
    if (res.decoded.kind === 'CIN') {
      expect(res.decoded.listingStatus.value).toBe('listed');
      expect(res.decoded.listingStatus.isPotentiallyStale).toBe(true);
    }
  });

  it.each([
    ['CIN-03', 'U62011DL2020PTC12345', ['CIN_INVALID_LENGTH'], undefined],
    ['CIN-04', 'U62011DL2020PTC1234567', ['CIN_INVALID_LENGTH'], undefined],
    ['CIN-05', 'X62011DL2020PTC123456', ['CIN_INVALID_LISTING_STATUS'], [1, 1]],
    ['CIN-06', 'U62A11DL2020PTC123456', ['CIN_INVALID_NIC_FORMAT'], [2, 6]],
    ['CIN-07', 'U62011D12020PTC123456', ['CIN_INVALID_JURISDICTION_FORMAT'], [7, 8]],
    ['CIN-08', 'U62011DL20A0PTC123456', ['CIN_INVALID_YEAR_FORMAT'], [9, 12]],
    ['CIN-09', 'U62011DL2020P1C123456', ['CIN_INVALID_COMPANY_TYPE_FORMAT'], [13, 15]],
    ['CIN-10', 'U62011DL2020PTC12345A', ['CIN_INVALID_SERIAL_FORMAT'], [16, 21]],
    ['CIN-11', 'U 62011 DL 2020 PTC 123456', ['CIN_UNEXPECTED_SEPARATOR'], undefined],
    ['CIN-12', 'U-62011-DL-2020-PTC-123456', ['CIN_UNEXPECTED_SEPARATOR'], undefined],
    [
      'CIN-13',
      'U62A11D12020PTC123456',
      ['CIN_INVALID_NIC_FORMAT', 'CIN_INVALID_JURISDICTION_FORMAT'],
      [2, 6],
    ],
  ])('%s: routes malformed CIN candidate %s deterministically', (_id, input, codes, firstRange) => {
    const res = checkIdentifier(input, { nowMs: FIXED_2026_IST_MS });
    expect(res.candidateType).toBe('CIN');
    expect(res.identifierType).toBe('UNKNOWN');
    expect(res.status).toBe('invalid');
    expect(res.errors.map((e) => e.code)).toEqual(codes);
    if (firstRange) {
      expect(res.errors[0]?.positionRange).toEqual(firstRange);
    }
  });
});

describe('Category 4: Reference Codes, Tiers & Legacy NIC Caveats (Hypothetical Fixtures)', () => {
  it.each([
    ['REF-01', 'U62011PN2020PTC123456', 'corroborated_real_entity'],
    ['REF-02', 'U62011TZ2020PTC123456', 'corroborated_real_entity'],
    ['REF-03', 'U62011LH2020PTC123456', 'corroborated_real_entity'],
    ['REF-04', 'U62011TG2020PTC123456', 'corroborated_real_entity'],
    ['REF-05', 'U62011OR2020PTC123456', 'corroborated_real_entity'],
    ['REF-06', 'U62011UR2020PTC123456', 'corroborated_real_entity'],
  ])('%s: accepts corroborated multi-ROC/regional code %s with info context', (_id, input, ver) => {
    const res = checkIdentifier(input, { nowMs: FIXED_2026_IST_MS });
    expect(res.status).toBe('valid');
    expect(res.warnings).toEqual([]);
    expect(res.infos.map((i) => i.code)).toEqual(['CIN_JURISDICTION_CONTEXT']);
    if (res.decoded.kind === 'CIN') {
      expect(res.decoded.jurisdiction.verificationStatus).toBe(ver);
    }
  });

  it.each([
    ['REF-07', 'U62011TS2020PTC123456'],
    ['REF-08', 'U62011OD2024PTC123456'],
    ['REF-09', 'U62011UT2024PTC123456'],
    ['REF-10', 'U62011LA2024PTC123456'],
    ['REF-11', 'U62011ME2026PTC123456'],
    ['REF-12', 'U62011DC2026PTC123456'],
  ])('%s: warns (never hard-rejects) disputed jurisdiction %s', (_id, input) => {
    const res = checkIdentifier(input, { nowMs: FIXED_2026_IST_MS });
    expect(res.status).toBe('valid_with_warnings');
    expect(res.warnings.map((w) => w.code)).toEqual(['CIN_JURISDICTION_UNVERIFIED_OR_DISPUTED']);
    if (res.decoded.kind === 'CIN') {
      expect(res.decoded.jurisdiction.verificationStatus).toBe('disputed');
    }
  });

  it('REF-13: warns on unknown 2-letter jurisdiction while preserving structural validity', () => {
    const res = checkIdentifier('U62011ZZ2020PTC123456', { nowMs: FIXED_2026_IST_MS });
    expect(res.status).toBe('valid_with_warnings');
    expect(res.structural.patternOk).toBe(true);
    expect(res.warnings.map((w) => w.code)).toEqual(['CIN_JURISDICTION_UNKNOWN']);
  });

  it.each([
    ['REF-14a', 'U62011DL2020FLC123456'],
    ['REF-14b', 'U62011DL2020ULT123456'],
    ['REF-14c', 'U62011DL2020ULL123456'],
    ['REF-14d', 'U62011DL2020GAP123456'],
  ])('%s: warns on secondary-unverified company type %s with provenance', (_id, input) => {
    const res = checkIdentifier(input, { nowMs: FIXED_2026_IST_MS });
    expect(res.status).toBe('valid_with_warnings');
    expect(res.warnings.map((w) => w.code)).toEqual(['CIN_COMPANY_TYPE_SECONDARY_UNVERIFIED']);
    if (res.decoded.kind === 'CIN') {
      expect(res.decoded.companyType.registryTier).toBe('secondary_unverified');
      expect(res.decoded.companyType.decodedLabel).toContain('not officially verified');
    }
  });

  it.each([
    ['REF-15', 'U62011DL2020NPO123456', 'CIN_COMPANY_TYPE_INFORMAL_ALIAS'],
    ['REF-16', 'U62011DL2020ULC123456', 'CIN_COMPANY_TYPE_INFORMAL_ALIAS'],
    ['REF-17', 'U62011DL2020XYZ123456', 'CIN_COMPANY_TYPE_UNKNOWN'],
  ])('%s: warns on informal alias / unknown company type %s', (_id, input, code) => {
    const res = checkIdentifier(input, { nowMs: FIXED_2026_IST_MS });
    expect(res.status).toBe('valid_with_warnings');
    expect(res.structural.patternOk).toBe(true);
    expect(res.warnings.map((w) => w.code)).toEqual([code]);
  });

  it('REF-18: accepts all 8 corroborated company types cleanly', () => {
    for (const type of ['PTC', 'PLC', 'OPC', 'GOI', 'SGC', 'NPL', 'FTC', 'GAT']) {
      const res = checkIdentifier(`U62011DL2020${type}123456`, { nowMs: FIXED_2026_IST_MS });
      expect(res.status).toBe('valid');
      expect(res.warnings).toEqual([]);
    }
  });

  it('REF-19 / REF-20 / REF-21 / REF-22: handles legacy NIC, 99999, 00000, and 000000 serial', () => {
    const r19 = checkIdentifier('U72900DL2005PTC123456', { nowMs: FIXED_2026_IST_MS });
    expect(r19.status).toBe('valid');
    expect(r19.infos.map((i) => i.code)).toEqual(['CIN_NIC_NOT_IN_2008']);

    const r20 = checkIdentifier('U99999MH1980PLC123456', { nowMs: FIXED_2026_IST_MS });
    expect(r20.status).toBe('valid');
    expect(r20.infos.map((i) => i.code)).toEqual(['CIN_NIC_LEGACY_PLACEHOLDER']);

    const r21 = checkIdentifier('U00000DL2020PTC123456', { nowMs: FIXED_2026_IST_MS });
    expect(r21.status).toBe('valid_with_warnings');
    expect(r21.warnings.map((w) => w.code)).toEqual(['CIN_NIC_ZERO_CODE']);

    const r22 = checkIdentifier('U62011DL2020PTC000000', { nowMs: FIXED_2026_IST_MS });
    expect(r22.status).toBe('valid_with_warnings');
    expect(r22.warnings.map((w) => w.code)).toEqual(['CIN_ZERO_SERIAL']);
  });

  it('REF-23 & REF-24: verifies UP (Tier 1) and TN/WB/HR (Tier 2 baseline_secondary)', () => {
    const up = checkIdentifier('U62011UP2021OPC123456', { nowMs: FIXED_2026_IST_MS });
    expect(up.status).toBe('valid');
    if (up.decoded.kind === 'CIN') {
      expect(up.decoded.jurisdiction.verificationStatus).toBe('corroborated_real_entity');
    }

    for (const code of ['TN', 'WB', 'HR']) {
      const res = checkIdentifier(`U62011${code}2020PTC123456`, { nowMs: FIXED_2026_IST_MS });
      expect(res.status).toBe('valid');
      if (res.decoded.kind === 'CIN') {
        expect(res.decoded.jurisdiction.verificationStatus).toBe('baseline_secondary');
      }
    }
  });

  it('REF-25 / REF-26 / REF-27: applies ADR-013 NIC-2008 legacy caveat (1..2008) & reference_catalog_match', () => {
    const r25 = checkIdentifier('U52101MH2002PTC123456', { nowMs: FIXED_2026_IST_MS });
    expect(r25.status).toBe('valid');
    expect(r25.infos.map((i) => i.code)).toEqual(['CIN_NIC_LEGACY_VERSION_CAVEAT']);
    if (r25.decoded.kind === 'CIN') {
      expect(r25.decoded.nicCode.verificationStatus).toBe('reference_catalog_match');
      expect(r25.decoded.nicCode.classificationVersion).toBe('NIC-2008_LEGACY_CAVEAT');
      expect(r25.decoded.nicCode.matchQualifier).toBe(
        'NIC-2008 Reference Match — Historical Classification May Differ',
      );
    }

    const r26 = checkIdentifier('U85101KA2008PLC123456', { nowMs: FIXED_2026_IST_MS });
    expect(r26.status).toBe('valid');
    expect(r26.infos.map((i) => i.code)).toEqual(['CIN_NIC_LEGACY_VERSION_CAVEAT']);

    const r27 = checkIdentifier('U27101MH2020PLC123456', { nowMs: FIXED_2026_IST_MS });
    expect(r27.status).toBe('valid');
    expect(r27.infos).toEqual([]);
    if (r27.decoded.kind === 'CIN') {
      expect(r27.decoded.nicCode.verificationStatus).toBe('reference_catalog_match');
      expect(r27.decoded.nicCode.matchQualifier).toBe('NIC-2008 Reference Match');
      expect(r27.decoded.nicCode.isPotentiallyStale).toBe(true);
    }
  });
});

describe('Category 5: Historical & Temporal Boundaries (Fixed IST Clock)', () => {
  it('HIS-00 & HIS-00b: rejects year 0000 and suppresses NIC legacy caveat & OPC warning', () => {
    const r0 = checkIdentifier('U62011DL0000PTC123456', { nowMs: FIXED_2026_IST_MS });
    expect(r0.status).toBe('invalid');
    expect(r0.errors.map((e) => e.code)).toEqual(['CIN_INVALID_YEAR_ZERO']);
    expect(r0.warnings).toEqual([]);
    expect(r0.infos).toEqual([]);

    const r0Opc = checkIdentifier('U62011DL0000OPC123456', { nowMs: FIXED_2026_IST_MS });
    expect(r0Opc.status).toBe('invalid');
    expect(r0Opc.errors.map((e) => e.code)).toEqual(['CIN_INVALID_YEAR_ZERO']);
    expect(r0Opc.warnings).toEqual([]);
    expect(r0Opc.infos).toEqual([]);
  });

  it('HIS-01 through HIS-02d: verifies 0001/1849 Warning, 1850/1955 Info, and 1956 pass boundaries', () => {
    const r1907 = checkIdentifier('U62011MH1907PLC123456', { nowMs: FIXED_2026_IST_MS });
    expect(r1907.status).toBe('valid');
    expect(r1907.infos.map((i) => i.code)).toEqual([
      'CIN_LEGACY_PRE_1956_YEAR',
      'CIN_NIC_LEGACY_VERSION_CAVEAT',
    ]);

    for (const input of [
      'U62011MH1840PLC123456',
      'U62011DL0001PTC123456',
      'U62011DL1849PTC123456',
    ]) {
      const r = checkIdentifier(input, { nowMs: FIXED_2026_IST_MS });
      expect(r.status).toBe('valid_with_warnings');
      expect(r.warnings.map((w) => w.code)).toEqual(['CIN_PRE_1850_YEAR']);
      expect(r.infos.map((i) => i.code)).toEqual(['CIN_NIC_LEGACY_VERSION_CAVEAT']);
    }

    for (const input of ['U62011DL1850PTC123456', 'U62011DL1955PTC123456']) {
      const r = checkIdentifier(input, { nowMs: FIXED_2026_IST_MS });
      expect(r.status).toBe('valid');
      expect(r.infos.map((i) => i.code)).toEqual([
        'CIN_LEGACY_PRE_1956_YEAR',
        'CIN_NIC_LEGACY_VERSION_CAVEAT',
      ]);
    }

    const r1956 = checkIdentifier('U62011DL1956PTC123456', { nowMs: FIXED_2026_IST_MS });
    expect(r1956.status).toBe('valid');
    expect(r1956.infos.map((i) => i.code)).toEqual(['CIN_NIC_LEGACY_VERSION_CAVEAT']);
  });

  it('HIS-03 & HIS-04: enforces IST (UTC+05:30) year rollover boundary', () => {
    const r2026 = checkIdentifier('U62011DL2027PTC123456', { nowMs: FIXED_2026_IST_MS });
    expect(r2026.status).toBe('invalid');
    expect(r2026.errors.map((e) => e.code)).toEqual(['CIN_FUTURE_INCORPORATION_YEAR']);

    const r2027 = checkIdentifier('U62011DL2027PTC123456', { nowMs: IST_ROLLOVER_2027_MS });
    expect(r2027.status).toBe('valid');
    expect(r2027.errors).toEqual([]);
  });

  it('HIS-05 / HIS-05b / HIS-06: checks OPC 2013/2014 boundary and L+PTC listing warning', () => {
    const r2013 = checkIdentifier('U62011KA2013OPC123456', { nowMs: FIXED_2026_IST_MS });
    expect(r2013.status).toBe('valid_with_warnings');
    expect(r2013.warnings.map((w) => w.code)).toEqual(['CIN_OPC_PRE_2014_YEAR']);

    const r2014 = checkIdentifier('U62011KA2014OPC123456', { nowMs: FIXED_2026_IST_MS });
    expect(r2014.status).toBe('valid');
    expect(r2014.warnings).toEqual([]);

    const rListing = checkIdentifier('L62011MH2020PTC123456', { nowMs: FIXED_2026_IST_MS });
    expect(rListing.status).toBe('valid_with_warnings');
    expect(rListing.warnings.map((w) => w.code)).toEqual(['CIN_UNUSUAL_LISTING_CLASS']);
  });
});

describe('Category 12: Deterministic Severity Precedence', () => {
  it('SEV-01 / SEV-02 / SEV-03 / SEV-04: enforces error > warning > valid while preserving infos/warnings', () => {
    const s1 = checkIdentifier('u99999mh1980plc123456', { nowMs: FIXED_2026_IST_MS });
    expect(s1.status).toBe('valid');
    expect(s1.infos.map((i) => i.code)).toEqual(['INPUT_UPPERCASED', 'CIN_NIC_LEGACY_PLACEHOLDER']);

    const s2 = checkIdentifier('u62011dl2020flc123456', { nowMs: FIXED_2026_IST_MS });
    expect(s2.status).toBe('valid_with_warnings');
    expect(s2.warnings.map((w) => w.code)).toEqual(['CIN_COMPANY_TYPE_SECONDARY_UNVERIFIED']);
    expect(s2.infos.map((i) => i.code)).toEqual(['INPUT_UPPERCASED']);

    const s3 = checkIdentifier('u00000dl2027ptc123456', { nowMs: FIXED_2026_IST_MS });
    expect(s3.status).toBe('invalid');
    expect(s3.errors.map((e) => e.code)).toEqual(['CIN_FUTURE_INCORPORATION_YEAR']);
    expect(s3.warnings.map((w) => w.code)).toEqual(['CIN_NIC_ZERO_CODE']);
    expect(s3.infos.map((i) => i.code)).toEqual(['INPUT_UPPERCASED']);

    for (const r of [s1, s2, s3]) {
      expect(r.registryVerificationStatus).toBe('not_verified_offline');
    }
  });
});
