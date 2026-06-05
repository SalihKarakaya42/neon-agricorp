import dagre from 'dagre';
import { ResearchNode, ResearchEdge, ResearchTechDefinition } from '../types/research-types';

// Mevcut araştırma tanımları (ResearchSystem.tsx'ten kopyalanacak)
export const initialResearchDefinitions: ResearchTechDefinition[] = [
  { id: 'agri-1', name: 'Hidroponik Verimlilik I', category: 'Agriculture', baseCost: 500, unlocks: { stat: 'farmCropGrowthSpeed', value: 0.1 }, image: '/images/research/hydroponic.svg', inputResources: [{ resource: 'Raw Lettuce', amount: 3 }] },
  { id: 'water-1', name: 'Derin Kuyu Pompası I', category: 'Water', baseCost: 800, unlocks: { stat: 'pumpPower', value: 2 }, image: '/images/research/well-pump.svg', inputResources: [{ resource: 'Raw Starch', amount: 3 }] },
  { id: 'energy-1', name: 'Temel Reaktör Çekirdeği I', category: 'Energy', baseCost: 1000, unlocks: { stat: 'baseEnergyProduction', value: 5 }, image: '/images/research/reactor-core.svg', inputResources: [{ resource: 'Raw Flour Base', amount: 2 }] },
  { id: 'water-2', name: 'Hidroponik Su Yönetimi I', category: 'Water', baseCost: 1500, unlocks: { stat: 'waterEfficiency', value: 0.1 }, image: '/images/research/water-mgmt.svg', inputResources: [{ resource: 'Raw Paste', amount: 5 }], prerequisites: ['water-1'] },
  { id: 'energy-2', name: 'Kapasitör Bankası V1', category: 'Energy', baseCost: 2000, unlocks: { stat: 'maxEnergyCapacity', value: 500 }, image: '/images/research/capacitor.svg', inputResources: [{ resource: 'Glow Berry Batch', amount: 3 }], prerequisites: ['energy-1'] },
  { id: 'district-1', name: 'Jeotermal Bağlantı', category: 'Energy', baseCost: 3500, unlocks: { stat: 'baseEnergyProduction', value: 10 }, image: '/images/research/geothermal.svg', inputResources: [{ resource: 'Flour Pack', amount: 3 }, { resource: 'Potato Starch', amount: 2 }], prerequisites: ['energy-2'] },
  { id: 'agri-2', name: 'Laboratuvar Sistemleri', category: 'Agriculture', baseCost: 4000, unlocks: { stat: 'tier3CropUnlock', value: 1 }, image: '/images/research/laboratory.svg', inputResources: [{ resource: 'Flour Pack', amount: 5 }, { resource: 'Nutrient Dough', amount: 3 }], prerequisites: ['agri-1'] },
  { id: 'agri-3', name: 'Genişletilmiş Sektörler I', category: 'Agriculture', baseCost: 6000, unlocks: { stat: 'podCapacity', value: 4 }, image: '/images/research/expansion.svg', inputResources: [{ resource: 'Cyber Pizza', amount: 2 }, { resource: 'Refined Gel', amount: 3 }], prerequisites: ['agri-2'] },
  { id: 'agri-4', name: 'Genetik Mühendisliği', category: 'Agriculture', baseCost: 20000, unlocks: { stat: 'tier4CropUnlock', value: 1 }, image: '/images/research/genetic.svg', inputResources: [{ resource: 'Quantum Core', amount: 3 }, { resource: 'Crystalized Nutrient', amount: 2 }], prerequisites: ['agri-3'] },
  { id: 'district-2', name: 'Kazı Protokolü I', category: 'District', baseCost: 5000, unlocks: { stat: 'unlockedT3Factories', value: 1 }, image: '/images/research/excavation.svg', inputResources: [{ resource: 'Cyber Pizza', amount: 5 }, { resource: 'Nutrient Dough', amount: 5 }] },
  { id: 'prestige-1', name: 'Medeniyet Taslağı', category: 'District', baseCost: 15000, unlocks: { stat: 'unlockedPrestige', value: 1 }, image: '/images/research/blueprint.svg', inputResources: [{ resource: 'Quantum Core', amount: 3 }, { resource: 'Refined Gel', amount: 5 }], prerequisites: ['district-2'] },
];

// Grid expansion araştırmaları (Expansion kategorisi)
const GRID_EXPANSION_REGIONS = ['humid-cave', 'reactor-zone', 'abandoned-lab', 'toxic-layer', 'megacorp-ruins'];
const GRID_EXPANSION_LEVELS = 5;

export function generateGridExpansionTechs(): ResearchTechDefinition[] {
  const techs: ResearchTechDefinition[] = [];

  GRID_EXPANSION_REGIONS.forEach((region, regionIdx) => {
    for (let level = 1; level <= GRID_EXPANSION_LEVELS; level++) {
      const techId = `grid-expansion-${region}-${level}`;
      const prerequisites: string[] = [];

      // Aynı bölgede önceki level
      if (level > 1) {
        prerequisites.push(`grid-expansion-${region}-${level - 1}`);
      }

      // Önceki bölgenin son level'i
      if (regionIdx > 0 && level === 1) {
        prerequisites.push(`grid-expansion-${GRID_EXPANSION_REGIONS[regionIdx - 1]}-${GRID_EXPANSION_LEVELS}`);
      }

      techs.push({
        id: techId,
        name: `Grid Genişletme ${level}`,
        category: 'Expansion',
        baseCost: 2000 + (level - 1) * 1000,
        unlocks: { stat: `gridCapacity-${region}`, value: 4 + level },
        image: '/images/research/expansion.svg',
        inputResources: [{ resource: 'Raw Lettuce', amount: 10 }],
        prerequisites,
      });
    }
  });

  return techs;
}

// Tüm araştırmaları birleştir
export function getAllResearchTechs(): ResearchTechDefinition[] {
  return [...initialResearchDefinitions, ...generateGridExpansionTechs()];
}

// Graph data oluştur
export function buildResearchGraph(
  techs: ResearchTechDefinition[],
  researchState: { techs: any[]; timers: Record<string, number> }
): { nodes: ResearchNode[]; edges: ResearchEdge[] } {
  const nodes: ResearchNode[] = techs.map((tech) => {
    const researchData = researchState.techs.find((t) => t.id === tech.id);
    const isInProgress = researchState.timers[tech.id] > 0;
    const isCompleted = researchData?.isResearched ?? false;

    let status: 'locked' | 'available' | 'in-progress' | 'completed' = 'locked';
    if (isCompleted) status = 'completed';
    else if (isInProgress) status = 'in-progress';
    else if (!tech.prerequisites || tech.prerequisites.length === 0) status = 'available';
    else if (tech.prerequisites.every((prereqId) => researchState.techs.find((t) => t.id === prereqId)?.isResearched)) {
      status = 'available';
    }

    return {
      id: tech.id,
      name: tech.name,
      category: tech.category,
      status,
      prerequisites: tech.prerequisites || [],
      cost: tech.baseCost,
      time: Math.round(tech.baseCost / 250),
      bonus: tech.unlocks,
      level: researchData?.level ?? 0,
      isResearched: isCompleted,
      inputResources: tech.inputResources,
    };
  });

  const edges: ResearchEdge[] = [];
  techs.forEach((tech) => {
    if (tech.prerequisites) {
      tech.prerequisites.forEach((prereqId: string) => {
        edges.push({
          id: `${prereqId}-${tech.id}`,
          source: prereqId,
          target: tech.id,
          type: 'prerequisite',
          animated: false,
        });
      });
    }
  });

  return { nodes, edges };
}

// Dagre layout hesapla
export function calculateDagreLayout(
  nodes: ResearchNode[],
  edges: ResearchEdge[]
): Record<string, { x: number; y: number }> {
  const g = new dagre.graphlib.Graph();
  g.setGraph({ rankdir: 'LR', nodesep: 100, ranksep: 150 });
  g.setDefaultEdgeLabel(() => ({}));

  nodes.forEach((node) => {
    g.setNode(node.id, { width: 140, height: 100 });
  });

  edges.forEach((edge) => {
    g.setEdge(edge.source, edge.target);
  });

  dagre.layout(g);

  const positions: Record<string, { x: number; y: number }> = {};
  g.nodes().forEach((nodeId) => {
    const node = g.node(nodeId);
    positions[nodeId] = { x: node.x, y: node.y };
  });

  return positions;
}

// Prerequisite zinciri hesapla (seçildiğinde vurgulama için)
export function getPrerequisitePath(nodeId: string, nodes: ResearchNode[]): string[] {
  const path: string[] = [nodeId];
  const node = nodes.find((n) => n.id === nodeId);

  if (node && node.prerequisites.length > 0) {
    node.prerequisites.forEach((prereqId: string) => {
      path.push(...getPrerequisitePath(prereqId, nodes));
    });
  }

  return [...new Set(path)]; // Deduplicate
}

// Dependent nodes hesapla (seçildiğinde vurgulama için)
export function getDependentNodes(nodeId: string, nodes: ResearchNode[]): string[] {
  const dependents: string[] = [];

  nodes.forEach((node) => {
    if (node.prerequisites.includes(nodeId)) {
      dependents.push(node.id);
      dependents.push(...getDependentNodes(node.id, nodes));
    }
  });

  return [...new Set(dependents)];
}

// Tam vurgu yolu (prerequisites + dependents)
export function getHighlightPath(nodeId: string, nodes: ResearchNode[]): string[] {
  const prerequisites = getPrerequisitePath(nodeId, nodes);
  const dependents = getDependentNodes(nodeId, nodes);
  return [...new Set([...prerequisites, ...dependents])];
}
