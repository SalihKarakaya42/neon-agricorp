import { ResearchTechDefinition } from '../types/research-types';
import researchJson from './researchData.json';

/**
 * Araştırma verilerinin JSON kök kaynağı:
 *   src/constants/researchData.json
 * Wiki: [[02_WIKI/concepts/arastirma-sistemi]]
 *
 * Bu dosya JSON'daki metadata + 11 temel araştırmayı tip-güvenli şekilde dışa aktarır.
 * Grid Genişletme teknolojileri (5 bölge × 5 tier = 25 adet) JSON'daki
 * `gridExpansionTemplate` üzerinden `generateGridExpansionTechs()` ile üretilir
 * (bkz. utils/research-graph-utils.ts).
 */

interface ResearchJsonSchema {
  version: string;
  source: string;
  baseResearch: ResearchTechDefinition[];
  gridExpansionTemplate: {
    category: ResearchTechDefinition['category'];
    image: string;
    tiers: Array<{ level: number; baseCost: number; capacity: number; prerequisite: string | null }>;
    regions: Array<{ id: string; inputResource: string; previousRegion: string | null }>;
  };
}

const data = researchJson as ResearchJsonSchema;

export const RESEARCH_DATA_VERSION = data.version;
export const RESEARCH_DATA_SOURCE = data.source;
export const GRID_EXPANSION_TEMPLATE = data.gridExpansionTemplate;

/** 11 temel araştırma tanımı (grid genişletme hariç) */
export const initialResearchDefinitions: ResearchTechDefinition[] = data.baseResearch;
