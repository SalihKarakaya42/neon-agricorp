// Research System Types

export type ResearchCategory = 'Agriculture' | 'Water' | 'Energy' | 'District' | 'Expansion';
export type ResearchStatus = 'locked' | 'available' | 'in-progress' | 'completed';
export type EdgeType = 'prerequisite' | 'optional' | 'chain';

export interface InputResource {
  resource: string;
  amount: number;
}

export interface ResearchTechDefinition {
  id: string;
  name: string;
  category: ResearchCategory;
  baseCost: number;
  unlocks: { stat: string; value: number };
  image: string;
  inputResources: InputResource[];
  prerequisites?: string[];
}

export interface ResearchTechData {
  id: string;
  level: number;
  isResearched: boolean;
}

export interface ResearchNode {
  id: string;
  name: string;
  category: ResearchCategory;
  status: ResearchStatus;
  prerequisites: string[];
  cost: number;
  time: number;
  bonus: { stat: string; value: number };
  level: number;
  isResearched: boolean;
  inputResources: InputResource[];
}

export interface ResearchEdge {
  id: string;
  source: string;
  target: string;
  type: EdgeType;
  animated: boolean;
}

export interface ResearchGraphState {
  selectedNodeId: string | null;
  selectedCategory: ResearchCategory | 'All';
  highlightedPath: string[];
  hoveredNodeId: string | null;
}

export const CATEGORY_COLORS: Record<ResearchCategory, string> = {
  Agriculture: '#00f3ff',
  Water: '#3b82f6',
  Energy: '#facc15',
  District: '#a78bfa',
  Expansion: '#10b981',
};

export const CATEGORY_LABELS: Record<ResearchCategory, string> = {
  Agriculture: 'Tarım',
  Water: 'Su',
  Energy: 'Enerji',
  District: 'Bölge',
  Expansion: 'Genişletme',
};

export const CATEGORY_ICONS: Record<ResearchCategory, string> = {
  Agriculture: '🌾',
  Water: '💧',
  Energy: '⚡',
  District: '🏛️',
  Expansion: '📈',
};
