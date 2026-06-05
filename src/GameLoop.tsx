import { useEffect, useRef } from 'react';
import WaterSystem from './WaterSystem';
import EnergySystem from './EnergySystem';
import FarmSystem from './FarmSystem';
import FactorySystem from './FactorySystem';
import ResearchSystem from './ResearchSystem';
import EventSystem from './EventSystem';
import PrestigeSystem from './PrestigeSystem';
import MarketSystem from './MarketSystem';
import DistrictSystem from './DistrictSystem';
import ResourceStatusDashboard from './ResourceStatusDashboard';
import EventNotification from './EventNotification';
import Layout from './Layout';
import HexShellHeader from './HexShellHeader';
import { useLanguage } from './i18n';
import { syncWithFallback } from './syncService';
import { useGamePersistence, resetAllStores } from './utils/useGamePersistence';
import { getAllResearchTechs } from './utils/research-graph-utils';

import {
  TICK_INTERVAL_MS,
  RADIATION_DRIFT_INTERVAL_MS,
  RADIATION_EFFECTS,
  WATER_LEAKAGE_PER_SEC,
} from './constants/gameConfig';

import { usePlayerStore } from './store/playerStore';
import { useResourceStore } from './store/resourceStore';
import { useProductionStore, StatBoostKey } from './store/productionStore';
import { useDistrictStore, REQUIRED_RESEARCHES } from './store/districtStore';
import { useInventoryStore } from './store/inventoryStore';
import { useResearchStore } from './store/researchStore';
import { useContractStore } from './store/contractStore';
import {
  useEventStore,
  selectTotalEnergyConsumption,
  selectTotalWaterConsumption,
} from './store/eventStore';
import { useUIStore } from './store/uiStore';

interface GameLoopProps {
  userId: string;
  username: string;
  avatarId: string;
}

const GameLoop: React.FC<GameLoopProps> = ({ userId, username, avatarId }) => {
  const { t } = useLanguage();

  // Kalıcılık (persistence)
  useGamePersistence(userId);

  // Store'lar
  const { level, exp, credits, setCredits, gainExp, addCredits } = usePlayerStore();
  const { water, energy, fertilizer, radiationLevel, setWater, setEnergy, setFertilizer, addWater, addEnergy, setRadiationLevel } = useResourceStore();
  const { pumpPower, baseEnergyProduction, cropGrowthModifier, waterEfficiency, maxWaterCapacity, maxEnergyCapacity, unlockedPrestige, applyStatBoost } = useProductionStore();
  const { unlockedDistricts, regionGridCapacity, setRegionGridCapacity, unlockDistrict: unlockDistrictAction } = useDistrictStore();
  const { inventory, setInventory, sellItem, addItems } = useInventoryStore();
  const { researchState, setResearchState } = useResearchStore();
  const { contractState, setContractState } = useContractStore();
  const { currentEvent, eventNotification, setEventNotification, reportFarmEnergy, reportFarmWater, reportFactoryEnergy } = useEventStore();
  const { activeTab, setActiveTab, resourceDashboardOpen, toggleResourceDashboard, notification, notify } = useUIStore();

  const totalEnergyConsumption = useEventStore(selectTotalEnergyConsumption);
  const totalWaterConsumption = useEventStore(selectTotalWaterConsumption);

  // ==== Delta-Time Tick (Su / Enerji) ====
  // Tarayıcı sekmesi kapatıldığında setInterval throttle edilir. Date.now() tabanlı
  // delta-time hesabı ile oyuncu, sekme kapalıyken de geçen gerçek süre kadar
  // kaynak kazanır/tüketir (MAX_OFFLINE_CATCHUP_MS ile sınırlı).
  const MAX_OFFLINE_CATCHUP_MS = 30 * 60 * 1000; // 30 dakika
  const lastTickTimeRef = useRef<number>(Date.now());

  // Araştırma tech tanımları — tamamlanan tech'lerin unlocks bilgisini
  // bulmak için (stat boost / grid capacity) GameLoop seviyesinde cache.
  const researchDefsRef = useRef(getAllResearchTechs());

  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      let elapsedMs = now - lastTickTimeRef.current;
      lastTickTimeRef.current = now;

      // Sekme uzun süre kapalı kaldıysa catch-up'ı sınırla
      // Oyuncu seviyesine göre dinamik catch-up süresi: 30 dk + (seviye * 10 dk)
      const dynamicMaxCatchup = (30 + level * 10) * 60 * 1000;
      if (elapsedMs > dynamicMaxCatchup) {
        elapsedMs = dynamicMaxCatchup;
      }

      const seconds = elapsedMs / 1000;
      const waterNet = (pumpPower * waterEfficiency - WATER_LEAKAGE_PER_SEC - totalWaterConsumption) * seconds;
      const energyNet = (baseEnergyProduction - totalEnergyConsumption) * seconds;
      addWater(waterNet, maxWaterCapacity);
      addEnergy(energyNet, maxEnergyCapacity);

      // ==== Research Tick (merkezi) ====
      // Eski davranış: ResearchSystem.tsx içinde useEffect + setInterval.
      // Yeni davranış: Timer mantığı store'a (tickResearch) taşındı, buradan
      // delta saniye ile çağrılır. Tek bir tick kaynağından su/enerji ve
      // araştırma aynı delta ile ilerler (sekme kapalıyken catch-up dahil).
      const completed = useResearchStore.getState().tickResearch(seconds);
      if (completed.length > 0) {
        const defs = researchDefsRef.current;
        completed.forEach((id) => {
          const def = defs.find((d) => d.id === id);
          if (!def) return;
          applyStatBoost(def.unlocks.stat as StatBoostKey, def.unlocks.value);
          // Grid genişletme araştırması tamamlandı
          if (def.unlocks.stat.startsWith('gridCapacity-')) {
            const regionId = def.unlocks.stat.replace('gridCapacity-', '');
            useDistrictStore.getState().setRegionGridCapacity(regionId, def.unlocks.value);
          }
        });
      }
    };

    const interval = setInterval(tick, TICK_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [pumpPower, waterEfficiency, totalWaterConsumption, maxWaterCapacity, baseEnergyProduction, totalEnergyConsumption, maxEnergyCapacity, addWater, addEnergy, level, applyStatBoost]);

  // Sekme geri dönüş senkronizasyonu — throttle edilmiş interval'i düzelt
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        // Bekleyen delta'yı uygula
        const now = Date.now();
        let elapsedMs = now - lastTickTimeRef.current;
        lastTickTimeRef.current = now;
        if (elapsedMs > MAX_OFFLINE_CATCHUP_MS) {
          elapsedMs = MAX_OFFLINE_CATCHUP_MS;
        }
        const seconds = elapsedMs / 1000;
        const waterNet = (pumpPower * waterEfficiency - WATER_LEAKAGE_PER_SEC - totalWaterConsumption) * seconds;
        const energyNet = (baseEnergyProduction - totalEnergyConsumption) * seconds;
        addWater(waterNet, maxWaterCapacity);
        addEnergy(energyNet, maxEnergyCapacity);

        // Visibility sırasında da aynı delta ile research tick uygula
        const completed = useResearchStore.getState().tickResearch(seconds);
        if (completed.length > 0) {
          const defs = researchDefsRef.current;
          completed.forEach((id) => {
            const def = defs.find((d) => d.id === id);
            if (!def) return;
            applyStatBoost(def.unlocks.stat as StatBoostKey, def.unlocks.value);
            if (def.unlocks.stat.startsWith('gridCapacity-')) {
              const regionId = def.unlocks.stat.replace('gridCapacity-', '');
              useDistrictStore.getState().setRegionGridCapacity(regionId, def.unlocks.value);
            }
          });
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [pumpPower, waterEfficiency, totalWaterConsumption, maxWaterCapacity, baseEnergyProduction, totalEnergyConsumption, maxEnergyCapacity, addWater, addEnergy, applyStatBoost]);

  // Radiation drift
  useEffect(() => {
    const interval = setInterval(() => {
      const drift = (Math.random() - 0.5) * RADIATION_EFFECTS.DRIFT_RANGE;
      setRadiationLevel(radiationLevel + drift);
    }, RADIATION_DRIFT_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [radiationLevel, setRadiationLevel]);

  // ==== Handlers ====
  const handleStatBoost = (statName: string, boostValue: number) => {
    gainExp(25 * level);
    applyStatBoost(statName as StatBoostKey, boostValue);
  };

  const handleSell = (resource: string, amount: number, totalPrice: number) => {
    sellItem(resource, amount);
    addCredits(totalPrice);
    gainExp(Math.round(totalPrice * 0.1));
  };

  const handleDistrictUnlock = (_districtId: string, stat: string, value: number, cost: number) => {
    const requiredTechs = REQUIRED_RESEARCHES[_districtId] || [];
    const allResearchesCompleted = requiredTechs.every((techId) => {
      const tech = researchState.techs.find((t) => t.id === techId);
      return tech?.isResearched;
    });

    if (!allResearchesCompleted) return;

    if (!usePlayerStore.getState().spendCredits(cost)) return;

    unlockDistrictAction(_districtId);
    applyStatBoost(stat as StatBoostKey, value);
  };

  const handleBatchHarvest = (outputResources: string[]) => {
    addItems(outputResources, 1);
    gainExp(10 * outputResources.length);
    syncWithFallback('harvest', { userId, outputResources }, () => {}, () => {});
  };

  const waterPerSec = pumpPower * waterEfficiency - WATER_LEAKAGE_PER_SEC - totalWaterConsumption;
  const energyPerSec = baseEnergyProduction - totalEnergyConsumption;

  const topBar = (
    <HexShellHeader
      username={username}
      avatarId={avatarId}
      level={level}
      exp={exp}
      credits={credits}
      water={water}
      maxWater={maxWaterCapacity}
      energy={energy}
      maxEnergy={maxEnergyCapacity}
      waterPerSec={waterPerSec}
      energyPerSec={energyPerSec}
      radiationLevel={radiationLevel}
      fertilizer={fertilizer}
    />
  );

  return (
    <>
      <ResourceStatusDashboard
        currentWater={water}
        maxWater={maxWaterCapacity}
        currentEnergy={energy}
        maxEnergy={maxEnergyCapacity}
        waterPerSec={waterPerSec}
        energyPerSec={energyPerSec}
        radiationLevel={radiationLevel}
        fertilizer={fertilizer}
        inventory={inventory}
        isOpen={resourceDashboardOpen}
        onToggle={() => toggleResourceDashboard()}
      />

      {notification && (
        <div className="fixed top-24 left-4 right-4 z-[100] flex justify-center pointer-events-none">
          <div className={`px-3 py-2 rounded-lg border flex items-center gap-2 max-w-sm shadow-xl ${
            notification.type === 'success'
              ? 'bg-emerald-950/95 border-emerald-500 text-emerald-200'
              : notification.type === 'alert'
                ? 'bg-red-950/95 border-red-500 text-red-200'
                : 'bg-neutral-900/95 border-[#00f3ff] text-slate-200'
          }`}>
            <span className="font-mono text-[10px]">{notification.text}</span>
          </div>
        </div>
      )}

      {eventNotification && (
        <EventNotification
          eventName={eventNotification.name}
          description={eventNotification.description}
          isBeneficial={eventNotification.beneficial}
          onClose={() => setEventNotification(null)}
          onNavigate={() => setActiveTab('system')}
        />
      )}

      <Layout
        activeTab={activeTab}
        onTabChange={(id: string) => setActiveTab(id as any)}
        topBar={topBar}
        tabs={[
          {
            id: 'farm',
            icon: '🌾',
            label: t('tabs.farm'),
            content: (
              <>
                <div className="hidden">
                  <WaterSystem
                    currentWater={water}
                    totalConsumption={totalWaterConsumption}
                    pumpPower={pumpPower}
                    waterEfficiency={waterEfficiency}
                    maxWater={maxWaterCapacity}
                  />
                  <EnergySystem
                    currentEnergy={energy}
                    totalConsumption={totalEnergyConsumption}
                    baseProduction={baseEnergyProduction}
                    maxEnergy={maxEnergyCapacity}
                  />
                </div>
                <FarmSystem
                  currentWater={water}
                  currentEnergy={energy}
                  onWaterChange={setWater}
                  onEnergyChange={setEnergy}
                  onEnergyConsumptionReport={reportFarmEnergy}
                  onWaterConsumptionReport={reportFarmWater}
                  cropGrowthModifier={cropGrowthModifier}
                  isEnergyCritical={energy < (maxEnergyCapacity * 0.1)}
                  onBatchHarvest={handleBatchHarvest}
                  radiationLevel={radiationLevel}
                  fertilizer={fertilizer}
                  onFertilizerChange={setFertilizer}
                  gridCapacity={4}
                  tier4Unlocked={useProductionStore.getState().tier4Unlocked}
                  waterPerSec={waterPerSec}
                  energyPerSec={energyPerSec}
                  maxWater={maxWaterCapacity}
                  maxEnergy={maxEnergyCapacity}
                  unlockedRegions={unlockedDistricts}
                  regionGridCapacity={regionGridCapacity}
                />
              </>
            )
          },
          {
            id: 'factory',
            icon: '🏭',
            label: t('tabs.factory'),
            content: (
              <FactorySystem
                currentWater={water}
                currentEnergy={energy}
                currentCredits={credits}
                onWaterChange={setWater}
                onEnergyChange={setEnergy}
                onCreditsChange={setCredits}
                currentInventory={inventory}
                onInventoryChange={setInventory}
                onFactoryEnergyConsumptionReport={reportFactoryEnergy}
                isEnergyCritical={energy < (maxEnergyCapacity * 0.1)}
                userId={userId}
                onFertilizerAdd={(amount: number) => useResourceStore.getState().addFertilizer(amount)}
              />
            )
          },
          {
            id: 'research',
            icon: '🔬',
            label: t('tabs.research'),
            content: (
              <ResearchSystem
                currentCredits={credits}
                onCreditsChange={setCredits}
                onStatBoost={handleStatBoost}
                researchState={researchState}
                onResearchStateUpdate={setResearchState}
                currentInventory={inventory}
                onInventoryChange={setInventory}
                onRegionGridCapacityChange={setRegionGridCapacity}
              />
            )
          },
          {
            id: 'market',
            icon: '🏪',
            label: t('tabs.market'),
            content: (
              <MarketSystem
                inventory={inventory}
                onSell={handleSell}
                userId={userId}
                currentCredits={credits}
                contractState={contractState}
                onContractUpdate={setContractState}
                onCreditsChange={setCredits}
                onInventoryChange={setInventory}
                onExpGain={gainExp}
                onNotification={notify}
              />
            )
          },
          {
            id: 'system',
            icon: '⚙️',
            label: t('tabs.system'),
            content: (
              <div className="flex flex-col gap-3">
                <EventSystem currentEvent={currentEvent} />
                <DistrictSystem
                  credits={credits}
                  onDistrictUnlock={handleDistrictUnlock}
                  unlockedDistricts={unlockedDistricts}
                />
                <PrestigeSystem
                  currentCredits={credits}
                  onCreditsChange={setCredits}
                  onResetGame={resetAllStores}
                  onPermanentStatBoost={handleStatBoost}
                  unlockedPrestigeLevel={unlockedPrestige}
                  researchState={researchState}
                />
              </div>
            )
          }
        ]}
        defaultTab="farm"
      />
    </>
  );
};

export default GameLoop;
