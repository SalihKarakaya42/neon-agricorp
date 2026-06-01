import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from './i18n';
import { CheckCircle2, Clock, Box, Coins, Zap, Search } from 'lucide-react';

interface ResearchTechData { id: string; level: number; isResearched: boolean; }
interface InputResource { resource: string; amount: number; }
interface ResearchTechDefinition { id: string; name: string; category: 'Agriculture' | 'Water' | 'Energy' | 'District'; baseCost: number; unlocks: { stat: string; value: number }; image: string; inputResources: InputResource[]; prerequisites?: string[]; }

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

const initialResearchDefinitions: ResearchTechDefinition[] = [
  { id: 'agri-1', name: 'Hidroponik Verimlilik I', category: 'Agriculture', baseCost: 500, unlocks: { stat: 'farmCropGrowthSpeed', value: 0.1 }, image: '/images/research/hydroponic.svg', inputResources: [{ resource: 'Raw Lettuce', amount: 3 }] },
  { id: 'water-1', name: 'Derin Kuyu Pompası I', category: 'Water', baseCost: 800, unlocks: { stat: 'pumpPower', value: 2 }, image: '/images/research/well-pump.svg', inputResources: [{ resource: 'Raw Starch', amount: 3 }] },
  { id: 'energy-1', name: 'Temel Reaktör Çekirdeği I', category: 'Energy', baseCost: 1000, unlocks: { stat: 'baseEnergyProduction', value: 5 }, image: '/images/research/reactor-core.svg', inputResources: [{ resource: 'Raw Flour Base', amount: 2 }] },
  { id: 'water-2', name: 'Hidroponik Su Yönetimi I', category: 'Water', baseCost: 1500, unlocks: { stat: 'waterEfficiency', value: 0.1 }, image: '/images/research/water-mgmt.svg', inputResources: [{ resource: 'Raw Paste', amount: 5 }] },
  { id: 'energy-2', name: 'Kapasitör Bankası V1', category: 'Energy', baseCost: 2000, unlocks: { stat: 'maxEnergyCapacity', value: 500 }, image: '/images/research/capacitor.svg', inputResources: [{ resource: 'Glow Berry Batch', amount: 3 }] },
  { id: 'district-1', name: 'Jeotermal Bağlantı', category: 'Energy', baseCost: 3500, unlocks: { stat: 'baseEnergyProduction', value: 10 }, image: '/images/research/geothermal.svg', inputResources: [{ resource: 'Flour Pack', amount: 3 }, { resource: 'Potato Starch', amount: 2 }] },
  { id: 'agri-2', name: 'Laboratuvar Sistemleri', category: 'Agriculture', baseCost: 4000, unlocks: { stat: 'tier3CropUnlock', value: 1 }, image: '/images/research/laboratory.svg', inputResources: [{ resource: 'Flour Pack', amount: 5 }, { resource: 'Nutrient Dough', amount: 3 }] },
  { id: 'agri-3', name: 'Genişletilmiş Sektörler I', category: 'Agriculture', baseCost: 6000, unlocks: { stat: 'podCapacity', value: 4 }, image: '/images/research/expansion.svg', inputResources: [{ resource: 'Cyber Pizza', amount: 2 }, { resource: 'Refined Gel', amount: 3 }] },
  { id: 'agri-4', name: 'Genetik Mühendisliği', category: 'Agriculture', baseCost: 20000, unlocks: { stat: 'tier4CropUnlock', value: 1 }, image: '/images/research/genetic.svg', inputResources: [{ resource: 'Quantum Core', amount: 3 }, { resource: 'Crystalized Nutrient', amount: 2 }] },
  { id: 'district-2', name: 'Kazı Protokolü I', category: 'District', baseCost: 5000, unlocks: { stat: 'unlockedT3Factories', value: 1 }, image: '/images/research/excavation.svg', inputResources: [{ resource: 'Cyber Pizza', amount: 5 }, { resource: 'Nutrient Dough', amount: 5 }] },
  { id: 'prestige-1', name: 'Medeniyet Taslağı', category: 'District', baseCost: 15000, unlocks: { stat: 'unlockedPrestige', value: 1 }, image: '/images/research/blueprint.svg', inputResources: [{ resource: 'Quantum Core', amount: 3 }, { resource: 'Refined Gel', amount: 5 }] },
  { id: 'grid-expansion-humid-cave-1', name: 'Grid Genişletme I', category: 'Agriculture', baseCost: 2000, unlocks: { stat: 'gridCapacity-humid-cave', value: 5 }, image: '/images/research/expansion.svg', inputResources: [{ resource: 'Raw Lettuce', amount: 10 }], prerequisites: [] },
  { id: 'grid-expansion-humid-cave-2', name: 'Grid Genişletme II', category: 'Agriculture', baseCost: 3000, unlocks: { stat: 'gridCapacity-humid-cave', value: 6 }, image: '/images/research/expansion.svg', inputResources: [{ resource: 'Raw Lettuce', amount: 10 }], prerequisites: ['grid-expansion-humid-cave-1'] },
  { id: 'grid-expansion-humid-cave-3', name: 'Grid Genişletme III', category: 'Agriculture', baseCost: 4000, unlocks: { stat: 'gridCapacity-humid-cave', value: 7 }, image: '/images/research/expansion.svg', inputResources: [{ resource: 'Raw Lettuce', amount: 10 }], prerequisites: ['grid-expansion-humid-cave-2'] },
  { id: 'grid-expansion-humid-cave-4', name: 'Grid Genişletme IV', category: 'Agriculture', baseCost: 5000, unlocks: { stat: 'gridCapacity-humid-cave', value: 8 }, image: '/images/research/expansion.svg', inputResources: [{ resource: 'Raw Lettuce', amount: 10 }], prerequisites: ['grid-expansion-humid-cave-3'] },
  { id: 'grid-expansion-humid-cave-5', name: 'Grid Genişletme V', category: 'Agriculture', baseCost: 8000, unlocks: { stat: 'gridCapacity-humid-cave', value: 10 }, image: '/images/research/expansion.svg', inputResources: [{ resource: 'Raw Lettuce', amount: 10 }], prerequisites: ['grid-expansion-humid-cave-4'] },
  { id: 'grid-expansion-reactor-zone-1', name: 'Grid Genişletme I', category: 'Agriculture', baseCost: 2000, unlocks: { stat: 'gridCapacity-reactor-zone', value: 5 }, image: '/images/research/expansion.svg', inputResources: [{ resource: 'Raw Starch', amount: 10 }], prerequisites: ['grid-expansion-humid-cave-5'] },
  { id: 'grid-expansion-reactor-zone-2', name: 'Grid Genişletme II', category: 'Agriculture', baseCost: 3000, unlocks: { stat: 'gridCapacity-reactor-zone', value: 6 }, image: '/images/research/expansion.svg', inputResources: [{ resource: 'Raw Starch', amount: 10 }], prerequisites: ['grid-expansion-reactor-zone-1'] },
  { id: 'grid-expansion-reactor-zone-3', name: 'Grid Genişletme III', category: 'Agriculture', baseCost: 4000, unlocks: { stat: 'gridCapacity-reactor-zone', value: 7 }, image: '/images/research/expansion.svg', inputResources: [{ resource: 'Raw Starch', amount: 10 }], prerequisites: ['grid-expansion-reactor-zone-2'] },
  { id: 'grid-expansion-reactor-zone-4', name: 'Grid Genişletme IV', category: 'Agriculture', baseCost: 5000, unlocks: { stat: 'gridCapacity-reactor-zone', value: 8 }, image: '/images/research/expansion.svg', inputResources: [{ resource: 'Raw Starch', amount: 10 }], prerequisites: ['grid-expansion-reactor-zone-3'] },
  { id: 'grid-expansion-reactor-zone-5', name: 'Grid Genişletme V', category: 'Agriculture', baseCost: 8000, unlocks: { stat: 'gridCapacity-reactor-zone', value: 10 }, image: '/images/research/expansion.svg', inputResources: [{ resource: 'Raw Starch', amount: 10 }], prerequisites: ['grid-expansion-reactor-zone-4'] },
  { id: 'grid-expansion-abandoned-lab-1', name: 'Grid Genişletme I', category: 'Agriculture', baseCost: 2000, unlocks: { stat: 'gridCapacity-abandoned-lab', value: 5 }, image: '/images/research/expansion.svg', inputResources: [{ resource: 'Raw Flour Base', amount: 10 }], prerequisites: ['grid-expansion-reactor-zone-5'] },
  { id: 'grid-expansion-abandoned-lab-2', name: 'Grid Genişletme II', category: 'Agriculture', baseCost: 3000, unlocks: { stat: 'gridCapacity-abandoned-lab', value: 6 }, image: '/images/research/expansion.svg', inputResources: [{ resource: 'Raw Flour Base', amount: 10 }], prerequisites: ['grid-expansion-abandoned-lab-1'] },
  { id: 'grid-expansion-abandoned-lab-3', name: 'Grid Genişletme III', category: 'Agriculture', baseCost: 4000, unlocks: { stat: 'gridCapacity-abandoned-lab', value: 7 }, image: '/images/research/expansion.svg', inputResources: [{ resource: 'Raw Flour Base', amount: 10 }], prerequisites: ['grid-expansion-abandoned-lab-2'] },
  { id: 'grid-expansion-abandoned-lab-4', name: 'Grid Genişletme IV', category: 'Agriculture', baseCost: 5000, unlocks: { stat: 'gridCapacity-abandoned-lab', value: 8 }, image: '/images/research/expansion.svg', inputResources: [{ resource: 'Raw Flour Base', amount: 10 }], prerequisites: ['grid-expansion-abandoned-lab-3'] },
  { id: 'grid-expansion-abandoned-lab-5', name: 'Grid Genişletme V', category: 'Agriculture', baseCost: 8000, unlocks: { stat: 'gridCapacity-abandoned-lab', value: 10 }, image: '/images/research/expansion.svg', inputResources: [{ resource: 'Raw Flour Base', amount: 10 }], prerequisites: ['grid-expansion-abandoned-lab-4'] },
  { id: 'grid-expansion-toxic-layer-1', name: 'Grid Genişletme I', category: 'Agriculture', baseCost: 2000, unlocks: { stat: 'gridCapacity-toxic-layer', value: 5 }, image: '/images/research/expansion.svg', inputResources: [{ resource: 'Raw Paste', amount: 10 }], prerequisites: ['grid-expansion-abandoned-lab-5'] },
  { id: 'grid-expansion-toxic-layer-2', name: 'Grid Genişletme II', category: 'Agriculture', baseCost: 3000, unlocks: { stat: 'gridCapacity-toxic-layer', value: 6 }, image: '/images/research/expansion.svg', inputResources: [{ resource: 'Raw Paste', amount: 10 }], prerequisites: ['grid-expansion-toxic-layer-1'] },
  { id: 'grid-expansion-toxic-layer-3', name: 'Grid Genişletme III', category: 'Agriculture', baseCost: 4000, unlocks: { stat: 'gridCapacity-toxic-layer', value: 7 }, image: '/images/research/expansion.svg', inputResources: [{ resource: 'Raw Paste', amount: 10 }], prerequisites: ['grid-expansion-toxic-layer-2'] },
  { id: 'grid-expansion-toxic-layer-4', name: 'Grid Genişletme IV', category: 'Agriculture', baseCost: 5000, unlocks: { stat: 'gridCapacity-toxic-layer', value: 8 }, image: '/images/research/expansion.svg', inputResources: [{ resource: 'Raw Paste', amount: 10 }], prerequisites: ['grid-expansion-toxic-layer-3'] },
  { id: 'grid-expansion-toxic-layer-5', name: 'Grid Genişletme V', category: 'Agriculture', baseCost: 8000, unlocks: { stat: 'gridCapacity-toxic-layer', value: 10 }, image: '/images/research/expansion.svg', inputResources: [{ resource: 'Raw Paste', amount: 10 }], prerequisites: ['grid-expansion-toxic-layer-4'] },
  { id: 'grid-expansion-megacorp-ruins-1', name: 'Grid Genişletme I', category: 'Agriculture', baseCost: 2000, unlocks: { stat: 'gridCapacity-megacorp-ruins', value: 5 }, image: '/images/research/expansion.svg', inputResources: [{ resource: 'Glow Berry Batch', amount: 10 }], prerequisites: ['grid-expansion-toxic-layer-5'] },
  { id: 'grid-expansion-megacorp-ruins-2', name: 'Grid Genişletme II', category: 'Agriculture', baseCost: 3000, unlocks: { stat: 'gridCapacity-megacorp-ruins', value: 6 }, image: '/images/research/expansion.svg', inputResources: [{ resource: 'Glow Berry Batch', amount: 10 }], prerequisites: ['grid-expansion-megacorp-ruins-1'] },
  { id: 'grid-expansion-megacorp-ruins-3', name: 'Grid Genişletme III', category: 'Agriculture', baseCost: 4000, unlocks: { stat: 'gridCapacity-megacorp-ruins', value: 7 }, image: '/images/research/expansion.svg', inputResources: [{ resource: 'Glow Berry Batch', amount: 10 }], prerequisites: ['grid-expansion-megacorp-ruins-2'] },
  { id: 'grid-expansion-megacorp-ruins-4', name: 'Grid Genişletme IV', category: 'Agriculture', baseCost: 5000, unlocks: { stat: 'gridCapacity-megacorp-ruins', value: 8 }, image: '/images/research/expansion.svg', inputResources: [{ resource: 'Glow Berry Batch', amount: 10 }], prerequisites: ['grid-expansion-megacorp-ruins-3'] },
  { id: 'grid-expansion-megacorp-ruins-5', name: 'Grid Genişletme V', category: 'Agriculture', baseCost: 8000, unlocks: { stat: 'gridCapacity-megacorp-ruins', value: 10 }, image: '/images/research/expansion.svg', inputResources: [{ resource: 'Glow Berry Batch', amount: 10 }], prerequisites: ['grid-expansion-megacorp-ruins-4'] },
];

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

const categoryIcon = (cat: string) => {
  switch (cat) {
    case 'Agriculture': return '#00f3ff';
    case 'Water': return '#3b82f6';
    case 'Energy': return '#facc15';
    case 'District': return '#a78bfa';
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

  const calculateCost = (techId: string, level: number) => { const d = initialResearchDefinitions.find(x => x.id === techId); return d ? Math.round(d.baseCost * Math.pow(level, 1.45)) : Infinity; };
  const calculateBaseTimeSeconds = (techId: string) => { const d = initialResearchDefinitions.find(x => x.id === techId); return d ? Math.round(d.baseCost / 250) : 999; };

  useEffect(() => {
    const interval = setInterval(() => {
      let updated = false;
      const newTimers = { ...timers };
      const newTechs = [...techs];
      const boosts: { statName: string; boostValue: number }[] = [];

      Object.entries(timers).forEach(([id, time]) => {
        if (time > 0) {
          const nr = Math.max(0, time - 1);
          newTimers[id] = nr;
          updated = true;

          if (nr === 0) {
            const def = initialResearchDefinitions.find(d => d.id === id);
            if (def) boosts.push({ statName: def.unlocks.stat, boostValue: def.unlocks.value });
            const idx = newTechs.findIndex(t => t.id === id);
            if (idx !== -1) {
              newTechs[idx] = { ...newTechs[idx], isResearched: true, level: newTechs[idx].level + 1 };
            } else {
              newTechs.push({ id, level: 1, isResearched: true });
            }
          }
        }
      });

      if (updated) {
        boosts.forEach(b => {
          onStatBoost(b.statName, b.boostValue);
          // Grid genişletme araştırması tamamlandı
          if (b.statName.startsWith('gridCapacity-')) {
            const regionId = b.statName.replace('gridCapacity-', '');
            onRegionGridCapacityChange?.(regionId, b.boostValue);
          }
        });
        onResearchStateUpdate({ techs: newTechs, timers: newTimers });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [techs, timers]);

  const activeResearchCount = useMemo(() => Object.values(timers).filter(t => t > 0).length, [timers]);
  const completedResearchCount = useMemo(() => techs.filter(t => t.isResearched).length, [techs]);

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
          <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-[#00f3ff]/10 to-[#0088ff]/10 rounded-lg border border-[#00f3ff]/20 backdrop-blur-sm">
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
                  <div className="w-full h-2 bg-[#0e0e0f]/60 rounded-full overflow-hidden border border-[#00f3ff]/20">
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
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-[#00f3ff]/10 to-[#0088ff]/10 rounded-lg border border-[#00f3ff]/20 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <div className="w-1 h-6 bg-gradient-to-b from-[#00f3ff] to-[#0088ff] rounded-full" />
            <h3 className="font-mono text-[12px] text-[#00f3ff] uppercase tracking-wider font-bold">Teknoloji Ağacı</h3>
            <span className="font-mono text-[10px] text-[#849495] bg-[#0e0e0f]/60 px-2 py-1 rounded border border-white/5">
              {completedResearchCount} / {initialResearchDefinitions.length}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {initialResearchDefinitions.map(techDef => {
            const techData = techs.find(t => t.id === techDef.id) || { id: techDef.id, level: 1, isResearched: false };
            const cost = calculateCost(techDef.id, techData.level);
            const isResearching = (timers[techDef.id] || 0) > 0;
            const isResearched = techData.isResearched;
            const canAffordAll = currentCredits >= cost && canAffordResources(techDef.inputResources);

            return (
              <button key={techDef.id}
                onClick={() => !isResearching && setSelectedTech(techDef)}
                className={`relative overflow-hidden rounded-xl transition-all cursor-pointer active:scale-[0.98] border text-left ${
                  isResearched
                    ? 'border-emerald-500/40 bg-emerald-950/5'
                    : isResearching
                      ? 'border-yellow-500/40 opacity-80'
                      : canAffordAll
                        ? 'border-[#00f3ff]/30 hover:border-[#00f3ff]/60 hover:shadow-[0_0_16px_rgba(0,243,255,0.2)]'
                        : 'border-white/10 opacity-60'
                } bg-gradient-to-br from-[#0e0e0f] to-[#0a0a0b] p-3`}>

                {canAffordAll && !isResearched && !isResearching && (
                  <div className="absolute inset-0 bg-gradient-to-br from-[#00f3ff]/5 via-transparent to-[#0088ff]/5 pointer-events-none" />
                )}

                <div className="mb-3 pr-12 overflow-hidden w-full relative">
                  <div className="whitespace-nowrap inline-block animate-[marquee_10s_linear_infinite] hover:pause">
                    <h4 className="font-mono text-[11px] text-[#00f3ff] font-bold uppercase tracking-wider inline-block mr-4">
                      {tnames(techDef.name)}
                    </h4>
                    <h4 className="font-mono text-[11px] text-[#00f3ff] font-bold uppercase tracking-wider inline-block">
                      {tnames(techDef.name)}
                    </h4>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-16 h-16 rounded-lg flex-shrink-0 relative overflow-hidden border border-white/10 bg-[#0e0e0f]/60">
                    <img src={techDef.image} alt="" className="w-full h-full object-cover" />
                    {isResearched && (
                      <div className="absolute inset-0 bg-emerald-500/20 flex items-center justify-center">
                        <CheckCircle2 className="w-6 h-6 text-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.5)]" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col gap-2 relative">
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: categoryIcon(techDef.category) }} />
                      <span className="font-mono text-[8px] text-[#b9cacb] uppercase tracking-tighter">{tcat(techDef.category)}</span>
                    </div>

                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1 bg-[#0e0e0f]/80 px-1.5 py-0.5 rounded border border-white/10 w-fit">
                        <Coins className="w-3 h-3 text-[#00f3ff]" />
                        <span className={`font-mono text-[7px] font-bold ${currentCredits >= cost ? 'text-white' : 'text-red-400'}`}>{cost}</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {techDef.inputResources.map((r, idx) => (
                          <div key={idx} className="flex items-center gap-1 bg-[#0e0e0f]/80 px-1.5 py-0.5 rounded border border-white/10">
                            <span className={`font-mono text-[7px] font-bold ${(currentInventory[r.resource] || 0) >= r.amount ? 'text-white' : 'text-red-400'}`}>{r.amount}</span>
                            {resourceImage(r.resource) ? (
                              <img src={resourceImage(r.resource)} alt="" className="w-3 h-3 rounded object-cover" />
                            ) : <Box className="w-3 h-3 text-[#849495]" />}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Time badge at bottom right of content area */}
                    <div className="absolute bottom-0 right-0 flex items-center gap-1 bg-[#0e0e0f]/80 px-1.5 py-0.5 rounded border border-white/5 backdrop-blur-sm">
                      <Clock className="w-2.5 h-2.5 text-yellow-400" />
                      <span className="font-mono text-[7px] text-yellow-400 font-bold">{calculateBaseTimeSeconds(techDef.id)}s</span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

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

                    <div className="flex gap-2 pt-2">
                      <button onClick={() => setSelectedTech(null)}
                        className="flex-1 py-2.5 border border-white/10 text-[#849495] font-mono text-[10px] uppercase rounded-xl cursor-pointer active:scale-95 transition-all">
                        İptal
                      </button>
                      {isResearched ? (
                        <div className="flex-[2] py-2.5 bg-emerald-600/20 border border-emerald-500/30 rounded-xl text-[10px] font-mono font-bold text-emerald-400 flex items-center justify-center gap-2">
                          <CheckCircle2 className="w-4 h-4" /> TAMAMLANDI
                        </div>
                      ) : isResearching ? (
                        <div className="flex-[2] py-2.5 bg-yellow-600/20 border border-yellow-500/30 rounded-xl text-[10px] font-mono font-bold text-yellow-400 flex items-center justify-center gap-2">
                          <Clock className="w-4 h-4" /> {timers[selectedTech.id]}s
                        </div>
                      ) : (
                        <button onClick={() => startResearch(selectedTech)}
                          disabled={!canAfford}
                          className={`flex-[2] py-2.5 rounded-xl font-mono text-[10px] font-bold uppercase transition-all cursor-pointer ${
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

export default ResearchSystem;
