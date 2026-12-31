export type ReferenceVerificationStatus =
  | 'official_direct'
  | 'reference_catalog_match'
  | 'corroborated_real_entity'
  | 'baseline_secondary'
  | 'secondary_unverified'
  | 'disputed'
  | 'unknown'
  | 'not_applicable';

export type JurisdictionTier =
  'tier_1_corroborated' | 'tier_2_baseline_secondary' | 'tier_3_disputed_or_transitional';

export interface JurisdictionEntry {
  code: string;
  name: string;
  tier: JurisdictionTier;
  verificationStatus: ReferenceVerificationStatus;
  sourceAttribution: string;
  contextNote?: string;
}

export type CompanyTypeRegistryTier =
  'corroborated' | 'secondary_unverified' | 'informal_alias' | 'unknown';

export interface CompanyTypeEntry {
  code: string;
  label: string;
  statutoryBasis?: string;
  registryTier: Exclude<CompanyTypeRegistryTier, 'unknown'>;
  verificationStatus: ReferenceVerificationStatus;
  sourceAttribution: string;
  note?: string;
  suggestedOfficialCode?: string;
}

export interface NicEntry {
  code: string;
  section: string;
  division: string;
  description: string;
}

export interface NicExtractionAnomaly {
  pdfCode: string;
  expectedClass: string;
  pageNumber: number;
  note: string;
}

export interface NicDatasetMeta {
  sourceName: string;
  sourceUrl: string;
  sourceVersion: string;
  sourceFileName: string;
  sourceFileSha256: string;
  extractionMethod: string;
  sourceReportedSubclassCount: number;
  extractedSubclassCount: number;
  duplicateCodesFound: number;
  hierarchyAnomalies: NicExtractionAnomaly[];
  extractedAtIso: string;
}

export interface NicDatasetFile {
  meta: NicDatasetMeta;
  entries: Record<string, NicEntry>;
}
