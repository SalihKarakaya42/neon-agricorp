import { useLanguage } from './i18n';
import { MapPin, KeyRound } from 'lucide-react';

interface District { id: string; name: string; bonus: string; bonusStat: string; bonusValue: number; cost: number; }

const ALL_DISTRICTS: District[] = [
  { id: 'humid-cave', name: 'Humid Cave', bonus: '+Su Verimi', bonusStat: 'waterEfficiency', bonusValue: 0.2, cost: 2000 },
  { id: 'reactor-zone', name: 'Reactor Zone', bonus: '+Enerji Üretimi', bonusStat: 'baseEnergyProduction', bonusValue: 5, cost: 4000 },
  { id: 'abandoned-lab', name: 'Abandoned Lab', bonus: '+Araştırma Hızı', bonusStat: 'researchSpeed', bonusValue: 0.15, cost: 8000 },
  { id: 'toxic-layer', name: 'Toxic Layer', bonus: 'Nadir Mutasyon', bonusStat: 'rareDropChance', bonusValue: 0.1, cost: 15000 },
  { id: 'megacorp-ruins', name: 'MegaCorp Ruins', bonus: 'Yüksek Risk/Ödül', bonusStat: 'blackMarketAccess', bonusValue: 1, cost: 30000 },
];

interface DistrictSystemProps { credits: number; onDistrictUnlock: (districtId: string, stat: string, value: number, cost: number) => void; unlockedDistricts: string[]; }

const DistrictSystem: React.FC<DistrictSystemProps> = ({ credits, onDistrictUnlock, unlockedDistricts }) => {
  const { t } = useLanguage();
  const tname = (key: string) => t(`districts.${key}`) || key;
  const tbonus = (id: string) => {
    const key = `districts.${id}-bonus`;
    const val = t(key);
    return val !== key ? val : ALL_DISTRICTS.find(d => d.id === id)?.bonus ?? '';
  };
  const formatBonus = (value: number) => {
    if (value < 1) return `+${Math.round(value * 100)}%`;
    return `+${value}`;
  };

  const handleUnlock = (d: District) => {
    if (unlockedDistricts.includes(d.id) || credits < d.cost) return;
    onDistrictUnlock(d.id, d.bonusStat, d.bonusValue, d.cost);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-[#00f3ff]/10 to-[#0088ff]/10 rounded-lg border border-[#00f3ff]/20 backdrop-blur-sm">
        <div className="w-1 h-6 bg-gradient-to-b from-[#00f3ff] to-[#0088ff] rounded-full" />
        <h3 className="font-mono text-[12px] text-[#00f3ff] uppercase tracking-wider font-bold">{t('district.title')}</h3>
      </div>

      <div className="flex flex-col gap-2">
        {ALL_DISTRICTS.map(d => {
          const isUnlocked = unlockedDistricts.includes(d.id);
          return (
            <div key={d.id} className={`relative overflow-hidden rounded-xl border bg-gradient-to-br from-[#0e0e0f] to-[#0a0a0b] p-3 flex items-center justify-between ${isUnlocked ? 'border-emerald-500/40' : 'border-[#00f3ff]/20'}`}>
              <div className="absolute inset-0 bg-gradient-to-br from-[#00f3ff]/5 via-transparent to-[#0088ff]/5 pointer-events-none" />
              <div className="relative flex items-center gap-3">
                <div className="w-10 h-10 rounded bg-[#0e0e0f] flex items-center justify-center border border-white/10">
                  {isUnlocked ? <MapPin className="w-4 h-4 text-[#00f3ff]" /> : <KeyRound className="w-4 h-4 text-[#849495]" />}
                </div>
                <div>
                  <h4 className="font-bold text-white text-xs">{tname(d.name)}</h4>
                  {isUnlocked ? (
                    <span className="text-[9px] font-mono text-emerald-400">{tbonus(d.id)} ({formatBonus(d.bonusValue)})</span>
                  ) : (
                    <>
                      <span className="text-[9px] font-mono text-[#b9cacb]/70">{tbonus(d.id)} ({formatBonus(d.bonusValue)})</span>
                      <br />
                      <span className="text-[9px] font-mono text-[#849495]">{t('district.unlock')}: {d.cost}₿</span>
                    </>
                  )}
                </div>
              </div>
              <div className="relative">
                {!isUnlocked && (
                  <button onClick={() => handleUnlock(d)} disabled={credits < d.cost}
                    className={`px-3 py-1.5 rounded font-mono text-[9px] font-bold uppercase cursor-pointer transition-all ${
                      credits >= d.cost ? 'bg-[#00f3ff] text-neutral-950 active:scale-95' : 'border border-white/10 text-[#3a494b] cursor-not-allowed'
                    }`}>{t('district.unlock')}</button>
                )}
                {isUnlocked && <span className="text-[10px] font-mono text-emerald-400 font-bold">✓ {t('district.unlocked')}</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DistrictSystem;
export { ALL_DISTRICTS };
