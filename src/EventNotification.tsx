import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from './i18n';

interface EventNotificationProps {
  eventName: string;
  description: string;
  isBeneficial: boolean;
  onClose: () => void;
  onNavigate: () => void;
}

const EventNotification: React.FC<EventNotificationProps> = ({ eventName, description, isBeneficial, onClose, onNavigate }) => {
  const { t } = useLanguage();
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    timerRef.current = setTimeout(onClose, 3000);
    return () => clearTimeout(timerRef.current);
  }, []);

  const borderColor = isBeneficial ? 'border-emerald-500/30' : 'border-amber-500/30';
  const badgeBg = isBeneficial ? 'from-emerald-500/20 to-emerald-600/20 border-emerald-500/30' : 'from-amber-500/20 to-amber-600/20 border-amber-500/30';
  const textColor = isBeneficial ? 'text-emerald-400' : 'text-amber-400';
  const barFrom = isBeneficial ? 'from-emerald-400' : 'from-amber-400';
  const barTo = isBeneficial ? 'to-emerald-600' : 'to-amber-600';
  const icon = isBeneficial ? '💎' : '⚠️';

  return (
    <div className="fixed top-24 left-4 right-4 z-[200] flex justify-center" style={{ animation: 'slideDown 0.3s ease-out' }}>
      <div
        onClick={onNavigate}
        className={`relative overflow-hidden rounded-xl border ${borderColor} bg-gradient-to-br from-[#0e0e0f]/95 to-[#0a0a0b]/95 backdrop-blur-xl p-4 cursor-pointer max-w-sm w-full group transition-all hover:scale-[1.02] active:scale-[0.98]`}
        style={{ boxShadow: isBeneficial ? '0 0 30px rgba(52,211,153,0.15)' : '0 0 30px rgba(245,158,11,0.15)' }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-[#00f3ff]/5 via-transparent to-[#0088ff]/5 pointer-events-none" />
        <div className="relative flex items-start gap-3">
          <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${badgeBg} border flex items-center justify-center flex-shrink-0`}>
            <span className="text-lg">{icon}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className={`font-mono text-[11px] ${textColor} font-bold uppercase tracking-wider`}>{eventName}</p>
            <p className="text-[10px] text-[#b9cacb]/80 mt-0.5">{description}</p>
            <p className="text-[8px] text-[#849495] mt-1">{t('notification.clickToView')}</p>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); onClose(); }}
            className="w-6 h-6 rounded-full bg-white/5 hover:bg-white/20 flex items-center justify-center flex-shrink-0 transition-colors"
          >
            <X className="w-3 h-3 text-[#849495]" />
          </button>
        </div>
        <div className="relative mt-2 h-[2px] bg-white/5 rounded-full overflow-hidden">
          <div
            className={`h-full bg-gradient-to-r ${barFrom} ${barTo} rounded-full`}
            style={{ animation: 'shrink 3s linear forwards' }}
          />
        </div>
      </div>
    </div>
  );
};

export default EventNotification;
