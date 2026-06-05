import { memo } from 'react';
import { ChevronRight, Lock } from 'lucide-react';

interface GridExpansionTrackProps {
  regionId: string;
  regionName: string;
  currentLevel: number;
  maxLevel: number;
  nextLevelCost: number;
  isUnlocked: boolean;
  isResearching: boolean;
  researchProgress: number;
  onSelect: (regionId: string) => void;
}

const GridExpansionTrack = memo(
  ({
    regionId,
    regionName,
    currentLevel,
    maxLevel,
    nextLevelCost,
    isUnlocked,
    isResearching,
    researchProgress,
    onSelect,
  }: GridExpansionTrackProps) => {
    const progressPercent = (currentLevel / maxLevel) * 100;

    return (
      <div
        onClick={() => onSelect(regionId)}
        className="p-3 rounded-lg border border-[#10b981]/30 bg-gradient-to-r from-[#0a0a0b] to-[#0e0e0f] hover:border-[#10b981]/60 transition-all cursor-pointer group"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-[#10b981]" />
            <h4 className="font-mono text-[11px] font-bold text-white">{regionName}</h4>
          </div>
          <ChevronRight className="w-3 h-3 text-[#849495] group-hover:text-[#10b981] transition-colors" />
        </div>

        {/* Level Display */}
        <div className="flex items-center gap-2 mb-2">
          <div className="font-mono text-[10px] text-[#b9cacb]">
            Lv{currentLevel}/{maxLevel}
          </div>
          <div className="flex-1 flex gap-0.5">
            {Array.from({ length: maxLevel }).map((_, i) => (
              <div
                key={i}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  i < currentLevel ? 'bg-[#10b981]' : 'bg-[#3a494b]'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-1.5 bg-[#0a0a0b] rounded-full border border-[#10b981]/20 overflow-hidden mb-2">
          <div
            className="h-full bg-gradient-to-r from-[#10b981] to-[#34d399] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Info */}
        <div className="flex items-center justify-between text-[9px]">
          <div className="text-[#849495]">
            {isResearching ? (
              <span className="text-[#facc15]">⟳ {Math.round(researchProgress)}%</span>
            ) : currentLevel >= maxLevel ? (
              <span className="text-[#10b981]">✓ Maksimum</span>
            ) : (
              <span>Sonraki: {nextLevelCost}₿</span>
            )}
          </div>
          {!isUnlocked && <Lock className="w-3 h-3 text-[#849495]" />}
        </div>
      </div>
    );
  }
);

GridExpansionTrack.displayName = 'GridExpansionTrack';

export default GridExpansionTrack;
