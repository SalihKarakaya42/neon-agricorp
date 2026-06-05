import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sprout, Droplet, Zap, Clock, Box, Lock, ChevronRight } from 'lucide-react';
import { useLanguage } from './i18n';
import { FERTILIZER_SPEED_BOOST, RADIATION_GROWTH_MOD } from './constants/balance';
import { ALL_DISTRICTS, GRID_NAMES, REGION_NAMES } from './constants/districtsData';
import { getAvailableCrops, CropDefinition } from './constants/cropsData';
import { REGION_UNLOCK_COST } from './constants/gameConfig';
import { GlassPanel } from './components/ui/GlassPanel';
import { HologramCard } from './components/ui/HologramCard';
import { useFarmStore } from './store/farmStore';
import { FarmCropSnapshot } from './saveService';

interface Crop {
  id: string;
  uniqueId: string;
  regionId: string;
  gridIndex: number;
  name: string;
  waterRequired: number;
  energyRequired: number;
  baseGrowthTime: number;
  timePlanted: number;
  isHarvestable: boolean;
  fertilized?: boolean;
}

interface FarmSystemProps {
  currentWater: number;
  currentEnergy: number;
  onWaterChange: (newWater: number) => void;
  onEnergyChange: (newEnergy: number) => void;
  onEnergyConsumptionReport: (energyDraw: number) => void;
  cropGrowthModifier: number;
  onWaterConsumptionReport: (waterDraw: number) => void;
  isEnergyCritical: boolean;
  onBatchHarvest: (outputResources: string[]) => void;
  radiationLevel: number;
  fertilizer: number;
  onFertilizerChange: (newAmount: number) => void;
  gridCapacity: number;
  tier4Unlocked: number;
  waterPerSec: number;
  energyPerSec: number;
  maxWater: number;
  maxEnergy: number;
  unlockedRegions: string[];
  regionGridCapacity: Record<string, number>;
  onLockedRegionClick?: (regionId: string) => void;
}

function getLevelInfo(current: number, max: number, t: (key: string) => string): { label: string; multiplier: number; color: string; icon: string } {
  const pct = max > 0 ? current / max : 0;
  if (pct >= 0.75) return { label: t('farm.statGood'), multiplier: 1, color: 'text-emerald-400', icon: '🟢' };
  if (pct >= 0.50) return { label: t('farm.statMedium'), multiplier: 1.25, color: 'text-yellow-400', icon: '🟡' };
  if (pct >= 0.25) return { label: t('farm.statBad'), multiplier: 1.5, color: 'text-orange-400', icon: '🟠' };
  return { label: t('farm.statCritical'), multiplier: 2, color: 'text-red-400', icon: '🔴' };
}


const FarmSystem: React.FC<FarmSystemProps> = ({
    currentWater, currentEnergy, onWaterChange, onEnergyChange,
    onEnergyConsumptionReport, cropGrowthModifier, onWaterConsumptionReport,
    onBatchHarvest, radiationLevel, fertilizer, onFertilizerChange,
    gridCapacity, tier4Unlocked, waterPerSec: _waterPerSec, energyPerSec: _energyPerSec, maxWater: _maxWater, maxEnergy, unlockedRegions,
    regionGridCapacity, onLockedRegionClick
}) => {
  const { t } = useLanguage();
  const energyLevel = getLevelInfo(currentEnergy, maxEnergy, t);
  const crops = useFarmStore(state => state.crops) ?? [];
  const [, setTick] = useState(0);

  useEffect(() => {
    setTick(t => t + 1);
  }, [crops]);
  const setCrops = useFarmStore(state => state.setCrops);
  const addCrops = useFarmStore(state => state.addCrops);
  const removeCrops = useFarmStore(state => state.removeCrops);
  const availableCrops = useMemo(() => getAvailableCrops(tier4Unlocked), [tier4Unlocked]);
  const [plantModal, setPlantModal] = useState<{ regionId: string; gridIndex: number } | null>(null);
  const [hoveredCrop, setHoveredCrop] = useState<CropDefinition | null>(null);

  // Set initial hovered crop
  useEffect(() => {
    if (!hoveredCrop && availableCrops.length > 0) {
      setHoveredCrop(availableCrops[0]);
    }
  }, [availableCrops, hoveredCrop]);
  const [plantQty, setPlantQty] = useState(1);
  const [useFertilizer, setUseFertilizer] = useState(false);

  const tcrop = (key: string) => t(`crops.${key}`) || key;

  const findCropInfo = (cropName: string) => availableCrops.find(c => c.name === cropName);

  const constantEnergyDraw = useMemo(() => {
    if (!Array.isArray(crops)) return 0;
    return crops.reduce((total, crop) => {
      const info = availableCrops.find(c => c.name === crop.name);
      return total + (info ? info.baseEnergyDraw : 0);
    }, 0);
  }, [crops, availableCrops]);

  const continuousWaterUsage = useMemo(() => {
    if (!Array.isArray(crops)) return 0;
    return crops.reduce((total, crop) => {
      const info = availableCrops.find(c => c.name === crop.name);
      return total + (info ? info.waterPerSecond : 0);
    }, 0);
  }, [crops, availableCrops]);

  useEffect(() => {
    onEnergyConsumptionReport(constantEnergyDraw);
    onWaterConsumptionReport(continuousWaterUsage);
  }, [constantEnergyDraw, continuousWaterUsage, onEnergyConsumptionReport, onWaterConsumptionReport]);

  const [isProcessing, setIsProcessing] = useState(false);

  const plantCrop = (cropIndex: number) => {
    if (isProcessing) return;
    setIsProcessing(true);
    setTimeout(() => setIsProcessing(false), 1000);

    const cropToPlant = availableCrops[cropIndex];
    if (!plantModal) return;
    const regionId = plantModal.regionId;
    const gridIndex = plantModal.gridIndex;

    // Her zaman en güncel state'i store'dan al
    const currentStoreCrops = Array.isArray(useFarmStore.getState().crops) ? useFarmStore.getState().crops : [];

    // Grid'deki ürünleri bul:
    const gridCrops = currentStoreCrops.filter(c => c.regionId === regionId && c.gridIndex === gridIndex);

    console.log("DEBUG: plantCrop triggered.", { cropToPlant: cropToPlant.name, plantQty, currentWater, currentEnergy });

    const gridCount = gridCrops.length;
    const existingTypeInGrid = gridCrops.length > 0 && gridCrops.every(c => c.name === gridCrops[0].name) ? gridCrops[0].name : null;

    if (existingTypeInGrid && cropToPlant.name !== existingTypeInGrid) {
      console.error("DEBUG: Blocked - different crop in grid.");
      return;
    }
    const regionCapacity = regionGridCapacity[regionId] || gridCapacity;
    const canPlant = Math.min(plantQty, regionCapacity - gridCount);

    if (canPlant <= 0) {
      console.error("DEBUG: Blocked - capacity full.", { regionCapacity, gridCount });
      return;
    }

    const fertilizerToUse = useFertilizer ? Math.min(canPlant, fertilizer) : 0;
    const totalWater = cropToPlant.waterRequired * canPlant;
    const totalEnergy = cropToPlant.energyRequired * canPlant;

    if (currentWater < totalWater || currentEnergy < totalEnergy) {
      console.error("DEBUG: Blocked - low resources.", { totalWater, totalEnergy });
      return;
    }

    console.log("DEBUG: Resource check passed. Proceeding with plant.");

    onWaterChange(currentWater - totalWater);
    onEnergyChange(currentEnergy - totalEnergy);
    if (fertilizerToUse > 0) onFertilizerChange(fertilizer - fertilizerToUse);

    const newCrops: Crop[] = Array.from({ length: canPlant }, (_, i) => ({
      id: cropToPlant.id,
      uniqueId: `${cropToPlant.name}-${Date.now()}-${Math.random()}`,
      regionId,
      gridIndex,
      name: cropToPlant.name,
      waterRequired: cropToPlant.waterRequired,
      energyRequired: cropToPlant.energyRequired,
      baseGrowthTime: cropToPlant.baseGrowthTime,
      timePlanted: Date.now(),
      isHarvestable: false,
      fertilized: i < fertilizerToUse,
    }));
    // setCrops yerine doğrudan state'i zorla güncelle
    const currentState = useFarmStore.getState().crops;
    const previousCrops = Array.isArray(currentState) ? currentState : [];
    useFarmStore.setState({ crops: [...previousCrops, ...newCrops] });

    console.log("DEBUG: Store updated manually. New crops count:", [...previousCrops, ...newCrops].length);
    setPlantModal(null);
    setPlantQty(1);
    setUseFertilizer(false);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setCrops(prev =>
        prev.map(crop => {
          if (crop.isHarvestable) return crop;
          const info = availableCrops.find(c => c.name === crop.name);
          const baseTime = info ? crop.baseGrowthTime : 30;
          // Gübre tier 1 (default) = %10 hızlanma → 1.10 çarpan
          const fertilizeMod = crop.fertilized ? (1 + FERTILIZER_SPEED_BOOST[1]) : 1.0;
          const totalMod = cropGrowthModifier * (1 / energyLevel.multiplier) * RADIATION_GROWTH_MOD(radiationLevel) * fertilizeMod;
          if ((now - crop.timePlanted) >= (baseTime * 1000 / totalMod) - 500) {
            console.log("DEBUG: Crop matured!", { name: crop.name, elapsed: now - crop.timePlanted, target: baseTime * 1000 / totalMod });
            return { ...crop, isHarvestable: true };
          }
          return crop;
        })
      );
    }, 1000);
    return () => clearInterval(interval);
  }, [cropGrowthModifier, energyLevel.multiplier, radiationLevel]);

  const getGrowthPercent = (crop: Crop) => {
    const info = availableCrops.find(c => c.name === crop.name);
    const baseTime = info ? crop.baseGrowthTime : 30;
    // Gübre tier 1 (default) = %10 hızlanma → 1.10 çarpan
    const fertilizeMod = crop.fertilized ? (1 + FERTILIZER_SPEED_BOOST[1]) : 1.0;
    const totalMod = cropGrowthModifier * (1 / energyLevel.multiplier) * RADIATION_GROWTH_MOD(radiationLevel) * fertilizeMod;
    return Math.min(100, Math.round(((Date.now() - crop.timePlanted) / 1000 / (baseTime / totalMod)) * 100));
  };

  const activeRegion = unlockedRegions[unlockedRegions.length - 1];

  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-col gap-4">
        {REGION_NAMES.map(region => {
          const isActive = region.id === activeRegion;
          const isLocked = !unlockedRegions.includes(region.id);
          const district = ALL_DISTRICTS.find(d => d.id === region.id);

          // Her bölge için 2×2 = 4 grid oluştur
          const gridsForRegion = Array.from({ length: 4 }, (_, i) => ({
            id: `${region.id}-grid-${i}`,
            regionId: region.id,
            gridIndex: i,
          }));

          const getBonusIcon = (stat: string) => {
            const icons: Record<string, string> = {
              waterEfficiency: '💧',
              baseEnergyProduction: '⚡',
              researchSpeed: '🔬',
              rareDropChance: '🎲',
              blackMarketAccess: '🖤',
            };
            return icons[stat] || '⭐';
          };

          const getBonusDisplay = () => {
            if (!district) return null;
            const icon = getBonusIcon(district.bonusStat);
            const value = typeof district.bonusValue === 'number'
              ? (district.bonusValue > 1 ? `+${district.bonusValue}` : `+${Math.round(district.bonusValue * 100)}%`)
              : district.bonusValue;
            return `${icon} ${value}`;
          };

          return (
            <div key={region.id} className="flex flex-col gap-4">
              {/* Bölge Başlığı + Bonus */}
              <GlassPanel className={`flex items-center gap-3 px-2 py-1 ${
                isLocked
                  ? 'opacity-70'
                  : 'border-[#00f3ff]/5'
              }`}>
                <div className={`w-1 h-4 rounded-full ${isLocked ? 'bg-gradient-to-b from-white/20 to-white/10' : 'bg-gradient-to-b from-[#00f3ff] to-[#0088ff]'}`} />
                <span className={`font-mono text-[11px] font-bold uppercase tracking-wider flex-1 ${isLocked ? 'text-[#849495]' : 'text-[#00f3ff]'}`}>{region.label}</span>
                {district && !isLocked && (
                  <span className="font-mono text-[11px] text-[#00f3ff]/80 bg-[#0e0e0f]/40 px-2 py-1 rounded border border-[#00f3ff]/20">
                    {getBonusDisplay()}
                  </span>
                )}
                {isLocked && (
                  <button
                    onClick={() => onLockedRegionClick?.(region.id)}
                    aria-label={`${region.label} kilidini aç, maliyet ${REGION_UNLOCK_COST[region.id]?.toLocaleString() ?? ''}₿`}
                    className="min-h-[44px] flex items-center gap-1.5 font-mono text-[10px] text-[#849495] bg-[#0e0e0f]/40 px-3 py-2 rounded border border-white/5 hover:border-white/20 hover:text-white active:scale-95 transition-all cursor-pointer">
                    <Lock className="w-3 h-3" />
                    {REGION_UNLOCK_COST[region.id]?.toLocaleString() ?? ''}₿
                    <ChevronRight className="w-3 h-3 ml-0.5 opacity-60" />
                  </button>
                )}
              </GlassPanel>

              {/* 2×2 Grid Layout - sadece aktif bölge */}
              {isActive && (
              <div className="grid grid-cols-2 gap-3">
                {gridsForRegion.map(grid => {
                  const gridCrops = Array.isArray(crops) ? crops.filter(c => c.regionId === region.id && c.gridIndex === grid.gridIndex) : [];
                  const used = gridCrops.length;
                  const singleType = gridCrops.length > 0
                    ? (gridCrops.every(c => c.name === gridCrops[0].name) ? gridCrops[0].name : null)
                    : null;
                  const cropInfo = singleType ? findCropInfo(singleType) : null;

                  const growing = gridCrops.filter(c => !c.isHarvestable);
                  const readyCrops = gridCrops.filter(c => c.isHarvestable);
                  const readyCount = readyCrops.length;
                  const avgPct = growing.length > 0
                    ? Math.round(growing.reduce((s, c) => s + getGrowthPercent(c), 0) / growing.length)
                    : (gridCrops.length > 0 ? 100 : 0);
                  const minRemaining = growing.length > 0
                    ? Math.min(...growing.map(c => {
                        const info = findCropInfo(c.name);
                        const base = info ? c.baseGrowthTime : 30;
                        const fertilizeMod = c.fertilized ? 1.01 : 1.0;
                        const mod = cropGrowthModifier * (1 / energyLevel.multiplier) * (radiationLevel > 70 ? 0.5 : radiationLevel > 40 ? 0.8 : 1.2) * fertilizeMod;
                        return Math.max(0, Math.ceil(base / mod - (Date.now() - c.timePlanted) / 1000));
                      }))
                    : 0;

                  return (
                    <div key={grid.id} onClick={() => {
                          const initialCrop = singleType
                            ? availableCrops.find(c => c.name === singleType) ?? availableCrops[0]
                            : availableCrops[0];
                          setPlantModal({ regionId: region.id, gridIndex: grid.gridIndex }); setPlantQty(1); setHoveredCrop(initialCrop);
                        }}
                        className="relative overflow-hidden min-h-[160px] rounded-xl transition-all cursor-pointer active:scale-[0.98] hover:shadow-[0_8px_32px_rgba(0,243,255,0.2)] shadow-[0_4px_20px_rgba(0,0,0,0.6)] border border-[#00f3ff]/20">
                      {/* Arkaplan resmi - CSS background optimize (img yerine) */}
                      <div className="absolute inset-0 w-full h-full bg-grid-farm" />
                      <div className="absolute inset-0 bg-gradient-to-b from-[#0e0e0f]/20 via-[#0e0e0f]/40 to-[#0e0e0f]/60" />

                      {/* Full background reveal image when crops exist */}
                      {cropInfo && (
                        <>
                          <img src={cropInfo.image} alt="" loading="lazy" decoding="async" draggable={false} className="absolute inset-0 w-full h-full object-cover opacity-15 saturate-[0.3] scale-110 user-asset" />
                          {avgPct > 0 && (
                            <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - avgPct}% 0 0)` }}>
                              <img src={cropInfo.image} alt="" loading="lazy" decoding="async" draggable={false} className="absolute inset-0 w-full h-full object-cover opacity-40 saturate-100 scale-110 user-asset" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e0f] via-[#0e0e0f]/70 to-[#0e0e0f]/30" />
                          {readyCount > 0 && (
                            <div className="absolute inset-0 bg-green-500/10 animate-pulse" />
                          )}
                        </>
                      )}
                      <div className="scanline-overlay z-0" />

                      {/* Header - Grid Numarası ve Kapasite */}
                      <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/40 to-transparent px-3 py-2 flex justify-between items-center z-10 border-b border-[#00f3ff]/10">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] text-[#00f3ff] font-bold uppercase tracking-wider">{GRID_NAMES[region.id]?.[grid.gridIndex] || `Grid ${grid.gridIndex + 1}`}</span>
                        </div>
                        <div className="flex items-center gap-1 px-2 py-1 bg-[#0e0e0f]/60 rounded border border-[#00f3ff]/30 backdrop-blur-sm">
                          <span className="font-mono text-[9px] text-[#00f3ff] font-bold">{used}</span>
                          <span className="font-mono text-[8px] text-[#849495]">/ {regionGridCapacity[region.id] || gridCapacity}</span>
                        </div>
                      </div>

                      {/* Center countdown when growing */}
                      {gridCrops.length > 0 && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center z-10 py-1">
                          {readyCount === gridCrops.length ? (
                            <button onClick={(e) => {
                              e.stopPropagation();
                              const outputs = readyCrops.map(c => {
                                const info = findCropInfo(c.name);
                                return info?.outputResource || 'Raw Lettuce';
                              });
                              onBatchHarvest(outputs);
                              setCrops(prev => prev.filter(c => !(c.isHarvestable && gridCrops.includes(c))));
                            }}
                              aria-label={`Tam hasat yap: ${readyCount} ürün`}
                              className="min-h-[44px] px-4 py-2 font-mono text-[10px] text-green-300 font-bold uppercase tracking-wider cursor-pointer hover:text-white active:scale-95 transition-all z-10 bg-green-600/30 rounded-lg border border-green-500/50 shadow-[0_0_20px_rgba(74,222,128,0.3)] hover:bg-green-600/40 animate-pulse">
                              ✓ HASAT ({readyCount}/{gridCrops.length})
                            </button>
                          ) : readyCount > 0 ? (
                            <button onClick={(e) => {
                              e.stopPropagation();
                              const outputs = readyCrops.map(c => {
                                const info = findCropInfo(c.name);
                                return info?.outputResource || 'Raw Lettuce';
                              });
                              onBatchHarvest(outputs);
                              setCrops(prev => prev.filter(c => !(c.isHarvestable && readyCrops.includes(c))));
                            }}
                              aria-label={`Kısmi hasat yap: ${readyCount} ürün`}
                              className="min-h-[44px] px-4 py-2 font-mono text-[10px] text-yellow-300 font-bold uppercase tracking-wider cursor-pointer hover:text-white active:scale-95 transition-all z-10 bg-yellow-600/30 rounded-lg border border-yellow-500/50 shadow-[0_0_20px_rgba(234,179,8,0.3)] hover:bg-yellow-600/40">
                              ⚠ HASAT ({readyCount}/{gridCrops.length})
                            </button>
                          ) : minRemaining > 0 ? (
                            <>
                              <span className="font-mono text-[20px] text-[#00f3ff] font-bold drop-shadow-[0_0_12px_rgba(0,243,255,0.5)]">{minRemaining}</span>
                              <span className="font-mono text-[10px] text-[#849495] uppercase tracking-widest">saniye</span>
                            </>
                          ) : null}
                        </div>
                      )}

                      {/* Crop list with individual timers */}
                      {gridCrops.length > 0 && (
                        <div className="absolute bottom-0 left-0 right-0 flex flex-col gap-1 z-10 max-h-[80px] overflow-y-auto p-2 bg-gradient-to-t from-[#0e0e0f] to-transparent">
                          {(() => {
                            const grouped: Record<string, Crop[]> = {};
                            gridCrops.forEach(c => {
                              if (!grouped[c.name]) grouped[c.name] = [];
                              grouped[c.name].push(c);
                            });
                            return Object.entries(grouped).map(([name, crops]) => {
                              const readyInGroup = crops.filter(c => c.isHarvestable).length;
                              const growingInGroup = crops.filter(c => !c.isHarvestable);
                              const minRemainingInGroup = growingInGroup.length > 0
                                ? Math.min(...growingInGroup.map(c => {
                                    const info = findCropInfo(c.name);
                                    const base = info ? c.baseGrowthTime : 30;
                                    const fertilizeMod = c.fertilized ? 1.01 : 1.0;
                                    const mod = cropGrowthModifier * (1 / energyLevel.multiplier) * (radiationLevel > 70 ? 0.5 : radiationLevel > 40 ? 0.8 : 1.2) * fertilizeMod;
                                    return Math.max(0, Math.ceil(base / mod - (Date.now() - c.timePlanted) / 1000));
                                  }))
                                : 0;
                              const hasFertilized = crops.some(c => c.fertilized);
                              return (
                                <div key={name} className="flex items-center justify-between gap-1 bg-[#0e0e0f]/60 rounded px-2 py-1 border border-[#00f3ff]/20 backdrop-blur-sm">
                                  <span className="font-mono text-[10px] text-[#00f3ff] truncate flex-1 font-semibold" title={`${crops.length}× ${tcrop(name)}`}>
                                    {crops.length}× {tcrop(name)}
                                    {hasFertilized && <span className="text-emerald-400 ml-1" aria-label="gübreli">🧪</span>}
                                  </span>
                                  {readyInGroup > 0 && (
                                    <span className="font-mono text-[10px] text-green-400 font-bold">✓{readyInGroup}</span>
                                  )}
                                  {minRemainingInGroup > 0 && (
                                    <span className="font-mono text-[10px] text-[#00f3ff] font-bold">{minRemainingInGroup}s</span>
                                  )}
                                </div>
                              );
                            });
                          })()}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              )}

              {/* Aktif olmayan (kilitli/sonraki) bölgeler için 2×2 kilit plakalar */}
              {!isActive && (
                <div className="grid grid-cols-2 gap-3" aria-label={`${region.label} kilitli alanlar`}>
                  {gridsForRegion.map(grid => (
                    <div
                      key={grid.id}
                      role="img"
                      aria-label={`Kilitli grid: ${GRID_NAMES[region.id]?.[grid.gridIndex] || `Grid ${grid.gridIndex + 1}`}`}
                      className="relative overflow-hidden min-h-[160px] rounded-xl border border-white/5 bg-[#0e0e0f]/40 backdrop-blur-sm"
                    >
                      <div
                        className="absolute inset-0 opacity-30"
                        style={{
                          backgroundImage: 'repeating-linear-gradient(45deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 8px, transparent 8px, transparent 16px)',
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-b from-[#0e0e0f]/40 via-[#0e0e0f]/60 to-[#0e0e0f]/80" />
                      <div className="relative h-full flex flex-col items-center justify-center gap-1.5 p-3 z-10">
                        <Lock className="w-5 h-5 text-[#3a494b]" aria-hidden="true" />
                        <span className="font-mono text-[9px] text-[#3a494b] uppercase tracking-widest font-bold">Kilitli</span>
                        <span className="font-mono text-[8px] text-[#3a494b] uppercase tracking-wider text-center leading-tight">{GRID_NAMES[region.id]?.[grid.gridIndex] || `Grid ${grid.gridIndex + 1}`}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </section>

      <AnimatePresence>
        {plantModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-md bg-[#131314] rounded-2xl border border-[#00f3ff]/30 p-4 shadow-[0_0_35px_rgba(0,243,255,0.2)]"
            >
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-2">
                  <Sprout className="w-5 h-5 text-[#00f3ff]" />
                  <h3 className="font-sans text-base font-bold text-white uppercase tracking-wider">{REGION_NAMES.find(r => r.id === plantModal.regionId)?.label || plantModal.regionId} — {t('farm.plant')}</h3>
                </div>
                <button
                  onClick={() => { setPlantModal(null); setUseFertilizer(false); }}
                  aria-label="Ekim modalını kapat"
                  className="min-h-[44px] min-w-[44px] px-3 text-[10px] font-mono font-bold text-white/60 hover:text-white hover:bg-neutral-800 active:scale-95 rounded-lg transition-colors cursor-pointer">
                  KAPAT
                </button>
              </div>

              <div className="flex flex-col gap-3">
                {/* Adet seçici - grid kapasitesine göre slider ve +/- */}
                <div className="flex flex-col gap-2 bg-[#0e0e0f]/60 rounded-lg p-3 border border-[#00f3ff]/10">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] text-[#b9cacb] uppercase">Adet Seçimi</span>
                    <span className="font-mono text-[12px] text-[#00f3ff] font-bold">{plantQty}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setPlantQty(prev => Math.max(1, prev - 1))}
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center bg-neutral-900 border border-white/10 rounded-lg text-[#00f3ff] hover:bg-neutral-800 active:scale-95 transition-all"
                    >-</button>
                    <input
                      type="range"
                      min="1"
                      max={(() => {
                        const storeCrops = useFarmStore.getState().crops;
                        const gridCrops = (Array.isArray(storeCrops) ? storeCrops : []).filter(c => c.regionId === plantModal.regionId && c.gridIndex === plantModal.gridIndex);
                        const gridCount = gridCrops.length;
                        const regionCapacity = regionGridCapacity[plantModal.regionId] || gridCapacity;
                        return Math.max(1, regionCapacity - gridCount);
                      })()}
                      value={plantQty}
                      onChange={(e) => setPlantQty(Number(e.target.value))}
                      className="flex-1 accent-[#00f3ff] h-1.5 bg-neutral-800 rounded-full appearance-none"
                    />
                    <button
                      onClick={() => {
                        const storeCrops = useFarmStore.getState().crops;
                        const gridCrops = (Array.isArray(storeCrops) ? storeCrops : []).filter(c => c.regionId === plantModal.regionId && c.gridIndex === plantModal.gridIndex);
                        const gridCount = gridCrops.length;
                        const regionCapacity = regionGridCapacity[plantModal.regionId] || gridCapacity;
                        const max = Math.max(1, regionCapacity - gridCount);
                        setPlantQty(prev => Math.min(max, prev + 1));
                      }}
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center bg-neutral-900 border border-white/10 rounded-lg text-[#00f3ff] hover:bg-neutral-800 active:scale-95 transition-all"
                    >+</button>
                  </div>
                </div>

                {/* Gübre toggle */}
                <div className="flex items-center justify-between bg-[#0e0e0f]/60 rounded-lg p-2 border border-[#00f3ff]/10">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px]">🧪</span>
                    <span className="font-mono text-[10px] text-[#b9cacb] uppercase">Gübre Kullan</span>
                    <span className="font-mono text-[9px] text-[#00f3ff] font-bold">{fertilizer} adet</span>
                  </div>
                  <button
                    onClick={() => setUseFertilizer(!useFertilizer)}
                    disabled={fertilizer <= 0}
                    aria-label="Gübre kullan toggle"
                    aria-pressed={useFertilizer}
                    className={`min-h-[44px] px-4 py-2 rounded-lg text-[10px] font-mono font-bold uppercase transition-all cursor-pointer active:scale-95 ${
                      useFertilizer
                        ? 'bg-emerald-600 text-white shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                        : fertilizer > 0
                          ? 'bg-[#0e0e0f] border border-[#00f3ff]/30 text-[#00f3ff] hover:border-[#00f3ff]/60'
                          : 'bg-[#1c1c1e] border border-white/5 text-[#3a494b] cursor-not-allowed'
                    }`}
                  >
                    {useFertilizer ? 'Aktif' : fertilizer > 0 ? 'Kullan' : 'Yok'}
                  </button>
                </div>
                {useFertilizer && (
                  <div className="bg-emerald-950/30 border border-emerald-500/20 rounded-lg px-3 py-2">
                    <span className="font-mono text-[9px] text-emerald-300">
                      🌱 Her bitkiye 1 gübre uygulanır → Büyüme süresi %1 hızlanır
                      {fertilizer >= plantQty
                        ? ` (${plantQty} gübre kullanılacak)`
                        : ` (${fertilizer}/${plantQty} gübre mevcut)`}
                    </span>
                  </div>
                )}

                {/* Ürün grid - sadece grid ile uyumlu ürünler */}
                {(() => {
                  const storeCrops = useFarmStore.getState().crops;
                  const gridCrops = (Array.isArray(storeCrops) ? storeCrops : []).filter(c => c.regionId === plantModal.regionId && c.gridIndex === plantModal.gridIndex);
                  const existingTypeInGrid = gridCrops.length > 0 && gridCrops.every(c => c.name === gridCrops[0].name) ? gridCrops[0].name : null;
                  const eligibleCrops = existingTypeInGrid
                    ? availableCrops.filter(c => c.name === existingTypeInGrid)
                    : availableCrops;
                  return (
                    <div className="grid grid-cols-5 gap-2">
                      {eligibleCrops.map((crop) => {
                        const totalWater = crop.waterRequired * plantQty;
                        const totalEnergy = crop.energyRequired * plantQty;
                        const canAfford = currentWater >= totalWater && currentEnergy >= totalEnergy;
                        return (
                          <button key={crop.id} onClick={() => setHoveredCrop(crop)}
                            className={`aspect-square rounded-lg overflow-hidden border transition-all ${
                              hoveredCrop?.id === crop.id ? 'ring-1 ring-[#00f3ff] border-[#00f3ff]' : 'border-white/5'
                            } ${!canAfford ? 'opacity-50' : ''}`}>
                            <img src={crop.image} alt="" loading="lazy" decoding="async" draggable={false} className="w-full h-full object-cover user-asset" />
                          </button>
                        );
                      })}
                    </div>
                  );
                })()}

                {hoveredCrop && (
                  <div className="bg-[#0e0e0f]/80 p-3 rounded-lg border border-white/5">
                    <div className="flex items-center gap-3 mb-2">
                      <img src={hoveredCrop.image} alt="" loading="lazy" decoding="async" draggable={false} className="w-10 h-10 rounded-lg object-cover user-asset" />
                      <h4 className="text-sm font-bold text-white">{tcrop(hoveredCrop.name)}</h4>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-2 text-[10px] font-mono">
                      <div className="bg-[#0e0e0f]/60 rounded-xl p-2.5">
                        <div className="text-[#b9cacb] uppercase tracking-wider mb-2 text-[9px]">Ekim İhtiyacı</div>
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <Droplet className="w-3 h-3 text-blue-400" />
                              <span className="text-[#849495]">Su</span>
                            </div>
                            <span className={`font-mono font-bold ${currentWater >= hoveredCrop.waterRequired * plantQty ? 'text-white' : 'text-red-400'}`}>
                              {hoveredCrop.waterRequired * plantQty} ({Math.floor(currentWater)})
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <Zap className="w-3 h-3 text-yellow-500" />
                              <span className="text-[#849495]">Enerji</span>
                            </div>
                            <span className={`font-mono font-bold ${currentEnergy >= hoveredCrop.energyRequired * plantQty ? 'text-white' : 'text-red-400'}`}>
                              {hoveredCrop.energyRequired * plantQty} ({Math.floor(currentEnergy)})
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="bg-[#0e0e0f]/60 rounded-xl p-2.5">
                        <div className="text-[#b9cacb] uppercase tracking-wider mb-2 text-[9px]">Saniyelik Büyüme İhtiyacı</div>
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <Droplet className="w-3 h-3 text-blue-400" />
                              <span className="text-[#849495]">Su</span>
                            </div>
                            <span className="font-mono font-bold text-blue-300">{(hoveredCrop.waterPerSecond * plantQty).toFixed(1)}/s</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <Zap className="w-3 h-3 text-yellow-500" />
                              <span className="text-[#849495]">Enerji</span>
                            </div>
                            <span className="font-mono font-bold text-yellow-400">{(hoveredCrop.baseEnergyDraw * plantQty).toFixed(1)}/s</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-[#849495]">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3 h-3 text-yellow-400" />
                        <span>Süre: <strong className="text-white">{hoveredCrop.baseGrowthTime}s</strong></span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Box className="w-3 h-3 text-emerald-400" />
                        <span>Çıktı: <strong className="text-white">{tcrop(hoveredCrop.outputResource)}</strong></span>
                      </div>
                    </div>
                    <button onClick={() => {
                    console.log("DEBUG: Plant button clicked for index:", availableCrops.indexOf(hoveredCrop));
                    plantCrop(availableCrops.indexOf(hoveredCrop));
                  }}
                  disabled={currentWater < hoveredCrop.waterRequired * plantQty || currentEnergy < hoveredCrop.energyRequired * plantQty}
                  aria-label={`${plantQty} adet ${hoveredCrop.name} ek`}
                  className={`w-full min-h-[44px] py-2.5 mt-2 rounded-lg font-mono font-bold uppercase text-xs active:scale-95 transition-all ${
                    currentWater >= hoveredCrop.waterRequired * plantQty && currentEnergy >= hoveredCrop.energyRequired * plantQty
                      ? 'bg-[#00f3ff] text-neutral-950 shadow-[0_0_15px_rgba(0,243,255,0.3)] hover:shadow-[0_0_20px_rgba(0,243,255,0.5)] cursor-pointer'
                      : 'bg-[#1c1c1e] text-[#3a494b] border border-white/5 cursor-not-allowed'
                  }`}>
                  {plantQty} ADET EK
                </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FarmSystem;
