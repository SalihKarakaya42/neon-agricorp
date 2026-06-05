import { useEffect } from 'react';
import { useLanguage } from './i18n';
import { Clock, Award, Package, Coins, Pizza, Atom, Diamond, ShieldCheck, Beaker, BoxSelect, Droplets, TrendingUp } from 'lucide-react';
import { useContractStore } from './store/contractStore';
import { useInventoryStore } from './store/inventoryStore';
import { usePlayerStore } from './store/playerStore';
import { useUIStore } from './store/uiStore';
import { syncWithServer } from './syncService';

const RESOURCE_IMG: Record<string, string> = {
  'Raw Lettuce': '/images/hydro-lettuce.png',
  'Raw Starch': '/images/rad-potato.png',
  'Raw Flour Base': '/images/synthetic-wheat.png',
  'Raw Paste': '/images/neon-tomato.png',
  'Glow Berry Batch': '/images/glow-berry.png',
  'Lumina Extract': '/images/bio-lumina-fruit.svg',
  'Nano Spores': '/images/nano-orchid.svg',
  'Void Essence': '/images/void-melon.svg',
};

const ResourceIcon: React.FC<{ name: string; size?: number }> = ({ name, size = 16 }) => {
  const iconProps = { size, className: "text-[#00f3ff]" };

  if (RESOURCE_IMG[name]) {
    return <img src={RESOURCE_IMG[name]} alt="" className="w-full h-full object-cover" />;
  }

  switch (name) {
    case 'Cyber Pizza': return <Pizza {...iconProps} />;
    case 'Nutrient Dough': return <BoxSelect {...iconProps} />;
    case 'Quantum Core': return <Atom {...iconProps} />;
    case 'Void Crystal': return <Diamond {...iconProps} />;
    case 'Nano Coating': return <ShieldCheck {...iconProps} />;
    case 'Quantum Serum': return <Beaker {...iconProps} className="text-emerald-400" />;
    case 'Refined Gel': return <Droplets {...iconProps} className="text-blue-400" />;
    case 'Flour Pack': return <Package {...iconProps} />;
    case 'Potato Starch': return <Package {...iconProps} />;
    case 'Crystalized Nutrient': return <Diamond {...iconProps} className="text-purple-400" />;
    default: return <Package {...iconProps} className="opacity-40" />;
  }
};

interface ContractSystemProps {
  userId: string;
}

const ContractSystem: React.FC<ContractSystemProps> = ({ userId }) => {
  const { t } = useLanguage();
  const { contractState, generateContract, completeContract } = useContractStore();
  const { inventory } = useInventoryStore();
  const { credits } = usePlayerStore();
  const { notify } = useUIStore();

  // Kontrat oluşturma döngüsü
  useEffect(() => {
    const interval = setInterval(() => {
      generateContract();
    }, 5000);
    return () => clearInterval(interval);
  }, [generateContract]);

  const canDeliver = contractState.active
    ? Object.entries(contractState.active.requiredItems).every(([item, qty]) => (inventory[item] || 0) >= qty)
    : false;

  const timeLeft = contractState.expiresAt ? Math.max(0, Math.ceil((contractState.expiresAt - Date.now()) / 1000)) : null;
  const expired = timeLeft !== null && timeLeft <= 0;

  const handleDeliver = async () => {
    if (!contractState.active || !canDeliver) return;
    const activeContract = contractState.active;

    await syncWithServer('contract-validate', {
      userId,
      contractId: activeContract.id,
      requiredItems: activeContract.requiredItems,
    });

    completeContract(activeContract.rewardCredits, activeContract.rewardExp, activeContract.requiredItems);
  };

  const tier = Math.min(3, Math.floor(contractState.completedCount / 3) + 1);

  return (
    <div className="flex flex-col gap-3">
      {/* HEADER SECTION */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#0e0e0f]/80 rounded-t-lg border-x border-t border-[#00f3ff]/20 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <Package className="w-4 h-4 text-[#00f3ff] animate-pulse" />
          <span className="font-mono text-[10px] text-[#00f3ff] font-bold uppercase tracking-[0.2em]">MEGACORP CONTRACTS</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-[#00f3ff]" />
            <span className="font-mono text-[9px] text-[#849495] uppercase">Kademe {tier}</span>
          </div>
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
        </div>
      </div>

      {!contractState.active ? (
        <div className="bg-[#0a0a0b]/90 border border-[#00f3ff]/10 rounded-b-lg p-8 text-center">
          <Package className="w-10 h-10 text-[#3a494b] mx-auto mb-3 opacity-20" />
          <p className="font-mono text-[10px] text-[#849495] uppercase tracking-widest">Yeni sözleşme şifreleniyor...</p>
        </div>
      ) : expired ? (
        <div className="bg-[#0a0a0b]/90 border border-red-500/20 rounded-b-lg p-6 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-red-500/5 pointer-events-none" />
          <p className="font-mono text-[11px] text-red-400 font-bold uppercase tracking-widest mb-4">VERİ İLETİMİ KESİLDİ: SÜRE DOLDU</p>
        </div>
      ) : (
        <div className={`relative overflow-hidden rounded-b-lg border-x border-b border-[#00f3ff]/10 bg-gradient-to-br from-[#0e0e0f] to-[#0a0a0b] p-4 flex flex-col gap-4 shadow-[0_4px_20px_rgba(0,0,0,0.4)]`}>
          <div className={`absolute left-0 top-0 bottom-0 w-1 ${canDeliver ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'bg-[#00f3ff] shadow-[0_0_10px_rgba(0,243,255,0.5)]'}`} />

          <div className="flex justify-between items-start pl-2">
            <div>
              <h4 className="font-mono text-[13px] text-white font-bold tracking-tight">{contractState.active.name}</h4>
              <p className="font-mono text-[9px] text-[#849495] mt-1 leading-relaxed max-w-[200px]">{contractState.active.description}</p>
            </div>
            {timeLeft !== null && (
              <div className="flex flex-col items-end gap-1 bg-[#131314] px-3 py-1.5 rounded-lg border border-white/5">
                <span className="font-mono text-[8px] text-[#849495] uppercase">Kalan Süre</span>
                <div className="flex items-center gap-1.5">
                  <Clock className={`w-3 h-3 ${timeLeft < 60 ? 'text-red-400 animate-pulse' : 'text-[#00f3ff]'}`} />
                  <span className={`font-mono text-[11px] font-bold ${timeLeft < 60 ? 'text-red-400' : 'text-white'}`}>
                    {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2 pl-2">
            <span className="font-mono text-[8px] text-[#849495] uppercase tracking-wider mb-1">Gerekli Kaynaklar</span>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(contractState.active.requiredItems).map(([item, qty]) => {
                const owned = inventory[item] || 0;
                const enough = owned >= qty;
                return (
                  <div key={item} className={`flex items-center gap-3 p-2 rounded-xl border ${enough ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-white/5 border-white/5'} transition-colors`}>
                    <div className="w-8 h-8 rounded-lg overflow-hidden border border-white/10 bg-[#0e0e0f]/80 flex-shrink-0">
                      <ResourceIcon name={item} size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-mono text-[9px] text-[#b9cacb] truncate uppercase">{t(`crops.${item}`) || item}</p>
                      <p className={`font-mono text-[10px] font-bold ${enough ? 'text-emerald-400' : 'text-red-400'}`}>
                        {owned}/{qty}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-3 mt-1 pl-2">
            <div className="flex items-center justify-between p-3 rounded-xl bg-[#131314] border border-white/5">
              <div className="flex items-center gap-4">
                <div className="flex flex-col gap-0.5">
                  <span className="font-mono text-[8px] text-[#849495] uppercase">Kredi Ödülü</span>
                  <div className="flex items-center gap-1.5">
                    <Coins className="w-3.5 h-3.5 text-[#00f3ff]" />
                    <span className="font-mono text-[12px] text-[#00f3ff] font-bold">+{contractState.active.rewardCredits}₿</span>
                  </div>
                </div>
                <div className="w-px h-6 bg-white/5" />
                <div className="flex flex-col gap-0.5">
                  <span className="font-mono text-[8px] text-[#849495] uppercase">Deneyim</span>
                  <div className="flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="font-mono text-[12px] text-emerald-400 font-bold">+{contractState.active.rewardExp}</span>
                  </div>
                </div>
              </div>

              <button onClick={handleDeliver} disabled={!canDeliver}
                className={`px-6 py-3 rounded-xl font-mono text-[10px] font-bold uppercase tracking-wider transition-all active:scale-95 cursor-pointer ${
                  canDeliver
                    ? 'bg-[#00f3ff] text-neutral-950 shadow-[0_0_20px_rgba(0,243,255,0.4)] hover:shadow-[0_0_25px_rgba(0,243,255,0.6)]'
                    : 'bg-neutral-800 text-[#3a494b] cursor-not-allowed grayscale'
                }`}>
                {canDeliver ? 'TESLİM ET' : 'YETERSİZ'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-[#0e0e0f]/40 border border-white/5 rounded-xl p-3 flex items-center gap-4">
        <TrendingUp className="w-5 h-5 text-[#00f3ff] opacity-50" />
        <div className="flex-1">
          <div className="flex justify-between items-end mb-1.5">
            <span className="font-mono text-[8px] text-[#849495] uppercase tracking-[0.1em]">Sektörel Operasyon İlerlemesi</span>
            <span className="font-mono text-[10px] text-white font-bold">{contractState.completedCount} TAMAM</span>
          </div>
          <div className="h-1.5 w-full bg-[#131314] rounded-full overflow-hidden p-[1px] border border-white/5">
            <div
              className="h-full bg-gradient-to-r from-[#006b71] via-[#00f3ff] to-[#00f3ff] rounded-full shadow-[0_0_8px_rgba(0,243,255,0.5)] transition-all duration-1000"
              style={{ width: `${Math.min(100, (contractState.completedCount / 9) * 100)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContractSystem;
