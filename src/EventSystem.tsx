import { useLanguage } from './i18n';

interface EventSystemProps {
  currentEvent: { name: string; desc: string; duration: number } | null;
}

const EventSystem: React.FC<EventSystemProps> = ({ currentEvent }) => {
  const { t } = useLanguage();
  const tname = (key: string) => t(`events.${key}`) || key;
  const tdesc = (key: string) => t(key) || key;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-[#00f3ff]/10 to-[#0088ff]/10 rounded-lg border border-[#00f3ff]/20 backdrop-blur-sm">
        <div className="w-1 h-6 bg-gradient-to-b from-[#00f3ff] to-[#0088ff] rounded-full" />
        <h3 className="font-mono text-[12px] text-[#00f3ff] uppercase tracking-wider font-bold">{t('event.title')}</h3>
      </div>

      <div className="relative overflow-hidden rounded-xl border border-[#00f3ff]/20 bg-gradient-to-br from-[#0e0e0f] to-[#0a0a0b] p-4">
        <div className="absolute inset-0 bg-gradient-to-br from-[#00f3ff]/5 via-transparent to-[#0088ff]/5 pointer-events-none" />
        {currentEvent ? (
          <div className="relative border border-amber-500/30 bg-amber-950/20 rounded-lg p-3">
            <div className="flex items-center gap-2">
              <span className="text-base">⚠️</span>
              <div>
                <p className="text-xs font-bold text-amber-400">{tname(currentEvent.name)}</p>
                <p className="text-[10px] text-[#b9cacb]/90 mt-0.5">{tdesc(currentEvent.desc)}</p>
              </div>
            </div>
            <p className="text-[10px] font-mono text-[#b9cacb]/70 mt-2 ml-7">{currentEvent.duration}{t('event.left')}</p>
          </div>
        ) : (
          <p className="relative text-xs text-[#b9cacb]/60 text-center py-2">{t('event.idle')}</p>
        )}
      </div>
    </div>
  );
};

export default EventSystem;
