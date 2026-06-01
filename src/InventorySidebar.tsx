import { motion } from 'motion/react';
import { Package, ChevronDown, ChevronUp, ChevronLeft } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from './i18n';

interface InventorySidebarProps {
  inventory: Record<string, number>;
  isResourceOpen: boolean;
  onResourceToggle: (open: boolean) => void;
}

const InventorySidebar: React.FC<InventorySidebarProps> = ({ inventory, isResourceOpen, onResourceToggle }) => {
  const { t } = useLanguage();
  const [isExpanded, setIsExpanded] = useState(true);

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
    <motion.div
      initial={{ x: -400 }}
      animate={{ x: 0 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="fixed left-0 top-[calc(80px+280px)] h-auto max-h-[calc(100vh-360px)] w-96 z-40 glass-panel rounded-r-2xl border-r border-[#00f3ff]/20 shadow-[8px_0_32px_rgba(0,243,255,0.1)] overflow-hidden"
    >
      <div className="p-4 flex flex-col gap-3">
        {/* Başlık - Tıklanabilir */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full flex items-center justify-between gap-2 hover:opacity-80 transition-opacity cursor-pointer active:scale-95"
        >
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-[#00f3ff]" />
            <h3 className="font-mono text-[12px] text-[#00f3ff] font-bold uppercase tracking-widest">Depo</h3>
            <span className="font-mono text-[9px] text-[#849495]">({totalItems})</span>
          </div>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4 text-[#00f3ff]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#00f3ff]" />
          )}
        </button>

        {/* İçerik - Animasyonlu */}
        <motion.div
          initial={false}
          animate={{ height: isExpanded ? 'auto' : 0, opacity: isExpanded ? 1 : 0 }}
          transition={{ duration: 0.3 }}
          className="overflow-hidden"
        >
          {totalItems === 0 ? (
            <p className="font-mono text-[10px] text-[#849495] text-center py-4">Depo boş</p>
          ) : (
            <div className="flex flex-col gap-2 max-h-96 overflow-y-auto">
              {Object.entries(inventory)
                .sort(([, a], [, b]) => b - a)
                .map(([res, qty]) => (
                  <div key={res} className="flex items-center gap-2.5 p-2 bg-[#0e0e0f]/40 rounded-lg border border-white/5 hover:border-[#00f3ff]/30 transition-colors">
                    {imgMap[res] ? (
                      <img src={imgMap[res]} alt="" className="w-8 h-8 rounded object-cover flex-shrink-0" />
                    ) : (
                      <div className="w-8 h-8 rounded bg-[#0e0e0f] flex items-center justify-center text-[12px] flex-shrink-0">📦</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <span className="font-mono text-[9px] text-white/80 truncate block">{tname(res)}</span>
                    </div>
                    <span className="font-mono text-[10px] text-[#00f3ff] font-bold flex-shrink-0">{qty}</span>
                  </div>
                ))}
            </div>
          )}
        </motion.div>

        {/* Kaynak Durumunu Kapat Butonu */}
        {isResourceOpen && (
          <motion.button
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onClick={() => onResourceToggle(false)}
            className="w-full mt-2 pt-3 border-t border-white/5 flex items-center justify-center gap-2 py-2 px-3 bg-[#0e0e0f]/40 hover:bg-[#0e0e0f]/60 rounded-lg border border-white/5 transition-all active:scale-95 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 text-[#00f3ff]" />
            <span className="font-mono text-[9px] text-[#00f3ff] font-bold uppercase">Kapat</span>
          </motion.button>
        )}
      </div>
    </motion.div>
  );
};

export default InventorySidebar;
