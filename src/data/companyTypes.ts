import type { CompanyTypeEntry } from '../types/reference';

/**
 * Confirmed / Real-Entity-Corroborated Company Types (8 codes).
 * Disjoint from SECONDARY_UNVERIFIED_COMPANY_TYPES and INFORMAL_ALIASES.
 */
export const CORROBORATED_COMPANY_TYPES: Readonly<Record<string, CompanyTypeEntry>> = {
  PTC: {
    code: 'PTC',
    label: 'Private Limited Company',
    statutoryBasis: 'Section 2(68), Companies Act, 2013',
    registryTier: 'corroborated',
    verificationStatus: 'official_direct',
    sourceAttribution: 'MCA CDM metadata.pdf (p. 1-2) & corroborated entities',
    note: 'Indian subsidiaries of foreign parents also commonly carry PTC rather than FTC; PTC does not imply domestic ownership.',
  },
  PLC: {
    code: 'PLC',
    label: 'Public Limited Company',
    statutoryBasis: 'Section 2(71), Companies Act, 2013',
    registryTier: 'corroborated',
    verificationStatus: 'corroborated_real_entity',
    sourceAttribution: 'org-id.guide IN-MCA & corroborated listed public companies',
  },
  OPC: {
    code: 'OPC',
    label: 'One Person Company',
    statutoryBasis: 'Section 2(62), Companies Act, 2013',
    registryTier: 'corroborated',
    verificationStatus: 'official_direct',
    sourceAttribution: 'MCA CDM metadata.pdf (p. 2) & corroborated OPC records',
  },
  GOI: {
    code: 'GOI',
    label: 'Government of India Company (Central PSU)',
    statutoryBasis: 'Section 2(45), Companies Act, 2013',
    registryTier: 'corroborated',
    verificationStatus: 'corroborated_real_entity',
    sourceAttribution: 'Phase 1 audit corroborated Central PSU CIN records',
  },
  SGC: {
    code: 'SGC',
    label: 'State Government Company',
    statutoryBasis: 'Section 2(45), Companies Act, 2013',
    registryTier: 'corroborated',
    verificationStatus: 'corroborated_real_entity',
    sourceAttribution: 'Phase 1 audit corroborated State Government company CIN records',
  },
  NPL: {
    code: 'NPL',
    label: 'Not-for-Profit License Company (Section 8)',
    statutoryBasis: 'Section 8, Companies Act, 2013 (formerly Section 25, 1956 Act)',
    registryTier: 'corroborated',
    verificationStatus: 'corroborated_real_entity',
    sourceAttribution: 'Phase 1 audit corroborated Section 8 company CIN records',
  },
  FTC: {
    code: 'FTC',
    label: 'Subsidiary of a Foreign Company',
    statutoryBasis: 'Section 2(87), Companies Act, 2013',
    registryTier: 'corroborated',
    verificationStatus: 'corroborated_real_entity',
    sourceAttribution: 'Phase 1 audit corroborated FTC CIN records',
    note: 'Distinct from foreign branch/liaison offices (which receive an FCRN). Many foreign subsidiaries carry PTC.',
  },
  GAT: {
    code: 'GAT',
    label: 'Guarantee and Association Company — Private',
    statutoryBasis: 'Company limited by guarantee, Companies Act, 2013',
    registryTier: 'corroborated',
    verificationStatus: 'corroborated_real_entity',
    sourceAttribution: 'Phase 1 audit corroborated GAT CIN records',
  },
};

/**
 * Approved Phase 1 Decision 4: Separate list of secondary-documented unverified codes (4 codes).
 * NEVER merged with CORROBORATED_COMPANY_TYPES and NEVER treated as hard rules.
 */
export const SECONDARY_UNVERIFIED_COMPANY_TYPES: Readonly<Record<string, CompanyTypeEntry>> = {
  FLC: {
    code: 'FLC',
    label:
      'Financial Lease Company (Public) — Secondary-source documented, not officially verified',
    statutoryBasis: 'Companies Act classification (secondary sources)',
    registryTier: 'secondary_unverified',
    verificationStatus: 'secondary_unverified',
    sourceAttribution:
      'Secondary compliance sources (cspratik.com / taxguru.in / incorpx.io); not verified in official MCA PDF or live entity check',
  },
  ULT: {
    code: 'ULT',
    label:
      'Private Company with Unlimited Liability — Secondary-source documented, not officially verified',
    statutoryBasis: 'Section 2(92), Companies Act, 2013 (code mapping from secondary sources)',
    registryTier: 'secondary_unverified',
    verificationStatus: 'secondary_unverified',
    sourceAttribution:
      'Secondary compliance sources (cspratik.com / taxguru.in / incorpx.io); not verified in official MCA PDF or live entity check',
  },
  ULL: {
    code: 'ULL',
    label:
      'Public Company with Unlimited Liability — Secondary-source documented, not officially verified',
    statutoryBasis: 'Section 2(92), Companies Act, 2013 (code mapping from secondary sources)',
    registryTier: 'secondary_unverified',
    verificationStatus: 'secondary_unverified',
    sourceAttribution:
      'Secondary compliance sources (cspratik.com / taxguru.in / incorpx.io); not verified in official MCA PDF or live entity check',
  },
  GAP: {
    code: 'GAP',
    label:
      'Guarantee and Association Company (Public) — Secondary-source documented, not officially verified',
    statutoryBasis: 'Company limited by guarantee (code mapping from secondary sources)',
    registryTier: 'secondary_unverified',
    verificationStatus: 'secondary_unverified',
    sourceAttribution:
      'Secondary compliance sources (cspratik.com / taxguru.in / incorpx.io); not verified in official MCA PDF or live entity check',
  },
};

/**
 * Informal Blog Aliases (2 codes) often confused with canonical MCA codes.
 */
export const INFORMAL_ALIASES: Readonly<Record<string, CompanyTypeEntry>> = {
  NPO: {
    code: 'NPO',
    label: 'Informal blog alias (likely intended official code: NPL)',
    registryTier: 'informal_alias',
    verificationStatus: 'disputed',
    sourceAttribution:
      'Secondary compliance blogs; official corroborated code for Section 8 companies is NPL',
    suggestedOfficialCode: 'NPL',
  },
  ULC: {
    code: 'ULC',
    label: 'Informal umbrella alias (likely intended codes: ULT / ULL)',
    registryTier: 'informal_alias',
    verificationStatus: 'disputed',
    sourceAttribution:
      'Secondary compliance blogs; secondary-documented unlimited company codes are ULT (private) / ULL (public)',
    suggestedOfficialCode: 'ULT / ULL',
  },
};

export function lookupCompanyType(code: string): CompanyTypeEntry | undefined {
  if (Object.hasOwn(CORROBORATED_COMPANY_TYPES, code)) {
    return CORROBORATED_COMPANY_TYPES[code];
  }
  if (Object.hasOwn(SECONDARY_UNVERIFIED_COMPANY_TYPES, code)) {
    return SECONDARY_UNVERIFIED_COMPANY_TYPES[code];
  }
  if (Object.hasOwn(INFORMAL_ALIASES, code)) {
    return INFORMAL_ALIASES[code];
  }
  return undefined;
}
