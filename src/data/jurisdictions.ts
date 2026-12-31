import type { JurisdictionEntry } from '../types/reference';

/**
 * Tier 1 — Official / Institutional / Real-Entity Corroborated (16 codes).
 * Disjoint from Tier 2 and Tier 3.
 * Source: docs/phase-1-research-audit.md §2 & docs/validation-policy.md §5.4.
 */
export const TIER_1_JURISDICTIONS: Readonly<Record<string, JurisdictionEntry>> = {
  DL: {
    code: 'DL',
    name: 'Delhi (NCT of Delhi)',
    tier: 'tier_1_corroborated',
    verificationStatus: 'official_direct',
    sourceAttribution: 'MCA CDM metadata.pdf (p. 1) & corroborated entities',
  },
  UR: {
    code: 'UR',
    name: 'Uttarakhand',
    tier: 'tier_1_corroborated',
    verificationStatus: 'corroborated_real_entity',
    sourceAttribution: 'org-id.guide IN-MCA & corroborated Uttarakhand PSUs',
    contextNote: 'Verified Uttarakhand MCA CIN code (legacy/primary; see disputed UT/UK aliases).',
  },
  BR: {
    code: 'BR',
    name: 'Bihar',
    tier: 'tier_1_corroborated',
    verificationStatus: 'corroborated_real_entity',
    sourceAttribution:
      'Phase 1 research Table 4A (partial prefix pattern; live CSV audit recommended)',
  },
  CT: {
    code: 'CT',
    name: 'Chhattisgarh',
    tier: 'tier_1_corroborated',
    verificationStatus: 'corroborated_real_entity',
    sourceAttribution: 'Phase 1 corroborated CIN records (distinct from vehicle/GST code CG)',
  },
  JK: {
    code: 'JK',
    name: 'Jammu and Kashmir',
    tier: 'tier_1_corroborated',
    verificationStatus: 'corroborated_real_entity',
    sourceAttribution: 'Phase 1 audit corroborated ROC Jammu CIN records',
    contextNote: 'ROC Jammu jurisdiction; also used on some Ladakh entities alongside LH.',
  },
  KA: {
    code: 'KA',
    name: 'Karnataka',
    tier: 'tier_1_corroborated',
    verificationStatus: 'corroborated_real_entity',
    sourceAttribution: 'Phase 1 audit corroborated listed & registered CIN records',
  },
  KL: {
    code: 'KL',
    name: 'Kerala',
    tier: 'tier_1_corroborated',
    verificationStatus: 'corroborated_real_entity',
    sourceAttribution: 'Phase 1 audit corroborated PSU & registered CIN records',
  },
  LH: {
    code: 'LH',
    name: 'Ladakh',
    tier: 'tier_1_corroborated',
    verificationStatus: 'corroborated_real_entity',
    sourceAttribution: 'Phase 1 audit corroborated Ladakh CIN records (post-2019 UT bifurcation)',
    contextNote:
      'Corroborated Ladakh UT code (including retroactive updates on pre-2019 entities); some Ladakh entities carry JK.',
  },
  MH: {
    code: 'MH',
    name: 'Maharashtra',
    tier: 'tier_1_corroborated',
    verificationStatus: 'corroborated_real_entity',
    sourceAttribution: 'Phase 1 audit corroborated listed & registered CIN records',
  },
  ML: {
    code: 'ML',
    name: 'Meghalaya',
    tier: 'tier_1_corroborated',
    verificationStatus: 'corroborated_real_entity',
    sourceAttribution: 'Phase 1 corroborated CIN records (distinct from disputed alias ME)',
  },
  OR: {
    code: 'OR',
    name: 'Odisha',
    tier: 'tier_1_corroborated',
    verificationStatus: 'corroborated_real_entity',
    sourceAttribution: 'Phase 1 audit corroborated NSE/PSU CIN records (ROC Cuttack)',
    contextNote: 'Confirmed Odisha MCA CIN code (legacy/primary; see unverified OD claim).',
  },
  PN: {
    code: 'PN',
    name: 'Maharashtra (ROC Pune)',
    tier: 'tier_1_corroborated',
    verificationStatus: 'corroborated_real_entity',
    sourceAttribution: 'Phase 1 audit corroborated listed ROC Pune CIN records',
    contextNote:
      'Confirmed multi-ROC jurisdiction code for ROC Pune, Maharashtra (coexists with MH).',
  },
  PY: {
    code: 'PY',
    name: 'Puducherry',
    tier: 'tier_1_corroborated',
    verificationStatus: 'corroborated_real_entity',
    sourceAttribution: 'Phase 1 corroborated Puducherry CIN records',
  },
  TG: {
    code: 'TG',
    name: 'Telangana',
    tier: 'tier_1_corroborated',
    verificationStatus: 'corroborated_real_entity',
    sourceAttribution:
      'Phase 1 audit corroborated Telangana CIN records (incl. retroactive pre-2014 updates)',
    contextNote:
      'Corroborated Telangana code (including pre-2014 entities retroactively updated from AP; see disputed TS claim).',
  },
  TZ: {
    code: 'TZ',
    name: 'Tamil Nadu (ROC Coimbatore)',
    tier: 'tier_1_corroborated',
    verificationStatus: 'corroborated_real_entity',
    sourceAttribution: 'Phase 1 audit corroborated listed ROC Coimbatore CIN records',
    contextNote:
      'Confirmed multi-ROC jurisdiction code for ROC Coimbatore, Tamil Nadu (coexists with TN).',
  },
  UP: {
    code: 'UP',
    name: 'Uttar Pradesh',
    tier: 'tier_1_corroborated',
    verificationStatus: 'corroborated_real_entity',
    sourceAttribution: 'Phase 1 audit §2 corroborated Uttar Pradesh CIN record',
  },
};

/**
 * Tier 2 — Baseline Secondary (23 codes).
 * Disjoint from Tier 1 and Tier 3. Live data.gov.in CSV corroboration pending.
 */
export const TIER_2_JURISDICTIONS: Readonly<Record<string, JurisdictionEntry>> = {
  AN: {
    code: 'AN',
    name: 'Andaman and Nicobar Islands',
    tier: 'tier_2_baseline_secondary',
    verificationStatus: 'baseline_secondary',
    sourceAttribution:
      'Secondary MCA jurisdiction baseline (pending live data.gov.in CSV corroboration)',
  },
  AP: {
    code: 'AP',
    name: 'Andhra Pradesh',
    tier: 'tier_2_baseline_secondary',
    verificationStatus: 'baseline_secondary',
    sourceAttribution:
      'Secondary MCA jurisdiction baseline (pending live data.gov.in CSV corroboration)',
  },
  AR: {
    code: 'AR',
    name: 'Arunachal Pradesh',
    tier: 'tier_2_baseline_secondary',
    verificationStatus: 'baseline_secondary',
    sourceAttribution:
      'Secondary MCA jurisdiction baseline (pending live data.gov.in CSV corroboration)',
  },
  AS: {
    code: 'AS',
    name: 'Assam',
    tier: 'tier_2_baseline_secondary',
    verificationStatus: 'baseline_secondary',
    sourceAttribution:
      'Secondary MCA jurisdiction baseline (pending live data.gov.in CSV corroboration)',
  },
  CH: {
    code: 'CH',
    name: 'Chandigarh',
    tier: 'tier_2_baseline_secondary',
    verificationStatus: 'baseline_secondary',
    sourceAttribution:
      'Secondary MCA jurisdiction baseline (pending live data.gov.in CSV corroboration)',
  },
  DD: {
    code: 'DD',
    name: 'Daman and Diu',
    tier: 'tier_2_baseline_secondary',
    verificationStatus: 'baseline_secondary',
    sourceAttribution:
      'Secondary MCA jurisdiction baseline (pending live data.gov.in CSV corroboration)',
    contextNote:
      'Retained historical code following the 2020 Union Territory merger with Dadra and Nagar Haveli (DN).',
  },
  DN: {
    code: 'DN',
    name: 'Dadra and Nagar Haveli',
    tier: 'tier_2_baseline_secondary',
    verificationStatus: 'baseline_secondary',
    sourceAttribution:
      'Secondary MCA jurisdiction baseline (pending live data.gov.in CSV corroboration)',
    contextNote:
      'Retained historical code following the 2020 Union Territory merger with Daman and Diu (DD).',
  },
  GA: {
    code: 'GA',
    name: 'Goa',
    tier: 'tier_2_baseline_secondary',
    verificationStatus: 'baseline_secondary',
    sourceAttribution:
      'Secondary MCA jurisdiction baseline (pending live data.gov.in CSV corroboration)',
  },
  GJ: {
    code: 'GJ',
    name: 'Gujarat',
    tier: 'tier_2_baseline_secondary',
    verificationStatus: 'baseline_secondary',
    sourceAttribution:
      'Secondary MCA jurisdiction baseline (pending live data.gov.in CSV corroboration)',
  },
  HP: {
    code: 'HP',
    name: 'Himachal Pradesh',
    tier: 'tier_2_baseline_secondary',
    verificationStatus: 'baseline_secondary',
    sourceAttribution:
      'Secondary MCA jurisdiction baseline (pending live data.gov.in CSV corroboration)',
  },
  HR: {
    code: 'HR',
    name: 'Haryana',
    tier: 'tier_2_baseline_secondary',
    verificationStatus: 'baseline_secondary',
    sourceAttribution:
      'Secondary MCA jurisdiction baseline (pending live data.gov.in CSV corroboration)',
  },
  JH: {
    code: 'JH',
    name: 'Jharkhand',
    tier: 'tier_2_baseline_secondary',
    verificationStatus: 'baseline_secondary',
    sourceAttribution:
      'Secondary MCA jurisdiction baseline (pending live data.gov.in CSV corroboration)',
  },
  LD: {
    code: 'LD',
    name: 'Lakshadweep',
    tier: 'tier_2_baseline_secondary',
    verificationStatus: 'baseline_secondary',
    sourceAttribution:
      'Secondary MCA jurisdiction baseline (pending live data.gov.in CSV corroboration)',
  },
  MN: {
    code: 'MN',
    name: 'Manipur',
    tier: 'tier_2_baseline_secondary',
    verificationStatus: 'baseline_secondary',
    sourceAttribution:
      'Secondary MCA jurisdiction baseline (pending live data.gov.in CSV corroboration)',
  },
  MP: {
    code: 'MP',
    name: 'Madhya Pradesh',
    tier: 'tier_2_baseline_secondary',
    verificationStatus: 'baseline_secondary',
    sourceAttribution:
      'Secondary MCA jurisdiction baseline (pending live data.gov.in CSV corroboration)',
  },
  MZ: {
    code: 'MZ',
    name: 'Mizoram',
    tier: 'tier_2_baseline_secondary',
    verificationStatus: 'baseline_secondary',
    sourceAttribution:
      'Secondary MCA jurisdiction baseline (pending live data.gov.in CSV corroboration)',
  },
  NL: {
    code: 'NL',
    name: 'Nagaland',
    tier: 'tier_2_baseline_secondary',
    verificationStatus: 'baseline_secondary',
    sourceAttribution:
      'Secondary MCA jurisdiction baseline (pending live data.gov.in CSV corroboration)',
  },
  PB: {
    code: 'PB',
    name: 'Punjab',
    tier: 'tier_2_baseline_secondary',
    verificationStatus: 'baseline_secondary',
    sourceAttribution:
      'Secondary MCA jurisdiction baseline (pending live data.gov.in CSV corroboration)',
  },
  RJ: {
    code: 'RJ',
    name: 'Rajasthan',
    tier: 'tier_2_baseline_secondary',
    verificationStatus: 'baseline_secondary',
    sourceAttribution:
      'Secondary MCA jurisdiction baseline (pending live data.gov.in CSV corroboration)',
  },
  SK: {
    code: 'SK',
    name: 'Sikkim',
    tier: 'tier_2_baseline_secondary',
    verificationStatus: 'baseline_secondary',
    sourceAttribution:
      'Secondary MCA jurisdiction baseline (pending live data.gov.in CSV corroboration)',
  },
  TN: {
    code: 'TN',
    name: 'Tamil Nadu',
    tier: 'tier_2_baseline_secondary',
    verificationStatus: 'baseline_secondary',
    sourceAttribution:
      'Secondary MCA jurisdiction baseline (pending live data.gov.in CSV corroboration)',
  },
  TR: {
    code: 'TR',
    name: 'Tripura',
    tier: 'tier_2_baseline_secondary',
    verificationStatus: 'baseline_secondary',
    sourceAttribution:
      'Secondary MCA jurisdiction baseline (pending live data.gov.in CSV corroboration)',
  },
  WB: {
    code: 'WB',
    name: 'West Bengal',
    tier: 'tier_2_baseline_secondary',
    verificationStatus: 'baseline_secondary',
    sourceAttribution:
      'Secondary MCA jurisdiction baseline (pending live data.gov.in CSV corroboration)',
  },
};

/**
 * Tier 3 — Transitional, Disputed, or Post-S.O. 4850(E) Unverified Claims (14 codes).
 * Structurally plausible 2-letter codes that trigger a non-blocking Warning.
 */
export const TIER_3_DISPUTED_JURISDICTIONS: Readonly<Record<string, JurisdictionEntry>> = {
  AD: {
    code: 'AD',
    name: 'Andhra Pradesh (Unverified secondary claim)',
    tier: 'tier_3_disputed_or_transitional',
    verificationStatus: 'disputed',
    sourceAttribution: 'Secondary compliance sites (unverified in official MCA CIN specification)',
    contextNote: 'Claimed on some secondary sites for Andhra Pradesh; standard MCA code is AP.',
  },
  BH: {
    code: 'BH',
    name: 'Bihar (Informal RTO/TIN alias — disputed)',
    tier: 'tier_3_disputed_or_transitional',
    verificationStatus: 'disputed',
    sourceAttribution: 'RTO/TIN table confusion; corroborated MCA CIN code for Bihar is BR',
    contextNote: 'Often confused with RTO/TIN code BH; MCA CIN convention for Bihar is BR.',
  },
  CG: {
    code: 'CG',
    name: 'Chhattisgarh (Informal alias — disputed)',
    tier: 'tier_3_disputed_or_transitional',
    verificationStatus: 'disputed',
    sourceAttribution: 'General/vehicle code confusion; corroborated MCA CIN code is CT',
    contextNote: 'Corroborated MCA CIN code for Chhattisgarh is CT, not CG.',
  },
  DC: {
    code: 'DC',
    name: 'Delhi-II (Unverified post-S.O. 4850(E) claim)',
    tier: 'tier_3_disputed_or_transitional',
    verificationStatus: 'disputed',
    sourceAttribution:
      'Secondary post-S.O. 4850(E) / S.O. 6112(E) commentary (unverified in MCA V3 CINs)',
    contextNote:
      'S.O. 4850(E) / S.O. 6112(E) reorganized ROCs effective 16 Feb 2026, but MCA21 V3 emission of DC in CIN positions 7-8 is unverified.',
  },
  LA: {
    code: 'LA',
    name: 'Ladakh (Unverified secondary claim)',
    tier: 'tier_3_disputed_or_transitional',
    verificationStatus: 'disputed',
    sourceAttribution: 'Secondary compliance blogs (zero real named company CINs corroborated)',
    contextNote: 'Real Ladakh companies corroborate LH and JK; LA is unverified in MCA records.',
  },
  ME: {
    code: 'ME',
    name: 'Disputed collision: Meghalaya alias vs. claimed Nagpur ROC',
    tier: 'tier_3_disputed_or_transitional',
    verificationStatus: 'disputed',
    sourceAttribution:
      'Conflicting secondary claims (GST/blog Meghalaya alias vs. post-S.O. 4850(E) Nagpur ROC claim)',
    contextNote:
      'Direct collision: some secondary tables list ME for Meghalaya (real MCA code is ML), while post-S.O. 4850(E) commentary claims ME for Nagpur ROC.',
  },
  MI: {
    code: 'MI',
    name: 'Mizoram (Informal GST/TIN alias — disputed)',
    tier: 'tier_3_disputed_or_transitional',
    verificationStatus: 'disputed',
    sourceAttribution: 'GST/TIN table confusion; MCA CIN convention for Mizoram is MZ',
    contextNote: 'Standard MCA CIN code for Mizoram is MZ.',
  },
  MR: {
    code: 'MR',
    name: 'Mumbai-II (Unverified post-S.O. 4850(E) claim)',
    tier: 'tier_3_disputed_or_transitional',
    verificationStatus: 'disputed',
    sourceAttribution:
      'Secondary post-S.O. 4850(E) / S.O. 6112(E) commentary (unverified in MCA V3 CINs)',
    contextNote: 'Unverified post-S.O. 4850(E) split-ROC code claim; verify on MCA21.',
  },
  OD: {
    code: 'OD',
    name: 'Odisha (Unverified transitional claim)',
    tier: 'tier_3_disputed_or_transitional',
    verificationStatus: 'disputed',
    sourceAttribution:
      'Secondary compliance blogs (zero real named company CINs corroborated; OR confirmed)',
    contextNote: 'Active Odisha companies corroborate OR; OD lacks official MCA CIN confirmation.',
  },
  TS: {
    code: 'TS',
    name: 'Telangana (Disputed transitional claim)',
    tier: 'tier_3_disputed_or_transitional',
    verificationStatus: 'disputed',
    sourceAttribution:
      'Conflicting secondary blogs (zero real named company CINs corroborated; TG confirmed)',
    contextNote:
      'Real Telangana companies (1984-2018+) corroborate TG; secondary sources conflict on TS.',
  },
  UK: {
    code: 'UK',
    name: 'Uttarakhand (Informal alias — disputed)',
    tier: 'tier_3_disputed_or_transitional',
    verificationStatus: 'disputed',
    sourceAttribution: 'Informal RTO abbreviation confusion; corroborated MCA CIN code is UR',
    contextNote: 'Verified Uttarakhand MCA CIN code is UR.',
  },
  UT: {
    code: 'UT',
    name: 'Uttarakhand (Unverified transitional claim)',
    tier: 'tier_3_disputed_or_transitional',
    verificationStatus: 'disputed',
    sourceAttribution:
      'Secondary compliance blogs (zero real named company CINs corroborated; UR confirmed)',
    contextNote: 'Verified Uttarakhand MCA CIN code is UR; UT lacks official MCA confirmation.',
  },
  UW: {
    code: 'UW',
    name: 'Uttar Pradesh-II / Noida (Unverified post-S.O. 4850(E) claim)',
    tier: 'tier_3_disputed_or_transitional',
    verificationStatus: 'disputed',
    sourceAttribution:
      'Secondary post-S.O. 4850(E) / S.O. 6112(E) commentary (unverified in MCA V3 CINs)',
    contextNote: 'Unverified post-S.O. 4850(E) split-ROC code claim; verify on MCA21.',
  },
  WR: {
    code: 'WR',
    name: 'Kolkata-II / West Bengal (Unverified post-S.O. 4850(E) claim)',
    tier: 'tier_3_disputed_or_transitional',
    verificationStatus: 'disputed',
    sourceAttribution:
      'Secondary post-S.O. 4850(E) / S.O. 6112(E) commentary (unverified in MCA V3 CINs)',
    contextNote: 'Unverified post-S.O. 4850(E) split-ROC code claim; verify on MCA21.',
  },
};

export function lookupJurisdiction(code: string): JurisdictionEntry | undefined {
  if (Object.hasOwn(TIER_1_JURISDICTIONS, code)) {
    return TIER_1_JURISDICTIONS[code];
  }
  if (Object.hasOwn(TIER_2_JURISDICTIONS, code)) {
    return TIER_2_JURISDICTIONS[code];
  }
  if (Object.hasOwn(TIER_3_DISPUTED_JURISDICTIONS, code)) {
    return TIER_3_DISPUTED_JURISDICTIONS[code];
  }
  return undefined;
}
