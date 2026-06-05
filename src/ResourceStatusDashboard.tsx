import { motion } from 'motion/react';
import { Droplet, Zap, AlertTriangle, ChevronRight, ChevronLeft } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useLanguage } from './i18n';

interface ResourceStatusDashboardProps {
  currentWater: number;
  maxWater: number;
  currentEnergy: number;
  maxEnergy: number;
  waterPerSec: number;
  energyPerSec: number;
  radiationLevel: number;
  fertilizer: number;
  inventory: Record<string, number>;
  isOpen: boolean;
  onToggle: (open: boolean) => void;
}

function getResourceLevel(current: number, max: number): { level: number; label: string; color: string; bgColor: string; icon: string } {
  const pct = max > 0 ? current / max : 0;
  if (pct >= 0.75) return { level: 1, label: 'İYİ', color: 'text-emerald-400', bgColor: 'from-emerald-500/20 to-emerald-600/10', icon: '🟢' };
  if (pct >= 0.50) return { level: 2, label: 'ORTA', color: 'text-yellow-400', bgColor: 'from-yellow-500/20 to-yellow-600/10', icon: '🟡' };
  if (pct >= 0.25) return { level: 3, label: 'KÖTÜ', color: 'text-orange-400', bgColor: 'from-orange-500/20 to-orange-600/10', icon: '🟠' };
  return { level: 4, label: 'KRİTİK', color: 'text-red-400', bgColor: 'from-red-500/20 to-red-600/10', icon: '🔴' };
}

function getGrowthMultiplier(level: number): number {
  const multipliers = { 1: 1.0, 2: 1.25, 3: 1.5, 4: 2.0 };
  return multipliers[level as keyof typeof multipliers] || 1.0;
}

function getGrowthSpeedLabel(multiplier: number): string {
  const pct = Math.round((multiplier - 1) * 100);
  return `%${pct} Hızlı`;
}

const ResourceStatusDashboard: React.FC<ResourceStatusDashboardProps> = ({
  currentWater, maxWater, currentEnergy, maxEnergy,
  waterPerSec, energyPerSec, radiationLevel, fertilizer,
  inventory, isOpen, onToggle
}) => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'resources' | 'inventory'>('resources');
  const sidebarRef = useRef<HTMLDivElement>(null);

  // Dış tıklama için event listener
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sidebarRef.current && !sidebarRef.current.contains(event.target as Node)) {
        // Toggle butonuna tıklanmadıysa kapat
        const toggleButton = document.querySelector('[data-sidebar-toggle]');
        if (toggleButton && !toggleButton.contains(event.target as Node)) {
          onToggle(false);
        }
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen, onToggle]);

  const waterLevel = getResourceLevel(currentWater, maxWater);
  const energyLevel = getResourceLevel(currentEnergy, maxEnergy);

  const waterPct = Math.min(100, (currentWater / maxWater) * 100);
  const energyPct = Math.min(100, (currentEnergy / maxEnergy) * 100);

  const radiationStatus = radiationLevel > 70 ? 'ÇOK YÜKSEK' : radiationLevel > 40 ? 'YÜKSEK' : 'NORMAL';
  const radiationColor = radiationLevel > 70 ? 'text-red-400' : radiationLevel > 40 ? 'text-orange-400' : 'text-green-400';

  const growthMultiplier = Math.max(getGrowthMultiplier(waterLevel.level), getGrowthMultiplier(energyLevel.level));
  const radiationMod = radiationLevel > 70 ? 0.5 : radiationLevel > 40 ? 0.8 : 1.2;
  const fertilizeMod = fertilizer > 0 ? 1.3 : 1.0;
  const totalGrowthMod = growthMultiplier * radiationMod * fertilizeMod;
  const growthSpeedLabel = getGrowthSpeedLabel(totalGrowthMod);

  const tname = (key: string) => t(`crops.${key}`) || key;

  const imgMap: Record<string, string> = {
    'Raw Lettuce': '/images/hydro-lettuce.png',
    'Raw Starch': '/images/rad-potato.png',
    'Raw Flour Base': '/images/synthetic-wheat.png',
    'Raw Paste': '/images/neon-tomato.png',
    'Glow Berry Batch': '/images/glow-berry.png',
    'Lumina Extract': '/images/bio-lumina-fruit.svg',
    'Nano Spores': '/images/nano-orchid.svg',
    'Void Essence': '/images/void-melon.svg',
  };

  const totalItems = Object.keys(inventory).length;

  return (
    <>
      {/* Sidebar Panel */}
      <motion.div
        ref={sidebarRef}
        initial={{ x: -400 }}
        animate={{ x: isOpen ? 0 : -400 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="fixed left-0 top-20 w-96 z-40 glass-panel rounded-r-2xl border-r border-[#00f3ff]/20 shadow-[8px_0_32px_rgba(0,243,255,0.1)] overflow-hidden flex flex-col max-h-[calc(100vh-80px)]"
      >
        {/* Tab Buttons */}
        <div className="flex gap-2 p-4 border-b border-white/5">
          <button
            onClick={() => setActiveTab('resources')}
            className={`flex-1 py-2 px-3 rounded-lg font-mono text-[10px] font-bold uppercase transition-all ${
              activeTab === 'resources'
                ? 'bg-[#00f3ff] text-[#0e0e0f]'
                : 'bg-[#0e0e0f]/40 text-[#00f3ff] border border-white/5 hover:bg-[#0e0e0f]/60'
            }`}
          >
            Kaynak
          </button>
          <button
            onClick={() => setActiveTab('inventory')}
            className={`flex-1 py-2 px-3 rounded-lg font-mono text-[10px] font-bold uppercase transition-all ${
              activeTab === 'inventory'
                ? 'bg-[#00f3ff] text-[#0e0e0f]'
                : 'bg-[#0e0e0f]/40 text-[#00f3ff] border border-white/5 hover:bg-[#0e0e0f]/60'
            }`}
          >
            Depo ({totalItems})
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {/* Resources Tab */}
          {activeTab === 'resources' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-3"
            >
              {/* Grid Layout: 2 Kaynak + Durum */}
              <div className="grid grid-cols-2 gap-2">
                {/* Su Kartı */}
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className={`bg-gradient-to-br ${waterLevel.bgColor} rounded-lg p-2.5 border border-blue-500/30 backdrop-blur-sm`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-1.5">
                      <Droplet className="w-3.5 h-3.5 text-blue-400" />
                      <span className="font-mono text-[8px] text-[#b9cacb] uppercase">Su</span>
                    </div>
                    <span className={`font-mono text-[9px] font-bold ${waterLevel.color}`}>{waterLevel.icon} {waterLevel.label}</span>
                  </div>

                  {/* Progress Bar */}
                  <div className="bg-[#0e0e0f]/60 rounded-full h-1 mb-1.5 overflow-hidden border border-blue-500/20">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${waterPct}%` }}
                      transition={{ duration: 0.6 }}
                      className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 shadow-[0_0_8px_rgba(96,165,250,0.5)]"
                    />
                  </div>

                  {/* Değerler */}
                  <div className="flex items-center justify-between text-[7px] font-mono">
                    <span className="text-[#849495]">{Math.floor(currentWater)} / {maxWater}</span>
                    <span className={`font-bold ${waterPerSec >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {waterPerSec >= 0 ? '↑' : '↓'} {Math.abs(waterPerSec).toFixed(1)}/s
                    </span>
                  </div>
                </motion.div>

                {/* Enerji Kartı */}
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className={`bg-gradient-to-br ${energyLevel.bgColor} rounded-lg p-2.5 border border-yellow-500/30 backdrop-blur-sm`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-yellow-400" />
                      <span className="font-mono text-[8px] text-[#b9cacb] uppercase">Enerji</span>
                    </div>
                    <span className={`font-mono text-[9px] font-bold ${energyLevel.color}`}>{energyLevel.icon} {energyLevel.label}</span>
                  </div>

                  {/* Progress Bar */}
                  <div className="bg-[#0e0e0f]/60 rounded-full h-1 mb-1.5 overflow-hidden border border-yellow-500/20">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${energyPct}%` }}
                      transition={{ duration: 0.6 }}
                      className="h-full bg-gradient-to-r from-yellow-500 to-orange-400 shadow-[0_0_8px_rgba(234,179,8,0.5)]"
                    />
                  </div>

                  {/* Değerler */}
                  <div className="flex items-center justify-between text-[7px] font-mono">
                    <span className="text-[#849495]">{Math.round((currentEnergy / maxEnergy) * 100)}%</span>
                    <span className={`font-bold ${energyPerSec >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {energyPerSec >= 0 ? '↑' : '↓'} {Math.abs(energyPerSec).toFixed(1)}/s
                    </span>
                  </div>
                </motion.div>
              </div>

              {/* Durum Göstergeleri */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/5">
                {/* Radyasyon */}
                <div className="bg-[#0e0e0f]/40 rounded-lg p-2">
                  <div className="text-[7px] text-[#849495] uppercase mb-1 font-bold">Radyasyon</div>
                  <div className={`font-mono text-[10px] font-bold ${radiationColor}`}>
                    {Math.round(radiationLevel)}
                  </div>
                  <div className={`text-[7px] ${radiationColor} uppercase tracking-wider font-semibold`}>{radiationStatus}</div>
                </div>

                {/* Gübre */}
                <div className="bg-[#0e0e0f]/40 rounded-lg p-2">
                  <div className="text-[7px] text-[#849495] uppercase mb-1 font-bold">Gübre</div>
                  <div className={`font-mono text-[10px] font-bold ${fertilizer > 0 ? 'text-emerald-400' : 'text-[#849495]'}`}>
                    {fertilizer}
                  </div>
                  <div className="text-[7px] text-[#849495] font-semibold">{fertilizer > 0 ? '✓ Aktif' : '— Yok'}</div>
                </div>

                {/* Büyüme Hızı */}
                <div className="bg-[#0e0e0f]/40 rounded-lg p-2">
                  <div className="text-[7px] text-[#849495] uppercase mb-1 font-bold">Büyüme</div>
                  <div className={`font-mono text-[10px] font-bold ${totalGrowthMod < 0.8 ? 'text-red-400' : totalGrowthMod < 1.0 ? 'text-orange-400' : 'text-emerald-400'}`}>
                    {growthSpeedLabel}
                  </div>
                  <div className="text-[7px] text-[#849495] font-semibold">×{totalGrowthMod.toFixed(2)}</div>
                </div>
              </div>

              {/* Uyarı Mesajları */}
              {(waterLevel.level === 4 || energyLevel.level === 4) && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-2 pt-2 border-t border-red-500/30 flex items-start gap-2"
                >
                  <AlertTriangle className="w-3 h-3 text-red-400 flex-shrink-0 mt-0.5" />
                  <div className="text-[7px] text-red-300 font-semibold">
                    {waterLevel.level === 4 && energyLevel.level === 4
                      ? 'KRİTİK: Su ve enerji çok düşük! Tüketimi azalt.'
                      : waterLevel.level === 4
                      ? 'KRİTİK: Su seviyesi kritik! Yeni ürün ekilemez.'
                      : 'KRİTİK: Enerji seviyesi kritik! Fabrika durabilir.'}
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* Inventory Tab */}
          {activeTab === 'inventory' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-3"
            >
              {totalItems === 0 ? (
                <p className="font-mono text-[10px] text-[#849495] text-center py-8">Depo boş</p>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {Object.entries(inventory)
                    .sort(([, a], [, b]) => b - a)
                    .map(([res, qty]) => (
                      <div key={res} className="relative group">
                        {/* Ürün Kartı */}
                        <div className="relative w-full aspect-square rounded-lg overflow-hidden border border-white/10 hover:border-[#00f3ff]/50 transition-all hover:shadow-[0_0_12px_rgba(0,243,255,0.3)]">
                          {/* Ürün Resmi - Full Grid */}
                          {imgMap[res] ? (
                            <img src={imgMap[res]} alt="" loading="lazy" decoding="async" draggable={false} className="w-full h-full object-cover user-asset" />
                          ) : (
                            <div className="w-full h-full bg-[#0e0e0f] flex items-center justify-center text-3xl">📦</div>
                          )}

                          {/* Overlay Gradient */}
                          <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e0f] via-[#0e0e0f]/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                          {/* Adet Badge - Üst Sağ */}
                          <div className="absolute top-1 right-1 bg-[#00f3ff] text-[#0e0e0f] rounded-full w-6 h-6 flex items-center justify-center border border-[#00f3ff]/50 shadow-[0_0_8px_rgba(0,243,255,0.4)]">
                            <span className="font-mono text-[10px] font-bold">{qty}</span>
                          </div>

                          {/* Ürün Adı - Alt Kısım */}
                          <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-[#0e0e0f] to-[#0e0e0f]/60">
                            <span className="font-mono text-[8px] text-[#00f3ff] font-bold uppercase tracking-wider line-clamp-2 block">
                              {tname(res)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Toggle Button */}
      <motion.button
        data-sidebar-toggle
        onClick={() => onToggle(!isOpen)}
        className="fixed left-0 top-20 z-50 bg-gradient-to-r from-[#00f3ff] to-[#0088ff] hover:from-[#00f3ff]/80 hover:to-[#0088ff]/80 text-[#0e0e0f] p-3 rounded-r-xl shadow-[4px_0_16px_rgba(0,243,255,0.3)] transition-all active:scale-95"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {isOpen ? (
          <ChevronLeft className="w-5 h-5" />
        ) : (
          <ChevronRight className="w-5 h-5" />
        )}
      </motion.button>
    </>
  );
};

export default ResourceStatusDashboard;
