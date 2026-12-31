import type { CompanyTypeRegistryTier, ReferenceVerificationStatus } from './reference';

export type OutOfScopeKind = 'PAN' | 'GSTIN' | 'DIN_DPIN' | 'FCRN';

export interface DecodedField<T = string> {
  rawCode: string;
  decodedLabel: string | null;
  value?: T;
  verificationStatus: ReferenceVerificationStatus;
  sourceAttribution: string;
  isPotentiallyStale: boolean;
  note?: string;
}

export type NicClassificationVersion =
  'NIC-2008' | 'NIC-2008_LEGACY_CAVEAT' | 'LEGACY_PLACEHOLDER_99999' | 'UNMATCHED_IN_NIC_2008';

export interface CinDecodedResult {
  kind: 'CIN';
  listingStatus: DecodedField<'listed' | 'unlisted'>;
  nicCode: DecodedField<string> & {
    classificationVersion: NicClassificationVersion;
    matchQualifier: string | null;
    section?: string;
    division?: string;
  };
  jurisdiction: DecodedField<string>;
  incorporationYear: DecodedField<number>;
  companyType: DecodedField<string> & {
    registryTier: CompanyTypeRegistryTier;
  };
  registrationNumber: DecodedField<string>;
}

/**
 * Intentionally contains NO state, ROC, year, industry, or legal-class fields.
 * LLPIN is a global sequential opaque identifier (starting AAA-0001, April 2009).
 */
export interface LlpinDecodedResult {
  kind: 'LLPIN';
  prefix: DecodedField<string>;
  sequenceNumber: DecodedField<string>;
  opacityNotice: string;
}

export interface OutOfScopeDecodedResult {
  kind: 'OUT_OF_SCOPE';
  detectedFormat: OutOfScopeKind;
  explanation: string;
}

export interface NoneDecodedResult {
  kind: 'NONE';
}

export type DecodedPayload =
  CinDecodedResult | LlpinDecodedResult | OutOfScopeDecodedResult | NoneDecodedResult;
