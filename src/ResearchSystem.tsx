import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from './i18n';
import { CheckCircle2, Clock, Box, Coins, Zap, Search } from 'lucide-react';
import { ResearchCategory, CATEGORY_ICONS } from './types/research-types';
import { getAllResearchTechs } from './utils/research-graph-utils';
import { researchCost, researchTime } from './constants/balance';
import { MARKET_CONFIG } from './constants/balance';

interface ResearchTechData { id: string; level: number; isResearched: boolean; }
import type { InputResource, ResearchTechDefinition } from './types/research-types';

interface ResearchSystemProps {
  currentCredits: number;
  onCreditsChange: (newCredits: number) => void;
  onStatBoost: (statName: string, boostValue: number) => void;
  researchState: { techs: ResearchTechData[]; timers: { [key: string]: number } };
  onResearchStateUpdate: (newState: { techs: ResearchTechData[]; timers: { [key: string]: number } }) => void;
  currentInventory: Record<string, number>;
  onInventoryChange: (newInventory: Record<string, number>) => void;
  onRegionGridCapacityChange?: (regionId: string, newCapacity: number) => void;
}

/**
 * Tüm araştırma tanımları (11 temel + 25 grid expansion = 36 toplam).
 * Kaynak: src/constants/researchData.json + utils/research-graph-utils.ts (generateGridExpansionTechs)
 */
const initialResearchDefinitions: ResearchTechDefinition[] = getAllResearchTechs();

const resourceImage = (res: string): string | undefined => {
  return MARKET_CONFIG.RESOURCE_IMAGES[res];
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

const categoryIcon = (cat: string) => {
  switch (cat) {
    case 'Agriculture': return '#00f3ff';
    case 'Water': return '#3b82f6';
    case 'Energy': return '#facc15';
    case 'District': return '#a78bfa';
    case 'Expansion': return '#10b981';
    default: return '#849495';
  }
};

const ResearchSystem: React.FC<ResearchSystemProps> = ({ currentCredits, onCreditsChange, onStatBoost, researchState, onResearchStateUpdate, currentInventory, onInventoryChange, onRegionGridCapacityChange }) => {
  const { t } = useLanguage();
  const { techs, timers } = researchState;
  const [selectedTech, setSelectedTech] = useState<ResearchTechDefinition | null>(null);
  const tnames = (key: string) => key;
  const tcat = (key: string) => t(`categories.${key}`) || key;
  const tcrop = (key: string) => t(`crops.${key}`) || key;

  /** balance.ts'ten formül sabitleri */
  const calculateCost = (techId: string, level: number): number => {
    const d = initialResearchDefinitions.find(x => x.id === techId);
    return d ? researchCost(d.baseCost, level) : Infinity;
  };
  const calculateBaseTimeSeconds = (techId: string): number => {
    const d = initialResearchDefinitions.find(x => x.id === techId);
    return d ? researchTime(d.baseCost) : 999;
  };

  const activeResearchCount = useMemo(() => Object.values(timers).filter(t => t > 0).length, [timers]);
  const completedResearchCount = useMemo(() => techs.filter(t => t.isResearched).length, [techs]);
  void completedResearchCount;

  const canAffordResources = (inputs: InputResource[]) => {
    return inputs.every(r => (currentInventory[r.resource] || 0) >= r.amount);
  };

  const startResearch = (techDef: ResearchTechDefinition) => {
    const current = techs.find(t => t.id === techDef.id) || { id: techDef.id, level: 1, isResearched: false };
    const cost = calculateCost(techDef.id, current.level);
    if (currentCredits < cost || !canAffordResources(techDef.inputResources)) return;

    // Prerequisites kontrol et
    if (techDef.prerequisites && techDef.prerequisites.length > 0) {
      const allPrerequisitesMet = techDef.prerequisites.every(prereqId => {
        const prereqTech = techs.find(t => t.id === prereqId);
        return prereqTech && prereqTech.isResearched;
      });
      if (!allPrerequisitesMet) return;
    }

    const newInv = { ...currentInventory };
    techDef.inputResources.forEach(r => {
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

  return (
    <div className="flex flex-col gap-3">
      {/* Active Research Section */}
      {activeResearchCount > 0 && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-[#00f3ff]/10 to-[#0088ff]/10 rounded-lg border border-[#00f3ff]/10 backdrop-blur-sm">
            <div className="flex items-center gap-2">
              <div className="w-1 h-6 bg-gradient-to-b from-[#00f3ff] to-[#0088ff] rounded-full" />
              <h3 className="font-mono text-[12px] text-[#00f3ff] uppercase tracking-wider font-bold">
                <Search className="w-4 h-4 inline mr-2" /> Aktif Araştırma
              </h3>
              <span className="font-mono text-[10px] text-[#849495] bg-[#0e0e0f]/60 px-2 py-1 rounded border border-white/5">
                {activeResearchCount} İş
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {Object.entries(timers).filter(([_, time]) => time > 0).map(([id, time]) => {
              const def = initialResearchDefinitions.find(d => d.id === id);
              if (!def) return null;
              const total = calculateBaseTimeSeconds(id);
              const progress = Math.round((1 - time / total) * 100);

              return (
                <div key={id} className="flex flex-col gap-2 p-3 bg-gradient-to-r from-[#0e0e0f] to-[#0a0a0b] rounded-lg border border-[#00f3ff]/20">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] text-[#00f3ff] font-bold uppercase">{tnames(def.name)}</span>
                    <span className="font-mono text-[9px] text-[#00f3ff] font-bold">{time}s</span>
                  </div>
                  <div className="w-2 h-2 bg-[#0e0e0f]/60 rounded-full overflow-hidden border border-[#00f3ff]/20">
                    <div
                      className="h-full bg-gradient-to-r from-[#00f3ff] to-[#0088ff] shadow-[0_0_8px_rgba(0,243,255,0.5)] transition-all duration-1000 linear"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Technology Tree Section */}
      {Object.entries(initialResearchDefinitions.reduce((acc, tech) => {
        if (!acc[tech.category]) acc[tech.category] = [];
        acc[tech.category].push(tech);
        return acc;
      }, {} as Record<string, typeof initialResearchDefinitions>)).map(([category, techsInCategory]) => (
        <section key={category} className="flex flex-col gap-3">
            <div className="flex items-center gap-2 px-2 py-1 bg-gradient-to-r from-[#00f3ff]/5 to-[#0088ff]/5 rounded border border-[#00f3ff]/5 w-full">
              <div className="w-1 h-6 bg-gradient-to-b from-[#00f3ff] to-[#0088ff] rounded-full" />
              <h3 className="font-mono text-[12px] text-[#00f3ff] uppercase tracking-wider font-bold">
                 <span className="mr-2">{CATEGORY_ICONS[category as ResearchCategory] || '🔬'}</span>
                 {tcat(category)}
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {techsInCategory.filter(techDef => {
                // Eğer bu bir grid genişletme araştırmasıysa, sadece ilkini veya bir öncekini tamamlamışsak göster
                if (techDef.id.startsWith('grid-expansion-')) {
                  const isResearched = techs.find(t => t.id === techDef.id)?.isResearched;
                  if (isResearched) return true;

                  // İlk ise göster
                  if (!techDef.prerequisites || techDef.prerequisites.length === 0) return true;

                  // Ön koşul tamamlanmış mı?
                  const allPrereqsMet = techDef.prerequisites.every(prereqId => {
                    const prereqTech = techs.find(t => t.id === prereqId);
                    return prereqTech && prereqTech.isResearched;
                  });
                  return allPrereqsMet;
                }
                return true;
              }).map(techDef => {
                const techData = techs.find(t => t.id === techDef.id) || { id: techDef.id, level: 1, isResearched: false };
                const cost = calculateCost(techDef.id, techData.level);
                const isResearching = (timers[techDef.id] || 0) > 0;
                const isResearched = techData.isResearched;
                const canAffordAll = currentCredits >= cost && canAffordResources(techDef.inputResources);

                return (
                  <button key={techDef.id}
                    onClick={() => !isResearching && setSelectedTech(techDef)}
                    aria-label={`${techDef.name} araştırması - ${isResearched ? 'tamamlandı' : isResearching ? 'araştırılıyor' : canAffordAll ? 'başlatılabilir' : 'kaynak yetersiz'}`}
                    aria-disabled={isResearching}
                    className={`relative overflow-hidden rounded-xl transition-all cursor-pointer active:scale-[0.98] border text-left ${
                      isResearched
                        ? 'border-emerald-500/40 bg-black'
                        : isResearching
                          ? 'border-yellow-500/40 opacity-80'
                          : canAffordAll
                            ? 'border-[#00f3ff]/30 hover:border-[#00f3ff]/60 hover:shadow-[0_0_16px_rgba(0,243,255,0.2)]'
                            : 'border-white/10 opacity-60'
                    } bg-black p-3`}>

                    {canAffordAll && !isResearched && !isResearching && (
                      <div className="absolute inset-0 bg-gradient-to-br from-[#00f3ff]/5 via-transparent to-[#0088ff]/5 pointer-events-none" />
                    )}

                    <div className="mb-3 overflow-hidden w-full relative">
                      <h4 className="font-mono text-[11px] text-[#00f3ff] font-bold uppercase tracking-wider truncate">
                        {tnames(techDef.name)}
                      </h4>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-16 h-16 rounded-lg flex-shrink-0 relative overflow-hidden border border-white/10 bg-[#0e0e0f]/60">
                        <img src={techDef.image} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
                        {isResearched && (
                          <div className="absolute inset-0 bg-emerald-500/20 flex items-center justify-center">
                            <CheckCircle2 className="w-6 h-6 text-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.5)]" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col gap-2 relative">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1 bg-[#0e0e0f]/80 px-1.5 py-0.5 rounded border border-white/10 w-fit">
                            <Coins className="w-3 h-3 text-[#00f3ff]" />
                            <span className={`font-mono text-[10px] font-bold ${currentCredits >= cost ? 'text-white' : 'text-red-400'}`}>{cost}</span>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {techDef.inputResources.map((r, idx) => (
                              <div key={idx} className="flex items-center gap-1 bg-[#0e0e0f]/80 px-1.5 py-0.5 rounded border border-white/10">
                                <span className={`font-mono text-[10px] font-bold ${(currentInventory[r.resource] || 0) >= r.amount ? 'text-white' : 'text-red-400'}`}>{r.amount}</span>
                                {resourceImage(r.resource) ? (
                                  <img src={resourceImage(r.resource)} alt="" loading="lazy" decoding="async" className="w-3 h-3 rounded object-cover" />
                                ) : <Box className="w-3 h-3 text-[#849495]" />}
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="absolute bottom-0 right-0 flex items-center gap-1 bg-[#0e0e0f]/80 px-1.5 py-0.5 rounded border border-white/5 backdrop-blur-sm">
                          <Clock className="w-2.5 h-2.5 text-yellow-400" />
                          <span className="font-mono text-[10px] text-yellow-400 font-bold">{calculateBaseTimeSeconds(techDef.id)}s</span>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
        </section>
      ))}

      {/* Research Modal */}
      <AnimatePresence>
        {selectedTech && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-4" onClick={() => setSelectedTech(null)}>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-sm bg-[#131314] rounded-2xl border border-[#00f3ff]/30 p-4 shadow-[0_0_35px_rgba(0,243,255,0.2)]"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#0e0e0f] border border-white/10 flex-shrink-0">
                  <img src={selectedTech.image} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-mono text-sm text-white font-bold uppercase tracking-wider">{tnames(selectedTech.name)}</h3>
                  <div className="flex items-center gap-1.5 mt-1">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: categoryIcon(selectedTech.category) }} />
                    <span className="font-mono text-[10px] text-[#b9cacb]">{tcat(selectedTech.category)}</span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedTech(null)}
                  aria-label="Araştırma modalını kapat"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center text-white/60 hover:text-white rounded-lg hover:bg-white/5 active:scale-95 transition-colors cursor-pointer text-base">
                  ✕
                </button>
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
                        <h4 className="font-mono text-[10px] text-[#849495] uppercase tracking-wider mb-2">Gereksinimler</h4>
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
                                  <img src={resourceImage(r.resource)} alt="" loading="lazy" decoding="async" className="w-4 h-4 rounded object-cover" />
                                ) : <Box className="w-3 h-3 text-[#849495]" />}
                                <span className="font-mono text-[10px] text-[#849495] truncate max-w-[40px]" title={tcrop(r.resource)}>{tcrop(r.resource)}</span>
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
                          <h4 className="font-mono text-[10px] text-[#849495] uppercase tracking-wider mb-2">Etki</h4>
                          <div className="flex items-start gap-2">
                            <Zap className="w-3.5 h-3.5 text-yellow-400 shrink-0 mt-0.5" />
                            <p className="font-mono text-[10px] text-[#b9cacb] leading-tight">
                              {statDescription(selectedTech.unlocks.stat, selectedTech.unlocks.value)}
                            </p>
                          </div>
                        </div>
                        <div className="bg-[#0e0e0f]/60 rounded-xl p-3 border border-white/5">
                          <h4 className="font-mono text-[10px] text-[#849495] uppercase tracking-wider mb-2">Süre</h4>
                          <div className="flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                            <span className="font-mono text-[12px] font-bold text-yellow-400">{calculateBaseTimeSeconds(selectedTech.id)}s</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => setSelectedTech(null)}
                        aria-label="İptal"
                        className="flex-1 min-h-[44px] py-2.5 border border-white/10 text-[#849495] hover:text-white hover:border-white/20 font-mono text-[10px] uppercase rounded-xl cursor-pointer active:scale-95 transition-all">
                        İptal
                      </button>
                      {isResearched ? (
                        <div className="flex-[2] min-h-[44px] py-2.5 bg-emerald-600/20 border border-emerald-500/30 rounded-xl text-[10px] font-mono font-bold text-emerald-400 flex items-center justify-center gap-2">
                          <CheckCircle2 className="w-4 h-4" /> TAMAMLANDI
                        </div>
                      ) : isResearching ? (
                        <div className="flex-[2] min-h-[44px] py-2.5 bg-yellow-600/20 border border-yellow-500/30 rounded-xl text-[10px] font-mono font-bold text-yellow-400 flex items-center justify-center gap-2">
                          <Clock className="w-4 h-4" /> {timers[selectedTech.id]}s
                        </div>
                      ) : (
                        <button
                          onClick={() => startResearch(selectedTech)}
                          disabled={!canAfford}
                          aria-label={canAfford ? `${selectedTech.name} araştırmasını başlat` : 'Kaynak yetersiz'}
                          className={`flex-[2] min-h-[44px] py-2.5 rounded-xl font-mono text-[10px] font-bold uppercase transition-all ${
                            canAfford
                              ? 'bg-[#00f3ff] text-neutral-950 shadow-[0_0_15px_rgba(0,243,255,0.3)] hover:shadow-[0_0_20px_rgba(0,243,255,0.5)] active:scale-95 cursor-pointer'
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

export default ResearchSystem;
