import { memo, useMemo } from 'react';
import GridExpansionTrack from './GridExpansionTrack';
import { generateGridExpansionTechs } from '../utils/research-graph-utils';

interface GridExpansionPanelProps {
  researchState: { techs: any[]; timers: { [key: string]: number } };
  onSelectRegion: (regionId: string) => void;
}

const REGIONS = [
  { id: 'humid-cave', name: '💧 Nemli Mağara' },
  { id: 'reactor-zone', name: '⚡ Reaktör Bölgesi' },
  { id: 'abandoned-lab', name: '🧪 Terk Edilmiş Lab' },
  { id: 'toxic-layer', name: '☢️ Toksik Katman' },
  { id: 'megacorp-ruins', name: '🏢 MegaCorp Kalıntıları' },
];

const GridExpansionPanel = memo(({ researchState, onSelectRegion }: GridExpansionPanelProps) => {
  const gridExpansionTechs = useMemo(() => generateGridExpansionTechs(), []);

  const getRegionProgress = (regionId: string) => {
    const regionTechs = gridExpansionTechs.filter((t) => t.id.includes(regionId));
    const completedCount = regionTechs.filter((t) => {
      const tech = researchState.techs.find((rt) => rt.id === t.id);
      return tech?.isResearched;
    }).length;

    return {
      currentLevel: completedCount,
      maxLevel: regionTechs.length,
      nextLevelCost: regionTechs[completedCount]?.baseCost || 0,
      nextLevelTime: regionTechs[completedCount] ? Math.round(regionTechs[completedCount].baseCost / 250) : 0,
      isResearching: regionTechs[completedCount] ? researchState.timers[regionTechs[completedCount].id] > 0 : false,
      researchProgress: regionTechs[completedCount]
        ? ((regionTechs[completedCount].baseCost / 250 - researchState.timers[regionTechs[completedCount].id]) /
            (regionTechs[completedCount].baseCost / 250)) *
          100
        : 0,
    };
  };

  return (
    <div className="h-40 bg-gradient-to-r from-[#0e0e0f] to-[#0a0a0b] border-t border-[#10b981]/20 p-4 flex flex-col gap-3 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="w-1 h-4 bg-gradient-to-b from-[#10b981] to-[#34d399] rounded-full" />
        <h3 className="font-mono text-[11px] text-[#10b981] uppercase tracking-wider font-bold">
          Grid Genişletme Seviyeleri
        </h3>
      </div>

      {/* Tracks Grid */}
      <div className="grid grid-cols-5 gap-2">
        {REGIONS.map((region) => {
          const progress = getRegionProgress(region.id);
          return (
            <GridExpansionTrack
              key={region.id}
              regionId={region.id}
              regionName={region.name}
              currentLevel={progress.currentLevel}
              maxLevel={progress.maxLevel}
              nextLevelCost={progress.nextLevelCost}
              isUnlocked={progress.currentLevel > 0}
              isResearching={progress.isResearching}
              researchProgress={progress.researchProgress}
              onSelect={onSelectRegion}
            />
          );
        })}
      </div>
    </div>
  );
});

GridExpansionPanel.displayName = 'GridExpansionPanel';

export default GridExpansionPanel;
