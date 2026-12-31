import { lookupCompanyType } from '../data/companyTypes';
import { lookupJurisdiction } from '../data/jurisdictions';
import {
  NIC_2008_SOURCE_ATTRIBUTION,
  isLegacyNicCaveatYear,
  lookupNic2008,
} from '../data/nicLookup';
import type { CinDecodedResult } from '../types/decoded';
import type { ValidationIssue } from '../types/validation';

export const CANONICAL_CIN_REGEX = /^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/;

export interface CinValidationOutcome {
  decoded: CinDecodedResult;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  infos: ValidationIssue[];
}

/**
 * Validates and decodes a syntactically canonical 21-character CIN (Step 6).
 * Preserves all Phase 1 approved decisions and ADR-013 legacy caveat semantics.
 */
export function validateCanonicalCin(
  normalizedCin: string,
  currentIstYear: number,
): CinValidationOutcome {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const infos: ValidationIssue[] = [];

  const listingCode = normalizedCin.slice(0, 1) as 'L' | 'U';
  const nicRaw = normalizedCin.slice(1, 6);
  const jurisdictionRaw = normalizedCin.slice(6, 8);
  const yearRaw = normalizedCin.slice(8, 12);
  const companyTypeRaw = normalizedCin.slice(12, 15);
  const serialRaw = normalizedCin.slice(15, 21);

  const incorporationYear = Number.parseInt(yearRaw, 10);

  // 1. Listing Status (Position 1)
  const listingStatus: CinDecodedResult['listingStatus'] = {
    rawCode: listingCode,
    decodedLabel: listingCode === 'L' ? 'Listed Company' : 'Unlisted Company',
    value: listingCode === 'L' ? 'listed' : 'unlisted',
    verificationStatus: 'official_direct',
    sourceAttribution: 'MCA CDM metadata.pdf (p. 1) & Companies Act, 2013 Sec. 2(52)',
    isPotentiallyStale: true,
    note: 'Subject to post-incorporation listing/delisting updates and Rule 2A (2021) debt-only carve-outs.',
  };

  if (listingCode === 'L' && (companyTypeRaw === 'PTC' || companyTypeRaw === 'OPC')) {
    warnings.push({
      code: 'CIN_UNUSUAL_LISTING_CLASS',
      severity: 'warning',
      field: 'listingStatus',
      positionRange: [1, 1],
      message: `Unusual combination: Listed status ('L') paired with '${companyTypeRaw}'.`,
      guidance:
        'Equity listing typically applies to public companies (PLC/GOI/SGC), though debt-listing nuances exist under Section 2(52) and Rule 2A (2021). Verify on MCA21.',
    });
  }

  // 2. Incorporation Year (Positions 9-12) — evaluated before NIC caveat so year 0000 suppresses caveats
  let yearNote: string | undefined;
  if (incorporationYear === 0) {
    errors.push({
      code: 'CIN_INVALID_YEAR_ZERO',
      severity: 'error',
      field: 'incorporationYear',
      positionRange: [9, 12],
      message: 'Incorporation year "0000" is not a valid Gregorian calendar year.',
      guidance: 'Check positions 9-12 against the Certificate of Incorporation (Form INC-11).',
    });
    yearNote = 'Invalid calendar year (0000).';
  } else if (incorporationYear > currentIstYear) {
    errors.push({
      code: 'CIN_FUTURE_INCORPORATION_YEAR',
      severity: 'error',
      field: 'incorporationYear',
      positionRange: [9, 12],
      message: `Incorporation year ${yearRaw} is in the future relative to the current IST calendar year (${currentIstYear}).`,
      guidance: 'Verify positions 9-12 against MCA21 Master Data.',
    });
    yearNote = `Exceeds current IST year (${currentIstYear}).`;
  } else if (incorporationYear < 1850) {
    warnings.push({
      code: 'CIN_PRE_1850_YEAR',
      severity: 'warning',
      field: 'incorporationYear',
      positionRange: [9, 12],
      message: `Unusually early incorporation year (${yearRaw}, pre-1850).`,
      guidance:
        'Section 2(67) of the Companies Act, 2013 covers pre-1866 laws without stating an 1850 floor, so this is flagged as a warning rather than a hard error. Verify on MCA21.',
    });
    yearNote = 'Pre-1850 year — verify against MCA21.';
  } else if (incorporationYear <= 1955) {
    infos.push({
      code: 'CIN_LEGACY_PRE_1956_YEAR',
      severity: 'info',
      field: 'incorporationYear',
      positionRange: [9, 12],
      message: `Legacy pre-1956 incorporation year (${yearRaw}), recognized under Section 2(67) of the Companies Act, 2013.`,
    });
    yearNote = 'Legacy incorporation under previous company law (Sec. 2(67)).';
  }

  // OPC pre-2014 warning (explicitly suppressed when year === 0000)
  if (companyTypeRaw === 'OPC' && incorporationYear >= 1 && incorporationYear < 2014) {
    warnings.push({
      code: 'CIN_OPC_PRE_2014_YEAR',
      severity: 'warning',
      field: 'incorporationYear',
      positionRange: [9, 12],
      message: `OPC paired with pre-2014 incorporation year (${yearRaw}).`,
      guidance:
        'The One Person Company framework commenced in April 2014. A pre-2014 private company converted to an OPC retains its original incorporation year; verify conversion history on MCA21.',
    });
  }

  const incorporationYearField: CinDecodedResult['incorporationYear'] = {
    rawCode: yearRaw,
    decodedLabel: yearRaw,
    value: incorporationYear,
    verificationStatus: 'official_direct',
    sourceAttribution: 'MCA CDM metadata.pdf (p. 1) — Year of Incorporation',
    isPotentiallyStale: false,
    note: yearNote,
  };

  // 3. Five-Digit Industry / NIC Code (Positions 2-6) — Approved Decision 2 & ADR-013
  let nicField: CinDecodedResult['nicCode'];
  if (nicRaw === '99999') {
    infos.push({
      code: 'CIN_NIC_LEGACY_PLACEHOLDER',
      severity: 'info',
      field: 'nicCode',
      positionRange: [2, 6],
      message:
        'NIC code 99999 is a common legacy/general placeholder confirmed on active listed and PSU companies.',
    });
    nicField = {
      rawCode: nicRaw,
      decodedLabel: 'Legacy / General Placeholder NIC Code (99999)',
      value: nicRaw,
      classificationVersion: 'LEGACY_PLACEHOLDER_99999',
      matchQualifier: null,
      verificationStatus: 'corroborated_real_entity',
      sourceAttribution: 'Phase 1 corroborated active listed & PSU CIN records',
      isPotentiallyStale: true,
      note: 'Observed on real active legacy and government companies; not an invalid CIN.',
    };
  } else if (nicRaw === '00000') {
    warnings.push({
      code: 'CIN_NIC_ZERO_CODE',
      severity: 'warning',
      field: 'nicCode',
      positionRange: [2, 6],
      message: 'Unusual zero NIC code (00000); not a valid NIC-2008 sub-class.',
      guidance: 'Verify the company industrial classification on MCA21 Master Data.',
    });
    nicField = {
      rawCode: nicRaw,
      decodedLabel: null,
      value: nicRaw,
      classificationVersion: 'UNMATCHED_IN_NIC_2008',
      matchQualifier: null,
      verificationStatus: 'unknown',
      sourceAttribution: NIC_2008_SOURCE_ATTRIBUTION,
      isPotentiallyStale: true,
      note: 'Suspicious zero placeholder; not found in NIC-2008.',
    };
  } else {
    const nicEntry = lookupNic2008(nicRaw);
    if (nicEntry) {
      // Strictly excludes year 0000 (isLegacyNicCaveatYear checks 1 <= year <= 2008)
      const hasLegacyCaveat = isLegacyNicCaveatYear(incorporationYear);
      if (hasLegacyCaveat) {
        infos.push({
          code: 'CIN_NIC_LEGACY_VERSION_CAVEAT',
          severity: 'info',
          field: 'nicCode',
          positionRange: [2, 6],
          message:
            'NIC-2008 reference match on a pre-/co-2008 CIN: historical NIC-1998/2004 divisions assigned different meanings to some identical codes.',
          guidance:
            'MoSPI published NIC-2008 in September 2008 (exact MCA21 cutover date is unverified). Verify the historical or amended business activity on MCA21.',
        });
      }
      nicField = {
        rawCode: nicRaw,
        decodedLabel: nicEntry.description,
        value: nicRaw,
        classificationVersion: hasLegacyCaveat ? 'NIC-2008_LEGACY_CAVEAT' : 'NIC-2008',
        matchQualifier: hasLegacyCaveat
          ? 'NIC-2008 Reference Match — Historical Classification May Differ'
          : 'NIC-2008 Reference Match',
        section: nicEntry.section,
        division: nicEntry.division,
        verificationStatus: 'reference_catalog_match',
        sourceAttribution: NIC_2008_SOURCE_ATTRIBUTION,
        isPotentiallyStale: true,
        note: hasLegacyCaveat
          ? 'NIC-2008 reference lookup only — incorporation year predates or coincides with NIC-2008 publication (Sept 2008). Historical NIC-1998/2004 meaning may differ.'
          : 'NIC-2008 reference lookup only (exact MCA21 rollout date is unverified; NIC may also change via MoA amendment). CIN remains 5-digit despite 6-digit NIC-2025.',
      };
    } else {
      infos.push({
        code: 'CIN_NIC_NOT_IN_2008',
        severity: 'info',
        field: 'nicCode',
        positionRange: [2, 6],
        message: `NIC code ${nicRaw} was not found in the bundled MoSPI NIC-2008 reference dataset.`,
        guidance:
          'Older companies legitimately retain NIC-1998 or NIC-2004 codes because MCA does not bulk-rewrite legacy CINs. Structural validity is unaffected.',
      });
      nicField = {
        rawCode: nicRaw,
        decodedLabel: null,
        value: nicRaw,
        classificationVersion: 'UNMATCHED_IN_NIC_2008',
        matchQualifier: null,
        verificationStatus: 'unknown',
        sourceAttribution: NIC_2008_SOURCE_ATTRIBUTION,
        isPotentiallyStale: true,
        note: 'Absent from bundled MoSPI NIC-2008 table; may reflect a legacy NIC-1998/2004 code.',
      };
    }
  }

  // 4. State / ROC Jurisdiction Code (Positions 7-8) — Approved Decision 3
  const jurisdictionEntry = lookupJurisdiction(jurisdictionRaw);
  let jurisdictionField: CinDecodedResult['jurisdiction'];
  if (jurisdictionEntry) {
    if (jurisdictionEntry.tier === 'tier_3_disputed_or_transitional') {
      warnings.push({
        code: 'CIN_JURISDICTION_UNVERIFIED_OR_DISPUTED',
        severity: 'warning',
        field: 'jurisdictionCode',
        positionRange: [7, 8],
        message: `Jurisdiction code '${jurisdictionRaw}' is transitional, disputed, or unverified in official MCA CIN specifications.`,
        guidance: jurisdictionEntry.contextNote ?? 'Verify the registered state/ROC on MCA21.',
      });
    } else if (jurisdictionEntry.contextNote) {
      infos.push({
        code: 'CIN_JURISDICTION_CONTEXT',
        severity: 'info',
        field: 'jurisdictionCode',
        positionRange: [7, 8],
        message: `${jurisdictionRaw} (${jurisdictionEntry.name}): ${jurisdictionEntry.contextNote}`,
      });
    }
    jurisdictionField = {
      rawCode: jurisdictionRaw,
      decodedLabel: jurisdictionEntry.name,
      value: jurisdictionRaw,
      verificationStatus: jurisdictionEntry.verificationStatus,
      sourceAttribution: jurisdictionEntry.sourceAttribution,
      isPotentiallyStale: true,
      note: jurisdictionEntry.contextNote,
    };
  } else {
    warnings.push({
      code: 'CIN_JURISDICTION_UNKNOWN',
      severity: 'warning',
      field: 'jurisdictionCode',
      positionRange: [7, 8],
      message: `Jurisdiction code '${jurisdictionRaw}' is structurally plausible (2 uppercase letters) but unrecognized in the bundled reference dataset.`,
      guidance: 'Verify against MCA21 Master Data.',
    });
    jurisdictionField = {
      rawCode: jurisdictionRaw,
      decodedLabel: null,
      value: jurisdictionRaw,
      verificationStatus: 'unknown',
      sourceAttribution: 'Bundled MCA jurisdiction reference (unmatched)',
      isPotentiallyStale: true,
      note: 'Unrecognized 2-letter State / ROC jurisdiction code.',
    };
  }

  // 5. Company Type / Classification (Positions 13-15) — Approved Decisions 3 & 4
  const companyTypeEntry = lookupCompanyType(companyTypeRaw);
  let companyTypeField: CinDecodedResult['companyType'];
  if (companyTypeEntry) {
    if (companyTypeEntry.registryTier === 'secondary_unverified') {
      warnings.push({
        code: 'CIN_COMPANY_TYPE_SECONDARY_UNVERIFIED',
        severity: 'warning',
        field: 'companyType',
        positionRange: [13, 15],
        message: `Company type '${companyTypeRaw}' is documented only in secondary sources and is not officially verified.`,
        guidance: `Source attribution: ${companyTypeEntry.sourceAttribution}. Verify entity class on MCA21.`,
      });
    } else if (companyTypeEntry.registryTier === 'informal_alias') {
      warnings.push({
        code: 'CIN_COMPANY_TYPE_INFORMAL_ALIAS',
        severity: 'warning',
        field: 'companyType',
        positionRange: [13, 15],
        message: `'${companyTypeRaw}' is an informal blog alias, not an officially confirmed MCA company-type code (likely intended: ${companyTypeEntry.suggestedOfficialCode ?? 'verify on MCA21'}).`,
        guidance:
          'Confirm the exact 3-letter company type on the Certificate of Incorporation or MCA21.',
      });
    }
    companyTypeField = {
      rawCode: companyTypeRaw,
      decodedLabel: companyTypeEntry.label,
      value: companyTypeRaw,
      registryTier: companyTypeEntry.registryTier,
      verificationStatus: companyTypeEntry.verificationStatus,
      sourceAttribution: companyTypeEntry.sourceAttribution,
      isPotentiallyStale: true,
      note: companyTypeEntry.note ?? companyTypeEntry.statutoryBasis,
    };
  } else {
    warnings.push({
      code: 'CIN_COMPANY_TYPE_UNKNOWN',
      severity: 'warning',
      field: 'companyType',
      positionRange: [13, 15],
      message: `Company type '${companyTypeRaw}' is structurally plausible (3 uppercase letters) but unrecognized in the bundled reference dataset.`,
      guidance: 'Verify against MCA21 Master Data.',
    });
    companyTypeField = {
      rawCode: companyTypeRaw,
      decodedLabel: null,
      value: companyTypeRaw,
      registryTier: 'unknown',
      verificationStatus: 'unknown',
      sourceAttribution: 'Bundled MCA company-type reference (unmatched)',
      isPotentiallyStale: true,
      note: 'Unrecognized 3-letter company type code.',
    };
  }

  // 6. Six-Digit ROC Registration Serial (Positions 16-21)
  if (serialRaw === '000000') {
    warnings.push({
      code: 'CIN_ZERO_SERIAL',
      severity: 'warning',
      field: 'registrationNumber',
      positionRange: [16, 21],
      message: 'Registration serial number "000000" is likely a placeholder or data anomaly.',
      guidance: 'Verify the exact 6-digit ROC registration number on MCA21.',
    });
  }

  const registrationNumber: CinDecodedResult['registrationNumber'] = {
    rawCode: serialRaw,
    decodedLabel: serialRaw,
    value: serialRaw,
    verificationStatus: 'official_direct',
    sourceAttribution: 'MCA CDM metadata.pdf (p. 1) — 6-digit ROC registration sequence',
    isPotentiallyStale: true,
    note: 'Zero-padded sequence scoped per ROC jurisdiction (changes on inter-state INC-22 transfer).',
  };

  return {
    decoded: {
      kind: 'CIN',
      listingStatus,
      nicCode: nicField,
      jurisdiction: jurisdictionField,
      incorporationYear: incorporationYearField,
      companyType: companyTypeField,
      registrationNumber,
    },
    errors,
    warnings,
    infos,
  };
}
