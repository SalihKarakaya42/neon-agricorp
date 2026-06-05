import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, CheckCircle2, Clock, Zap, ChevronDown, Coins, Box } from 'lucide-react';
import {
  ResearchCategory,
  CATEGORY_LABELS,
  CATEGORY_ICONS,
  CATEGORY_COLORS,
  ResearchTechDefinition,
  InputResource,
  ResearchTechData,
  ResearchNode,
} from './types/research-types';
import { getAllResearchTechs, buildResearchGraph, getHighlightPath } from './utils/research-graph-utils';
import { initialResearchDefinitions } from './constants/researchData';

interface ResearchGraphProps {
  currentCredits: number;
  onCreditsChange: (newCredits: number) => void;
  onStatBoost: (statName: string, boostValue: number) => void;
  researchState: { techs: ResearchTechData[]; timers: { [key: string]: number } };
  onResearchStateUpdate: (newState: { techs: ResearchTechData[]; timers: { [key: string]: number } }) => void;
  currentInventory: Record<string, number>;
  onInventoryChange: (newInventory: Record<string, number>) => void;
  onRegionGridCapacityChange?: (regionId: string, newCapacity: number) => void;
}

const CATEGORIES: (ResearchCategory | 'All')[] = ['All', 'Agriculture', 'Water', 'Energy', 'District', 'Expansion'];

const GRID_REGIONS = [
  { id: 'humid-cave', name: 'Nemli Mağara', icon: '💧' },
  { id: 'reactor-zone', name: 'Reaktör Bölgesi', icon: '⚡' },
  { id: 'abandoned-lab', name: 'Terk Edilmiş Lab', icon: '🧪' },
  { id: 'toxic-layer', name: 'Toksik Katman', icon: '☢️' },
  { id: 'megacorp-ruins', name: 'MegaCorp Kalıntıları', icon: '🏢' },
];

const getRegionName = (regionId: string) => GRID_REGIONS.find((region) => region.id === regionId)?.name || regionId;

const getDisplayName = (node: { id: string; name: string }) => {
  const match = node.id.match(/^grid-expansion-(.+)-(\d+)$/);
  if (!match) return node.name;
  return `${getRegionName(match[1])} Bölge Genişletme Lv.${match[2]}`;
};

const resourceImage = (res: string): string | undefined => {
  const map: Record<string, string> = {
    'Raw Lettuce': '/images/hydro-lettuce.png',
    'Raw Starch': '/images/rad-potato.png',
    'Raw Flour Base': '/images/synthetic-wheat.png',
    'Raw Paste': '/images/neon-tomato.png',
    'Glow Berry Batch': '/images/glow-berry.png',
    'Flour Pack': '/images/factory/flour-pack.svg',
    'Potato Starch': '/images/factory/potato-starch.svg',
    'Nutrient Dough': '/images/factory/nutrient-dough.svg',
    'Cyber Pizza': '/images/factory/cyber-pizza.svg',
    'Refined Gel': '/images/factory/refined-gel.svg',
    'Quantum Core': '/images/factory/quantum-core.svg',
    'Crystalized Nutrient': '/images/factory/crystalized-nutrient.svg',
    'Water': '',
  };
  return map[res];
};

const statDescription = (stat: string, value: number): string => {
  const descriptions: Record<string, string> = {
    farmCropGrowthSpeed: `Büyüme Hızı +%${Math.round(value * 100)}`,
    pumpPower: `Su Üretimi +${value}`,
    baseEnergyProduction: `Enerji Üretimi +${value}`,
    waterEfficiency: `Su Verimliliği +%${Math.round(value * 100)}`,
    maxEnergyCapacity: `Enerji Deposu +${value}`,
    tier3CropUnlock: 'Yeni Nesil Ekinler',
    podCapacity: `Poda Ekim Sınırı +${value}`,
    tier4CropUnlock: 'Genetik Ekinler',
    unlockedT3Factories: 'Gelişmiş Fabrikalar',
    unlockedPrestige: 'Prestij Sistemi',
    'gridCapacity-humid-cave': 'Nemli Mağara Ekim Alanı 4×5',
    'gridCapacity-reactor-zone': 'Reaktör Bölgesi Ekim Alanı 4×6',
    'gridCapacity-abandoned-lab': 'Terk Edilmiş Lab Ekim Alanı 4×7',
    'gridCapacity-toxic-layer': 'Toksik Katman Ekim Alanı 4×8',
    'gridCapacity-megacorp-ruins': 'MegaCorp Kalıntıları Ekim Alanı 4×10',
  };
  return descriptions[stat] || `+${value} ${stat}`;
};

const ResearchGraph: React.FC<ResearchGraphProps> = ({
  currentCredits,
  onCreditsChange,
  onStatBoost,
  researchState,
  onResearchStateUpdate,
  currentInventory,
  onInventoryChange,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ResearchCategory | 'All'>('All');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedTech, setSelectedTech] = useState<ResearchTechDefinition | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const { techs, timers } = researchState;
  void onStatBoost; // prop bypass - araştırma tamamlama tetiklemesi GameLoop/ResearchSystem'da yapılıyor
  const tcrop = (key: string) => key;

  const calculateCost = (techId: string, level: number) => { const d = initialResearchDefinitions.find(x => x.id === techId); return d ? Math.round(d.baseCost * Math.pow(level, 1.45)) : Infinity; };
  const calculateBaseTimeSeconds = (techId: string) => { const d = initialResearchDefinitions.find(x => x.id === techId); return d ? Math.round(d.baseCost / 250) : 999; };
  const canAffordResources = (inputs: InputResource[]) => { return inputs.every(r => (currentInventory[r.resource] || 0) >= r.amount); };

  const startResearch = (techDef: ResearchTechDefinition) => {
    const current = techs.find(t => t.id === techDef.id) || { id: techDef.id, level: 1, isResearched: false };
    const cost = calculateCost(techDef.id, current.level);

    if (!canAffordResources(techDef.inputResources)) {
      alert("Yetersiz kaynak!");
      return;
    }
    if (currentCredits < cost) {
      alert("Yetersiz kredi!");
      return;
    }

    const newInv = { ...currentInventory };
    techDef.inputResources.forEach((r: InputResource) => {
      newInv[r.resource] = (newInv[r.resource] || 0) - r.amount;
      if (newInv[r.resource] <= 0) delete newInv[r.resource];
    });

    onInventoryChange(newInv);
    onCreditsChange(currentCredits - cost);

    const existingIdx = techs.findIndex(t => t.id === techDef.id);
    const newTechs = [...techs];
    if (existingIdx === -1) newTechs.push({ id: techDef.id, level: 1, isResearched: false });

    onResearchStateUpdate({
      techs: newTechs,
      timers: { ...timers, [techDef.id]: calculateBaseTimeSeconds(techDef.id) }
    });
    setSelectedTech(null);
  };

  // Tüm araştırmaları ve state'i yükle
  const allTechs = useMemo(() => getAllResearchTechs(), []);
  const { nodes } = useMemo(() => buildResearchGraph(allTechs, researchState), [allTechs, researchState]);

  // Hover edilen veya seçilen node'un bağımlılık zincirini bul
  const activeHighlightPath = useMemo(() => {
    const activeId = hoveredNodeId || selectedNodeId;
    if (!activeId) return [];
    return getHighlightPath(activeId, nodes);
  }, [hoveredNodeId, selectedNodeId, nodes]);

  // Grid genişletme araştırmaları ayrı track olarak gösterilir; normal matristen çıkarılır.
  const filteredNodes = useMemo(() => {
    return nodes.filter((node) => {
      if (node.id.startsWith('grid-expansion-')) return false;
      return selectedCategory === 'All' || node.category === selectedCategory;
    });
  }, [nodes, selectedCategory]);

  const gridTracks = useMemo(() => {
    return GRID_REGIONS.map((region) => {
      const regionNodes = nodes.filter((node) => node.id.startsWith(`grid-expansion-${region.id}-`));
      const completedLevel = regionNodes.filter((node) => node.status === 'completed').length;
      const activeNode = regionNodes.find((node) => node.status === 'in-progress') || regionNodes.find((node) => node.status === 'available') || regionNodes[completedLevel];
      return { ...region, completedLevel, maxLevel: 5, activeNode };
    });
  }, [nodes]);

  const getCategoryColor = (cat: ResearchCategory) => CATEGORY_COLORS[cat] || '#00f3ff';

  // Node durumu için cyberpunk stil belirle
  const getNodeStyle = (node: ResearchNode) => {
    const isHighlighted = activeHighlightPath.length > 0 && activeHighlightPath.includes(node.id);
    const isDirectActive = selectedNodeId === node.id || hoveredNodeId === node.id;
    const hasPathActive = activeHighlightPath.length > 0;

    // Opacity belirle (Eğer bir yol vurgulanıyorsa ve bu node o yolda değilse soluklaştır)
    let opacity = 'opacity-100';
    if (hasPathActive && !isHighlighted) {
      opacity = 'opacity-30 scale-95';
    }

    let borderClass = 'border-neutral-800';
    let textClass = 'text-neutral-400';
    let glowStyle = {};

    switch (node.status) {
      case 'completed':
        borderClass = 'border-[#10b981]/50';
        textClass = 'text-[#10b981]';
        if (isDirectActive || isHighlighted) {
          glowStyle = { boxShadow: '0 0 15px rgba(16, 185, 129, 0.4)' };
        }
        break;
      case 'in-progress':
        borderClass = 'border-[#facc15]/80';
        textClass = 'text-[#facc15]';
        glowStyle = { boxShadow: '0 0 10px rgba(250, 204, 21, 0.3)' };
        break;
      case 'available':
        const color = getCategoryColor(node.category);
        borderClass = 'border-[#00f3ff]/40';
        textClass = 'text-white';
        if (isDirectActive || isHighlighted) {
          glowStyle = { boxShadow: `0 0 15px ${color}50` };
          borderClass = 'border-current';
        }
        break;
      case 'locked':
      default:
        borderClass = 'border-neutral-800 bg-[#070708]/60';
        textClass = 'text-neutral-600';
        break;
    }

    return { borderClass, textClass, glowStyle, opacity };
  };

  return (
    <div className="flex flex-col h-full bg-[#0c0c0d] border border-[#00f3ff]/20 rounded-xl font-mono select-none pb-20">

      {/* ── ÜST BAR: HEADER & SKOR ───────────────────────────────────── */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#0e0e10] border-b border-[#00f3ff]/10">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-4 bg-[#00f3ff] rounded-full shadow-[0_0_8px_#00f3ff]" />
          <span className="text-[12px] font-bold text-white tracking-wider">SİBER MATRİS BAĞLANTILARI</span>
        </div>
        <div className="flex items-center gap-3 text-[10px] text-neutral-400">
          <span>Krediler: <span className="text-[#facc15] font-bold">{currentCredits}₿</span></span>
          <span className="w-px h-3 bg-neutral-800" />
          <span>Açılan: <span className="text-[#10b981] font-bold">{nodes.filter(n => n.status === 'completed').length}</span>/{nodes.length}</span>
        </div>
      </div>

      {/* ── KATEGORİ AÇILIR MENÜSÜ ────────────────────────────────────── */}
      <div className="relative px-3 py-2 bg-[#09090b] border-b border-[#00f3ff]/10">
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="flex items-center gap-2 px-4 py-1.5 rounded bg-[#0b0b0d] border border-[#00f3ff]/20 text-[10px] uppercase font-bold text-white hover:border-[#00f3ff]/50 transition-all"
        >
          {selectedCategory === 'All' ? '◈ KATEGORİ: TÜMÜ' : `◈ KATEGORİ: ${CATEGORY_LABELS[selectedCategory as ResearchCategory]}`}
          <ChevronDown className="w-3 h-3" />
        </button>
        {isMenuOpen && (
          <div className="absolute top-full left-3 mt-1 w-48 bg-[#0e0e11] border border-[#00f3ff]/20 rounded-lg shadow-2xl z-50 overflow-hidden">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setSelectedCategory(cat);
                  setIsMenuOpen(false);
                }}
                className="w-full text-left px-4 py-2.5 text-[10px] uppercase hover:bg-[#00f3ff]/10 text-neutral-300 transition-colors"
              >
                {cat === 'All' ? 'TÜMÜ' : CATEGORY_LABELS[cat as ResearchCategory]}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── ORTA: MATRİS DÜZENİ ────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto p-4 bg-[#080809] bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(0,243,255,0.04),transparent)]">
        {(selectedCategory === 'All' || selectedCategory === 'Expansion') && (
          <div className="mb-5">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-1 h-4 rounded-full bg-[#10b981] shadow-[0_0_8px_#10b981]" />
              <h3 className="text-[11px] uppercase tracking-wider font-bold text-[#10b981]">Bölge Grid Genişletme</h3>
              <span className="text-[9px] text-neutral-600">Her bölge tek track, 5 seviye</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
              {gridTracks.map((track) => (
                <button
                  key={track.id}
                  onClick={() => {
                    if (track.activeNode) {
                       const techDef = initialResearchDefinitions.find(d => d.id === track.activeNode?.id);
                       if (techDef) {
                         setSelectedTech(techDef);
                       } else {
                         console.error("Grid genişletme node'u için ResearchTechDefinition bulunamadı:", track.activeNode.id);
                       }
                    }
                  }}
                  className="text-left p-3 rounded-lg border border-[#10b981]/25 bg-[#0b0b0d] hover:border-[#10b981]/60 hover:bg-[#0e1110] transition-all"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span>{track.icon}</span>
                      <span className="text-[11px] font-bold text-white truncate">{track.name} Bölge Genişletme</span>
                    </div>
                    <span className="text-[9px] font-bold text-[#10b981]">Lv {track.completedLevel}/{track.maxLevel}</span>
                  </div>
                  <div className="grid grid-cols-5 gap-1 mb-2">
                    {Array.from({ length: track.maxLevel }).map((_, index) => {
                      const level = index + 1;
                      const isDone = level <= track.completedLevel;
                      const isNext = level === track.completedLevel + 1;
                      return (
                        <div
                          key={level}
                          className={`h-7 rounded border flex items-center justify-center text-[8px] font-bold ${
                            isDone
                              ? 'border-[#10b981] bg-[#10b981]/20 text-[#10b981]'
                              : isNext
                                ? 'border-[#00f3ff]/60 bg-[#00f3ff]/10 text-[#00f3ff]'
                                : 'border-neutral-800 bg-[#060607] text-neutral-700'
                          }`}
                        >
                          L{level}
                        </div>
                      );
                    })}
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden bg-neutral-900 border border-neutral-800">
                    <div className="h-full bg-gradient-to-r from-[#10b981] to-[#00f3ff]" style={{ width: `${(track.completedLevel / track.maxLevel) * 100}%` }} />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
        {selectedCategory !== 'Expansion' && <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {filteredNodes.map((node) => {
            const { borderClass, textClass, glowStyle, opacity } = getNodeStyle(node);
            const color = getCategoryColor(node.category);
            const isSelected = selectedNodeId === node.id;
            const techDef = initialResearchDefinitions.find(d => d.id === node.id);

            return (
              <div
                key={node.id}
                onClick={() => {
                  if (isSelected) {
                    setSelectedNodeId(null);
                    setSelectedTech(null);
                  } else {
                    setSelectedNodeId(node.id);
                    if (techDef) setSelectedTech(techDef);
                  }
                }}
                onMouseEnter={() => setHoveredNodeId(node.id)}
                onMouseLeave={() => setHoveredNodeId(null)}
                style={glowStyle}
                className={`relative p-3 rounded-lg border bg-[#0b0b0d] hover:bg-[#0e0e11] cursor-pointer transition-all duration-300 flex flex-col justify-between min-h-[90px] ${borderClass} ${opacity}`}
              >
                {/* Sol Üst Köşe Kategori Neon Işığı */}
                <div
                  className="absolute left-0 top-0 w-1.5 h-6 rounded-r"
                  style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}` }}
                />

                {/* Node Başlık ve İkon */}
                <div className="flex items-start justify-between gap-1.5 pl-1.5">
                  <div className="flex flex-col min-w-0">
                    <span className="text-[9px] uppercase tracking-wide text-neutral-500">
                      {CATEGORY_LABELS[node.category]}
                    </span>
                    <span className="text-[11px] font-bold text-white leading-tight truncate mt-0.5">
                      {getDisplayName(node)}
                    </span>
                  </div>
                  <span className="text-[12px]">{CATEGORY_ICONS[node.category]}</span>
                </div>

                {/* Alt Kısım: Durum ve Süre */}
                <div className="flex items-end justify-between mt-2 pl-1.5 text-[9px] font-mono">
                  <div className={`flex items-center gap-1 ${textClass} font-bold`}>
                    {node.status === 'locked' && <Lock className="w-2.5 h-2.5" />}
                    {node.status === 'in-progress' && <Clock className="w-2.5 h-2.5 animate-spin" />}
                    {node.status === 'completed' && <CheckCircle2 className="w-2.5 h-2.5" />}
                    <span className="uppercase tracking-wider">
                      {node.status === 'locked' && 'kılıtlı'}
                      {node.status === 'available' && 'mevcut'}
                      {node.status === 'in-progress' && 'süreçte'}
                      {node.status === 'completed' && 'aktif'}
                    </span>
                  </div>
                  <span className="text-neutral-500 font-bold">{node.time}s</span>
                </div>
              </div>
            );
          })}
        </div>}
      </div>

      {/* ── MODAL ──────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {selectedTech && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm px-4" onClick={() => setSelectedTech(null)}>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-sm bg-[#131314] rounded-2xl border border-[#00f3ff]/30 p-4 shadow-[0_0_35px_rgba(0,243,255,0.2)]"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#0e0e0f] border border-white/10 flex-shrink-0">
                  <img src={selectedTech.image || '/images/default-research.svg'} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-mono text-sm text-white font-bold uppercase tracking-wider">{getDisplayName(selectedTech)}</h3>
                  <div className="flex items-center gap-1.5 mt-1">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: selectedTech.category ? getCategoryColor(selectedTech.category) : '#849495' }} />
                    <span className="font-mono text-[10px] text-[#b9cacb]">{selectedTech.category || 'General'}</span>
                  </div>
                </div>
                <button onClick={() => setSelectedTech(null)} className="p-1.5 text-white/60 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer">✕</button>
              </div>

              {(() => {
                const td = techs.find(t => t.id === selectedTech.id) || { id: selectedTech.id, level: 1, isResearched: false };
                const cost = calculateCost(selectedTech.id, td.level);
                const canAfford = currentCredits >= cost && canAffordResources(selectedTech.inputResources);
                const isResearched = td.isResearched;
                const isResearching = (timers[selectedTech.id] || 0) > 0;

                return (
                  <div className="flex flex-col gap-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-[#0e0e0f]/60 rounded-xl p-3 border border-white/5">
                        <h4 className="font-mono text-[9px] text-[#849495] uppercase tracking-wider mb-2">Gereksinimler</h4>
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center justify-between bg-[#0e0e0f]/40 p-1.5 rounded border border-white/5">
                            <Coins className="w-3.5 h-3.5 text-[#00f3ff]" />
                            <span className={`font-mono text-[10px] font-bold ${currentCredits >= cost ? 'text-white' : 'text-red-400'}`}>
                              {cost} / {Math.floor(currentCredits)}
                            </span>
                          </div>
                          {selectedTech.inputResources.map((r, idx) => (
                            <div key={idx} className="flex items-center justify-between bg-[#0e0e0f]/40 p-1.5 rounded border border-white/5">
                              <div className="flex items-center gap-1">
                                {resourceImage(r.resource) ? (
                                  <img src={resourceImage(r.resource)} alt="" className="w-4 h-4 rounded object-cover" />
                                ) : <Box className="w-3 h-3 text-[#849495]" />}
                                <span className="font-mono text-[9px] text-[#849495] truncate max-w-[40px]">{tcrop(r.resource)}</span>
                              </div>
                              <span className={`font-mono text-[10px] font-bold ${(currentInventory[r.resource] || 0) >= r.amount ? 'text-white' : 'text-red-400'}`}>
                                {r.amount} / {currentInventory[r.resource] || 0}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        <div className="bg-[#0e0e0f]/60 rounded-xl p-3 border border-white/5 h-full">
                          <h4 className="font-mono text-[9px] text-[#849495] uppercase tracking-wider mb-2">Etki</h4>
                          <div className="flex items-start gap-2">
                            <Zap className="w-3.5 h-3.5 text-yellow-400 shrink-0 mt-0.5" />
                            <p className="font-mono text-[10px] text-[#b9cacb] leading-tight">
                              {statDescription(selectedTech.unlocks.stat, selectedTech.unlocks.value)}
                            </p>
                          </div>
                        </div>
                        <div className="bg-[#0e0e0f]/60 rounded-xl p-3 border border-white/5">
                          <h4 className="font-mono text-[9px] text-[#849495] uppercase tracking-wider mb-2">Süre</h4>
                          <div className="flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                            <span className="font-mono text-[12px] font-bold text-yellow-400">{calculateBaseTimeSeconds(selectedTech.id)}s</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-auto pt-4 border-t border-white/5">
                      {isResearched ? (
                        <div className="w-full py-3 bg-emerald-600/20 border border-emerald-500/30 rounded-xl text-[12px] font-mono font-bold text-emerald-400 flex items-center justify-center gap-2">
                          <CheckCircle2 className="w-4 h-4" /> TAMAMLANDI
                        </div>
                      ) : isResearching ? (
                        <div className="w-full py-3 bg-yellow-600/20 border border-yellow-500/30 rounded-xl text-[12px] font-mono font-bold text-yellow-400 flex items-center justify-center gap-2">
                          <Clock className="w-4 h-4" /> {timers[selectedTech.id]}s
                        </div>
                      ) : (
                        <button onClick={() => startResearch(selectedTech)}
                          disabled={!canAfford}
                          className={`w-full py-3 rounded-xl font-mono text-[12px] font-bold uppercase transition-all cursor-pointer ${
                            canAfford
                              ? 'bg-[#00f3ff] text-neutral-950 shadow-[0_0_15px_rgba(0,243,255,0.3)] hover:shadow-[0_0_20px_rgba(0,243,255,0.5)] active:scale-95'
                              : 'bg-[#1c1c1e] text-[#3a494b] border border-white/5 cursor-not-allowed'
                          }`}>
                          {canAfford ? 'ARAŞTIRMAYI BAŞLAT' : 'KAYNAK YETERSİZ'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default ResearchGraph;
