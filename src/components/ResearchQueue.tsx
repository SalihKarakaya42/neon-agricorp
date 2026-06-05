import { memo, useMemo } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, X, Play, Pause } from 'lucide-react';
import { getAllResearchTechs } from '../utils/research-graph-utils';

interface QueueItem {
  id: string;
  name: string;
  cost: number;
  time: number;
}

interface ResearchQueueProps {
  queue: string[];
  onQueueChange: (newQueue: string[]) => void;
  isAutoStart: boolean;
  onAutoStartChange: (enabled: boolean) => void;
}

// Sortable item component
const QueueItemComponent = memo(({ item, onRemove }: { item: QueueItem; onRemove: () => void }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-2 px-3 py-2 bg-[#0a0a0b] rounded-lg border border-[#00f3ff]/20 hover:border-[#00f3ff]/40 transition-all"
    >
      <button
        {...attributes}
        {...listeners}
        className="p-1 hover:bg-[#00f3ff]/10 rounded cursor-grab active:cursor-grabbing"
      >
        <GripVertical className="w-4 h-4 text-[#849495]" />
      </button>

      <div className="flex-1 min-w-0">
        <div className="font-mono text-[10px] font-bold text-white truncate">{item.name}</div>
        <div className="font-mono text-[9px] text-[#849495]">
          {item.cost}₿ • {item.time}s
        </div>
      </div>

      <button
        onClick={onRemove}
        className="p-1 hover:bg-red-500/10 rounded transition-colors"
      >
        <X className="w-4 h-4 text-[#849495] hover:text-red-400" />
      </button>
    </div>
  );
});

QueueItemComponent.displayName = 'QueueItemComponent';

const ResearchQueue = memo(
  ({ queue, onQueueChange, isAutoStart, onAutoStartChange }: ResearchQueueProps) => {
    const allTechs = useMemo(() => getAllResearchTechs(), []);

    const queueItems: QueueItem[] = useMemo(() => {
      return queue
        .map((techId) => {
          const tech = allTechs.find((t) => t.id === techId);
          return tech
            ? {
                id: techId,
                name: tech.name,
                cost: tech.baseCost,
                time: Math.round(tech.baseCost / 250),
              }
            : null;
        })
        .filter((item): item is QueueItem => item !== null);
    }, [queue, allTechs]);

    const sensors = useSensors(
      useSensor(PointerSensor),
      useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    const handleDragEnd = (event: DragEndEvent) => {
      const { active, over } = event;
      if (over && active.id !== over.id) {
        const oldIndex = queue.indexOf(active.id as string);
        const newIndex = queue.indexOf(over.id as string);
        onQueueChange(arrayMove(queue, oldIndex, newIndex));
      }
    };

    const handleRemove = (techId: string) => {
      onQueueChange(queue.filter((id) => id !== techId));
    };

    const handleClear = () => {
      onQueueChange([]);
    };

    return (
      <div className="h-40 bg-gradient-to-r from-[#0e0e0f] to-[#0a0a0b] border-t border-[#00f3ff]/20 p-4 flex flex-col gap-3 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-1 h-4 bg-gradient-to-b from-[#00f3ff] to-[#0088ff] rounded-full" />
            <h3 className="font-mono text-[11px] text-[#00f3ff] uppercase tracking-wider font-bold">
              Research Queue ({queue.length})
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onAutoStartChange(!isAutoStart)}
              className={`px-2 py-1 rounded font-mono text-[9px] uppercase tracking-wider transition-all ${
                isAutoStart
                  ? 'bg-[#00f3ff] text-neutral-950 font-bold'
                  : 'bg-[#0a0a0b] text-[#b9cacb] border border-[#00f3ff]/20 hover:border-[#00f3ff]/40'
              }`}
            >
              {isAutoStart ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            </button>

            {queue.length > 0 && (
              <button
                onClick={handleClear}
                className="px-2 py-1 rounded font-mono text-[9px] uppercase tracking-wider bg-[#0a0a0b] text-[#b9cacb] border border-[#00f3ff]/20 hover:border-red-500/40 hover:text-red-400 transition-all"
              >
                Temizle
              </button>
            )}
          </div>
        </div>

        {/* Queue List */}
        {queue.length > 0 ? (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={queue} strategy={verticalListSortingStrategy}>
              <div className="flex-1 overflow-y-auto flex flex-col gap-2">
                {queueItems.map((item, index) => (
                  <div key={item.id} className="flex items-center gap-2">
                    <div className="font-mono text-[9px] text-[#849495] w-5 text-center">{index + 1}.</div>
                    <div className="flex-1">
                      <QueueItemComponent item={item} onRemove={() => handleRemove(item.id)} />
                    </div>
                  </div>
                ))}
              </div>
            </SortableContext>
          </DndContext>
        ) : (
          <div className="flex-1 flex items-center justify-center text-center">
            <div>
              <p className="font-mono text-[10px] text-[#849495]">Sıra boş</p>
              <p className="font-mono text-[9px] text-[#3a494b] mt-1">Araştırma eklemek için detay panelini kullanın</p>
            </div>
          </div>
        )}
      </div>
    );
  }
);

ResearchQueue.displayName = 'ResearchQueue';

export default ResearchQueue;
