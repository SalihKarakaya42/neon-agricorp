import { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { motion } from 'motion/react';
import { ResearchNode, CATEGORY_COLORS, CATEGORY_ICONS } from '../types/research-types';
import { CheckCircle2, Clock, Lock } from 'lucide-react';

interface ResearchGraphNodeProps {
  data: {
    label: string;
    node: ResearchNode;
    isHighlighted: boolean;
    isSelected: boolean;
    isHovered: boolean;
    onNodeClick: (nodeId: string) => void;
    onNodeHover: (nodeId: string | null) => void;
  };
}

const ResearchGraphNode = memo(({ data }: ResearchGraphNodeProps) => {
  const { node, isSelected, isHovered, onNodeClick, onNodeHover } = data;
  const categoryColor = CATEGORY_COLORS[node.category];
  const categoryIcon = CATEGORY_ICONS[node.category];

  // Status rengi ve ikonu
  const getStatusStyle = () => {
    switch (node.status) {
      case 'locked':
        return {
          borderColor: '#849495',
          bgColor: '#0a0a0b',
          textColor: '#3a494b',
          icon: <Lock className="w-3 h-3" />,
        };
      case 'available':
        return {
          borderColor: categoryColor,
          bgColor: '#0a0a0b',
          textColor: '#b9cacb',
          icon: <div className="w-3 h-3 rounded-full bg-current" />,
        };
      case 'in-progress':
        return {
          borderColor: categoryColor,
          bgColor: '#0a0a0b',
          textColor: '#facc15',
          icon: <Clock className="w-3 h-3 animate-spin" />,
        };
      case 'completed':
        return {
          borderColor: '#10b981',
          bgColor: '#0a0a0b',
          textColor: '#10b981',
          icon: <CheckCircle2 className="w-3 h-3" />,
        };
    }
  };

  const statusStyle = getStatusStyle();

  // Animation variants
  const containerVariants = {
    initial: { opacity: 0, scale: 0.8 },
    animate: { opacity: 1, scale: 1, transition: { duration: 0.3 } },
    exit: { opacity: 0, scale: 0.8, transition: { duration: 0.2 } },
  };

  const pulseVariants = {
    animate: node.status === 'in-progress' ? { scale: [1, 1.05, 1], transition: { duration: 2, repeat: Infinity } } : {},
  };

  const glowVariants = {
    animate:
      node.status === 'completed'
        ? {
            boxShadow: [
              `0 0 10px ${categoryColor}40`,
              `0 0 20px ${categoryColor}80`,
              `0 0 10px ${categoryColor}40`,
            ],
            transition: { duration: 1.5, repeat: Infinity },
          }
        : {},
  };

  return (
    <motion.div
      onClick={() => onNodeClick(node.id)}
      onMouseEnter={() => onNodeHover(node.id)}
      onMouseLeave={() => onNodeHover(null)}
      className="cursor-pointer"
      variants={containerVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{
        filter: isSelected ? `drop-shadow(0 0 20px ${categoryColor})` : isHovered ? `drop-shadow(0 0 15px ${categoryColor})` : 'none',
      }}
    >
      <motion.div
        className="w-36 px-3 py-2 rounded-lg border-2 backdrop-blur-sm transition-all duration-300"
        variants={pulseVariants}
        animate="animate"
        style={{
          borderColor: statusStyle.borderColor,
          backgroundColor: statusStyle.bgColor,
          boxShadow:
            isSelected || isHovered
              ? `0 0 20px ${categoryColor}40, inset 0 0 10px ${categoryColor}20`
              : `inset 0 0 5px ${categoryColor}10`,
        }}
      >
        {/* Header: Icon + Status */}
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs">{categoryIcon}</span>
          <motion.div
            style={{ color: statusStyle.textColor }}
            className="transition-colors duration-300"
            animate={glowVariants.animate}
          >
            {statusStyle.icon}
          </motion.div>
        </div>

        {/* Name */}
        <div className="font-mono text-[10px] font-bold text-white truncate mb-1 leading-tight">
          {node.name}
        </div>

        {/* Time */}
        <div className="font-mono text-[9px] text-[#849495]">
          {node.time}s
        </div>

        {/* Status Badge */}
        <div className="mt-1 pt-1 border-t border-[#00f3ff]/10">
          <span
            className="font-mono text-[8px] uppercase tracking-wider font-bold"
            style={{ color: statusStyle.textColor }}
          >
            {node.status === 'locked' && 'Kilitli'}
            {node.status === 'available' && 'Mevcut'}
            {node.status === 'in-progress' && 'Araştırılıyor'}
            {node.status === 'completed' && 'Tamamlandı'}
          </span>
        </div>
      </motion.div>

      {/* React Flow Handles */}
      <Handle type="target" position={Position.Left} style={{ background: categoryColor, opacity: 0.5 }} />
      <Handle type="source" position={Position.Right} style={{ background: categoryColor, opacity: 0.5 }} />
    </motion.div>
  );
});

ResearchGraphNode.displayName = 'ResearchGraphNode';

export default ResearchGraphNode;
