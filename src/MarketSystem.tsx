import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from './i18n';
import { Coins, TrendingUp, TrendingDown, Activity, ArrowUpRight, ArrowDownRight, Box } from 'lucide-react';
import ContractSystem, { ContractState } from './ContractSystem';

const BASE_PRICES: Record<string, number> = {
  'Raw Lettuce': 8, 'Raw Starch': 10, 'Raw Flour Base': 12, 'Raw Paste': 20, 'Glow Berry Batch': 80,
  'Flour Pack': 30, 'Potato Starch': 25, 'Nutrient Dough': 50, 'Cyber Pizza': 100, 'Refined Gel': 60, 'Quantum Core': 400, 'Crystalized Nutrient': 200,
  'Lumina Extract': 150, 'Nano Spores': 200, 'Void Essence': 300,
  'Quantum Serum': 500, 'Nano Coating': 600, 'Void Crystal': 1000,
};

const RESOURCE_IMAGES: Record<string, string> = {
  'Raw Lettuce': '/images/hydro-lettuce.png',
  'Raw Starch': '/images/rad-potato.png',
  'Raw Flour Base': '/images/synthetic-wheat.png',
  'Raw Paste': '/images/neon-tomato.png',
  'Glow Berry Batch': '/images/glow-berry.png',
  'Lumina Extract': '/images/bio-lumina-fruit.svg',
  'Nano Spores': '/images/nano-orchid.svg',
  'Void Essence': '/images/void-melon.svg',
};

interface MarketSystemProps {
  inventory: Record<string, number>;
  onSell: (resource: string, amount: number, totalPrice: number) => void;
  userId: string;
  currentCredits: number;
  contractState: ContractState;
  onContractUpdate: (state: ContractState) => void;
  onCreditsChange: (credits: number) => void;
  onInventoryChange: (inventory: Record<string, number>) => void;
  onExpGain: (amount: number) => void;
  onNotification: (text: string, type: 'success' | 'alert' | 'info') => void;
}

const MarketSystem: React.FC<MarketSystemProps> = ({
  inventory,
  onSell,
  userId,
  currentCredits,
  contractState,
  onContractUpdate,
  onCreditsChange,
  onInventoryChange,
  onExpGain,
  onNotification
}) => {
  const { t } = useLanguage();
  const [demand, setDemand] = useState<Record<string, number>>(() => {
    const d: Record<string, number> = {};
    Object.keys(BASE_PRICES).forEach(k => d[k] = 0.8 + Math.random() * 0.4);
    return d;
  });

  const [lastDemand, setLastDemand] = useState<Record<string, number>>(demand);
  const [selectedResource, setSelectedResource] = useState<string | null>(null);
  const [isTableOpen, setIsTableOpen] = useState(false);
  const [sliderValue, setSliderValue] = useState(1);
  const tname = (key: string) => t(`crops.${key}`) || key;

  useEffect(() => {
    const interval = setInterval(() => {
      setLastDemand({ ...demand });
      setDemand(prev => {
        const next = { ...prev };
        Object.keys(next).forEach(k => {
          const drift = (1.0 - next[k]) * 0.1;
          next[k] = Math.max(0.3, Math.min(3.0, next[k] + drift + (Math.random() - 0.5) * 0.05));
        });
        return next;
      });
    }, 5000); // Hızlı borsa takibi için 5 saniyeye düşürdüm
    return () => clearInterval(interval);
  }, [demand]);

  const sellableItems = useMemo(() => Object.keys(BASE_PRICES).filter(r => (inventory[r] || 0) > 0).sort(), [inventory]);

  const handleSell = (resource: string, amount: number) => {
    const price = Math.round(BASE_PRICES[resource] * demand[resource]);
    onSell(resource, amount, price * amount);
    setDemand(prev => ({ ...prev, [resource]: Math.max(0.3, prev[resource] - 0.05) }));
    setSelectedResource(null);
    setSliderValue(1);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* EXCHANGE DASHBOARD */}
      <section className="flex flex-col gap-2 cursor-pointer group" onClick={() => setIsTableOpen(true)}>
        <div className="flex items-center justify-between px-4 py-2 bg-[#0e0e0f]/80 rounded-t-lg border-x border-t border-[#00f3ff]/20 backdrop-blur-md group-hover:bg-[#00f3ff]/5 transition-colors">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#00f3ff] animate-pulse" />
            <span className="font-mono text-[10px] text-[#00f3ff] font-bold uppercase tracking-[0.2em]">NEON-EXCHANGE LIVE</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[8px] text-[#849495] uppercase group-hover:text-[#00f3ff] transition-colors">Detaylar için tıkla</span>
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
          </div>
        </div>

        <div className="bg-[#0a0a0b]/90 border border-[#00f3ff]/10 rounded-b-lg p-2 overflow-hidden relative group-hover:border-[#00f3ff]/30 transition-colors">
          <motion.div
            animate={{ x: [0, -1000] }}
            transition={{
              duration: 30,
              repeat: Infinity,
              ease: "linear"
            }}
            className="flex gap-4 whitespace-nowrap py-1 w-max"
          >
            {Object.keys(BASE_PRICES).map(res => {
              const d = demand[res] || 1;
              const ld = lastDemand[res] || 1;
              const price = Math.round(BASE_PRICES[res] * d);
              const isUp = d >= ld;
              return (
                <div key={res} className="flex items-center gap-2 px-3 border-r border-white/5 shrink-0">
                  <span className="font-mono text-[9px] text-[#849495] uppercase">{tname(res)}</span>
                  <span className={`font-mono text-[10px] font-bold ${isUp ? 'text-emerald-400' : 'text-red-400'}`}>
                    {price}₿
                  </span>
                  {isUp ? <ArrowUpRight className="w-3 h-3 text-emerald-400" /> : <ArrowDownRight className="w-3 h-3 text-red-400" />}
                </div>
              );
            })}
            {/* Seamless loop copy */}
            {Object.keys(BASE_PRICES).map(res => {
              const d = demand[res] || 1;
              const ld = lastDemand[res] || 1;
              const price = Math.round(BASE_PRICES[res] * d);
              const isUp = d >= ld;
              return (
                <div key={res+'-loop'} className="flex items-center gap-2 px-3 border-r border-white/5 shrink-0">
                  <span className="font-mono text-[9px] text-[#849495] uppercase">{tname(res)}</span>
                  <span className={`font-mono text-[10px] font-bold ${isUp ? 'text-emerald-400' : 'text-red-400'}`}>
                    {price}₿
                  </span>
                  {isUp ? <ArrowUpRight className="w-3 h-3 text-emerald-400" /> : <ArrowDownRight className="w-3 h-3 text-red-400" />}
                </div>
              );
            })}
          </motion.div>
          <div className="absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-[#0a0a0b] to-transparent pointer-events-none z-10" />
          <div className="absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#0a0a0b] to-transparent pointer-events-none z-10" />
        </div>
      </section>

      {/* CONTRACTS SECTION */}
      <ContractSystem
        userId={userId}
        inventory={inventory}
        currentCredits={currentCredits}
        contractState={contractState}
        onContractUpdate={onContractUpdate}
        onCreditsChange={onCreditsChange}
        onInventoryChange={onInventoryChange}
        onExpGain={onExpGain}
        onNotification={onNotification}
      />

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-[#00f3ff]/10 to-[#0088ff]/10 rounded-lg border border-[#00f3ff]/20 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <div className="w-1 h-6 bg-gradient-to-b from-[#00f3ff] to-[#0088ff] rounded-full" />
          <h3 className="font-mono text-[12px] text-[#00f3ff] uppercase tracking-wider font-bold">Envanter</h3>
          <span className="font-mono text-[10px] text-[#849495] bg-[#0e0e0f]/60 px-2 py-1 rounded border border-white/5">
            {sellableItems.length} Kalem
          </span>
        </div>
      </div>

      {/* Market Grid */}
      <div className="grid grid-cols-2 gap-3">
        {sellableItems.length === 0 ? (
          <div className="col-span-2 glass-panel rounded-xl p-8 text-center border-dashed border-white/10">
            <p className="text-xs text-[#b9cacb]/60">{t('market.nothingToSell') || 'Satılacak ürün yok.'}</p>
          </div>
        ) : (
          sellableItems.map(resource => {
            const d = demand[resource] || 1;
            const ld = lastDemand[resource] || 1;
            const price = Math.round(BASE_PRICES[resource] * d);
            const demandPct = Math.round(d * 100);
            const owned = inventory[resource] || 0;
            const isUp = d >= ld;
            const img = RESOURCE_IMAGES[resource];

            return (
              <button key={resource}
                onClick={() => { setSelectedResource(resource); setSliderValue(1); }}
                className={`relative overflow-hidden rounded-xl transition-all cursor-pointer active:scale-[0.98] border text-left ${
                  'border-[#00f3ff]/30 hover:border-[#00f3ff]/60 hover:shadow-[0_0_16px_rgba(0,243,255,0.2)]'
                } bg-gradient-to-br from-[#0e0e0f] to-[#0a0a0b] p-3`}>

                {/* Neon glow for sellable items */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#00f3ff]/5 via-transparent to-[#0088ff]/5 pointer-events-none" />

                {/* Demand badge */}
                <div className="absolute top-2 right-2 flex items-center gap-1 bg-[#0e0e0f]/80 px-2 py-1 rounded-lg border border-white/5 backdrop-blur-sm z-10">
                  <span className={`font-mono text-[8px] font-bold ${demandPct > 110 ? 'text-emerald-400' : demandPct < 90 ? 'text-red-400' : 'text-yellow-400'}`}>
                    %{demandPct}
                  </span>
                  {isUp ? <TrendingUp className="w-2.5 h-2.5 text-emerald-400" /> : <TrendingDown className="w-2.5 h-2.5 text-red-400" />}
                </div>

                {/* Title */}
                <h4 className="font-mono text-[11px] text-[#00f3ff] font-bold mb-3 pr-12 uppercase tracking-wider truncate">{tname(resource)}</h4>

                {/* Content */}
                <div className="flex items-start gap-3">
                  <div className="w-16 h-16 rounded-lg flex-shrink-0 relative overflow-hidden border border-white/10 bg-[#0e0e0f]/60">
                    {img ? (
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[24px] text-[#3a494b]">📦</div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[8px] text-[#b9cacb]">Fiyat</span>
                      <span className="font-mono text-[12px] font-bold text-[#00f3ff]">{price}₿</span>
                    </div>

                    <div className="flex items-center gap-1 bg-[#0e0e0f]/80 px-1.5 py-0.5 rounded border border-white/10 w-fit">
                      <Coins className="w-3 h-3 text-[#00f3ff]" />
                      <span className="font-mono text-[9px] text-[#849495]">{t('market.inventory') || 'Stok'}: </span>
                      <span className="font-mono text-[9px] font-bold text-white">{owned}</span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Market Data Table Modal */}
      <AnimatePresence>
        {isTableOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md px-4" onClick={() => setIsTableOpen(false)}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-lg bg-[#0e0e0f] rounded-2xl border border-[#00f3ff]/30 overflow-hidden shadow-[0_0_50px_rgba(0,243,255,0.15)] flex flex-col max-h-[80vh]"
            >
              {/* Modal Header */}
              <div className="p-4 bg-gradient-to-r from-[#00f3ff]/10 to-transparent border-b border-[#00f3ff]/20 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Activity className="w-5 h-5 text-[#00f3ff]" />
                  <div>
                    <h3 className="font-mono text-sm text-white font-bold uppercase">Piyasa Analiz Raporu</h3>
                    <p className="font-mono text-[8px] text-[#849495] uppercase">Anlık Veri Akışı • Tüm Ürünler</p>
                  </div>
                </div>
                <button onClick={() => setIsTableOpen(false)} className="p-2 text-white/60 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer">✕</button>
              </div>

              {/* Table Body */}
              <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
                <table className="w-full border-collapse">
                  <thead className="sticky top-0 bg-[#0e0e0f] z-10">
                    <tr className="border-b border-white/10">
                      <th className="p-2 text-left font-mono text-[9px] text-[#849495] uppercase">Ürün</th>
                      <th className="p-2 text-right font-mono text-[9px] text-[#849495] uppercase">Baz</th>
                      <th className="p-2 text-right font-mono text-[9px] text-[#849495] uppercase">Anlık</th>
                      <th className="p-2 text-right font-mono text-[9px] text-[#849495] uppercase">Talep</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.keys(BASE_PRICES).map(res => {
                      const d = demand[res] || 1;
                      const ld = lastDemand[res] || 1;
                      const price = Math.round(BASE_PRICES[res] * d);
                      const basePrice = BASE_PRICES[res];
                      const demandPct = Math.round(d * 100);
                      const isUp = d >= ld;

                      return (
                        <tr key={res} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                          <td className="p-2">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded bg-[#131314] border border-white/5 overflow-hidden flex-shrink-0">
                                {RESOURCE_IMAGES[res] ? (
                                  <img src={RESOURCE_IMAGES[res]} alt="" className="w-full h-full object-cover opacity-80" />
                                ) : <Box className="w-3 h-3 m-1.5 text-[#3a494b]" />}
                              </div>
                              <span className="font-mono text-[10px] text-[#b9cacb] truncate max-w-[100px]">{tname(res)}</span>
                            </div>
                          </td>
                          <td className="p-2 text-right font-mono text-[10px] text-[#849495]">{basePrice}₿</td>
                          <td className={`p-2 text-right font-mono text-[10px] font-bold ${isUp ? 'text-emerald-400' : 'text-red-400'}`}>
                            <div className="flex items-center justify-end gap-1">
                              {price}₿
                              {isUp ? <ArrowUpRight className="w-2.5 h-2.5" /> : <ArrowDownRight className="w-2.5 h-2.5" />}
                            </div>
                          </td>
                          <td className="p-2 text-right">
                            <span className={`font-mono text-[9px] font-bold px-1.5 py-0.5 rounded ${
                              demandPct > 110 ? 'bg-emerald-500/10 text-emerald-400' : demandPct < 90 ? 'bg-red-500/10 text-red-400' : 'bg-white/5 text-slate-300'
                            }`}>
                              %{demandPct}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Modal Footer */}
              <div className="p-4 border-t border-white/10 bg-[#0a0a0b]/80">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[8px] text-[#849495] uppercase">Sistem Güncelleme: 5s</span>
                  <button onClick={() => setIsTableOpen(false)}
                    className="px-6 py-2 bg-[#00f3ff] text-neutral-950 font-mono text-[10px] font-bold uppercase rounded-lg shadow-[0_0_15px_rgba(0,243,255,0.2)] active:scale-95 transition-all cursor-pointer">
                    Kapat
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Sell Modal */}
      <AnimatePresence>
        {selectedResource && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-4" onClick={() => setSelectedResource(null)}>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-sm bg-[#131314] rounded-2xl border border-[#00f3ff]/30 p-4 shadow-[0_0_35px_rgba(0,243,255,0.2)]"
            >
              {/* Modal Header */}
              <div className="flex items-center gap-3 mb-4">
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#0e0e0f] border border-white/10 flex-shrink-0">
                  {RESOURCE_IMAGES[selectedResource] ? (
                    <img src={RESOURCE_IMAGES[selectedResource]} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[32px] text-[#3a494b]">📦</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-mono text-sm text-white font-bold uppercase tracking-wider">{tname(selectedResource)}</h3>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="font-mono text-[10px] text-[#849495]">Satış Fiyatı</span>
                    <span className="font-mono text-[12px] font-bold text-[#00f3ff]">
                      {Math.round(BASE_PRICES[selectedResource] * (demand[selectedResource] || 1))}₿
                    </span>
                  </div>
                </div>
                <button onClick={() => setSelectedResource(null)} className="p-1.5 text-white/60 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer">✕</button>
              </div>

              {/* Modal Content */}
              <div className="flex flex-col gap-3">
                <div className="bg-[#0e0e0f]/60 rounded-xl p-3 border border-white/5">
                  <h4 className="font-mono text-[9px] text-[#849495] uppercase tracking-wider mb-2">Satılacak Miktar</h4>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-[#b9cacb]">Miktar</span>
                      <span className="font-mono text-[14px] font-bold text-[#00f3ff]">{sliderValue}</span>
                    </div>
                    <input type="range" min={1} max={inventory[selectedResource] || 1} value={sliderValue}
                      onChange={e => setSliderValue(Math.max(1, Math.min(inventory[selectedResource] || 1, Number(e.target.value))))}
                      className="w-full h-4 appearance-none bg-neutral-800 rounded-full outline-none cursor-pointer
                        [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-7 [&::-webkit-slider-thumb]:h-7 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#00f3ff] [&::-webkit-slider-thumb]:shadow-[0_0_14px_rgba(0,243,255,0.6)] [&::-webkit-slider-thumb]:cursor-pointer
                        [&::-moz-range-thumb]:w-7 [&::-moz-range-thumb]:h-7 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-[#00f3ff] [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:shadow-[0_0_14px_rgba(0,243,255,0.6)] [&::-moz-range-thumb]:cursor-pointer
                        [&::-moz-range-track]:h-4 [&::-moz-range-track]:bg-neutral-800 [&::-moz-range-track]:rounded-full"
                      style={{ background: `linear-gradient(to right, #00f3ff ${(sliderValue / (inventory[selectedResource] || 1)) * 100}%, #2a2a2c ${(sliderValue / (inventory[selectedResource] || 1)) * 100}%)` }} />
                    <div className="flex justify-between mt-1">
                      <span className="font-mono text-[8px] text-[#3a494b]">1</span>
                      <span className="font-mono text-[8px] text-[#3a494b]">{inventory[selectedResource] || 0}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-[#0e0e0f]/60 rounded-xl p-3 border border-white/5">
                  <h4 className="font-mono text-[9px] text-[#849495] uppercase tracking-wider mb-2">Toplam Kazanç</h4>
                  <div className="flex items-center gap-2">
                    <Coins className="w-3.5 h-3.5 text-[#00f3ff]" />
                    <span className="font-mono text-[10px] font-bold text-[#00f3ff]">
                      {sliderValue * Math.round(BASE_PRICES[selectedResource] * (demand[selectedResource] || 1))}₿
                    </span>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button onClick={() => setSelectedResource(null)}
                    className="flex-1 py-2.5 border border-white/10 text-[#849495] font-mono text-[10px] uppercase rounded-xl cursor-pointer active:scale-95 transition-all">
                    İptal
                  </button>
                  <button onClick={() => handleSell(selectedResource, sliderValue)}
                    className="flex-[2] py-2.5 bg-[#00f3ff] text-neutral-950 font-mono text-[10px] font-bold uppercase rounded-xl shadow-[0_0_15px_rgba(0,243,255,0.3)] hover:shadow-[0_0_20px_rgba(0,243,255,0.5)] active:scale-95 transition-all">
                    {sliderValue} ADET SAT
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MarketSystem;
