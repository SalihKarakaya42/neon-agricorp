import type React from 'react';
import { useLanguage } from './i18n';

interface PrestigeSystemProps {
  currentCredits: number;
  onCreditsChange: (newCredits: number) => void;
  onResetGame: () => void;
  onPermanentStatBoost: (statName: string, boostValue: number) => void;
  unlockedPrestigeLevel: number;
  researchState: { techs: { id: string; level: number; isResearched: boolean }[]; timers: { [key: string]: number } };
}

const PrestigeSystem: React.FC<PrestigeSystemProps> = ({ currentCredits, onCreditsChange, onResetGame, onPermanentStatBoost, unlockedPrestigeLevel, researchState }) => {
  const { t } = useLanguage();
  const cost = Math.round(50000 * Math.pow(unlockedPrestigeLevel + 1, 2));
  const canPrestige = currentCredits >= cost && researchState.techs.find(t => t.id === 'prestige-1' && t.isResearched);

  const initiatePrestige = () => {
    if (!canPrestige) return;
    onCreditsChange(currentCredits - cost);
    onPermanentStatBoost('baseEnergyProduction', 5);
    onResetGame();
    alert(`Prestige Cycle ${unlockedPrestigeLevel + 1} Completed!`);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-pink-500/10 to-purple-500/10 rounded-lg border border-pink-500/20 backdrop-blur-sm">
        <div className="w-1 h-6 bg-gradient-to-b from-pink-400 to-purple-500 rounded-full" />
        <h3 className="font-mono text-[12px] text-pink-400 uppercase tracking-wider font-bold">{t('prestige.title')}</h3>
      </div>

      <div className="relative overflow-hidden rounded-xl border border-pink-500/20 bg-gradient-to-br from-[#0e0e0f] to-[#0a0a0b] p-4">
        <div className="absolute inset-0 bg-gradient-to-br from-pink-500/5 via-transparent to-purple-500/5 pointer-events-none" />
        <div className="relative space-y-2">
          <p className="text-xs text-[#b9cacb]">{t('prestige.currentLevel')}: <strong className="text-white">{unlockedPrestigeLevel}</strong></p>
          <p className="text-xs text-[#b9cacb]">{t('prestige.nextCost')}: <strong className="text-[#00f3ff]">{cost}</strong></p>
          <p className="text-[10px] text-[#b9cacb]/70">{t('prestige.nextBonus')}</p>
          <button onClick={initiatePrestige} disabled={!canPrestige}
            className={`w-full py-2 mt-2 rounded font-mono text-[10px] font-bold uppercase transition-all cursor-pointer ${
              canPrestige ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-[0_0_15px_rgba(255,36,228,0.3)] active:scale-95' : 'border border-white/10 text-[#3a494b] cursor-not-allowed'
            }`}>
            {canPrestige ? `${t('prestige.enterCycle')} ${unlockedPrestigeLevel + 1}` : t('prestige.prerequisitesNotMet')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PrestigeSystem;
