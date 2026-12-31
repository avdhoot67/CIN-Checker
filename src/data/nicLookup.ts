import rawDataset from './nic2008.json';
import type { NicDatasetFile, NicDatasetMeta, NicEntry } from '../types/reference';

/**
 * ADR-013 — Centralized provisional cutoff for NIC-2008 legacy-version caveat.
 * Grounded in MoSPI's verified September 2008 NIC-2008 publication date;
 * NOT an officially confirmed MCA21 rollout date.
 * Explicitly excludes year 0000 (which fails as CIN_INVALID_YEAR_ZERO).
 */
export const NIC_LEGACY_CAVEAT_MIN_YEAR = 1;
export const NIC_LEGACY_CAVEAT_MAX_YEAR = 2008;

export const NIC_2008_SOURCE_ATTRIBUTION = 'MoSPI NIC-2008 (nic_2008_17apr09.pdf, Sept 2008)';

const dataset = rawDataset as NicDatasetFile;

export const NIC_2008_META: Readonly<NicDatasetMeta> = dataset.meta;

export const NIC_2008_ENTRIES: Readonly<Record<string, NicEntry>> = dataset.entries;

export function lookupNic2008(code: string): NicEntry | undefined {
  return Object.hasOwn(NIC_2008_ENTRIES, code) ? NIC_2008_ENTRIES[code] : undefined;
}

export function isLegacyNicCaveatYear(incorporationYear: number): boolean {
  return (
    incorporationYear >= NIC_LEGACY_CAVEAT_MIN_YEAR &&
    incorporationYear <= NIC_LEGACY_CAVEAT_MAX_YEAR
  );
}
