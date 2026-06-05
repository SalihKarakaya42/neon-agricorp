import { useMemo, useEffect, useCallback } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { ResearchNode, ResearchEdge, CATEGORY_COLORS } from '../types/research-types';
import { calculateDagreLayout, getHighlightPath } from '../utils/research-graph-utils';
import ResearchGraphNode from './ResearchGraphNode';

// NodeTypes'ı component dışında tanımla (React Flow hatası düzeltmek için)
const nodeTypes = {
  researchNode: ResearchGraphNode,
};

interface ResearchGraphCanvasProps {
  nodes: ResearchNode[];
  edges: ResearchEdge[];
  selectedNodeId: string | null;
  selectedCategory: string;
  hoveredNodeId: string | null;
  onNodeClick: (nodeId: string) => void;
  onNodeHover: (nodeId: string | null) => void;
}

const ResearchGraphCanvas: React.FC<ResearchGraphCanvasProps> = ({
  nodes,
  edges,
  selectedNodeId,
  selectedCategory,
  hoveredNodeId,
  onNodeClick,
  onNodeHover,
}) => {
  // Dagre layout hesapla
  const positions = useMemo(() => calculateDagreLayout(nodes, edges), [nodes, edges]);

  // Vurgulama yolu hesapla
  const highlightedPath = useMemo(() => {
    if (!selectedNodeId) return [];
    return getHighlightPath(selectedNodeId, nodes);
  }, [selectedNodeId, nodes]);

  // Callback'leri memo'la
  const memoizedOnNodeClick = useCallback(onNodeClick, [onNodeClick]);
  const memoizedOnNodeHover = useCallback(onNodeHover, [onNodeHover]);

  // React Flow nodes oluştur
  const rfNodes: Node[] = useMemo(() => {
    return nodes
      .filter((node) => selectedCategory === 'All' || node.category === selectedCategory)
      .map((node) => {
        const pos = positions[node.id] || { x: 0, y: 0 };
        const isHighlighted = highlightedPath.includes(node.id);
        const isSelected = selectedNodeId === node.id;
        const isHovered = hoveredNodeId === node.id;

        return {
          id: node.id,
          data: {
            label: node.name,
            node,
            isHighlighted,
            isSelected,
            isHovered,
            onNodeClick: memoizedOnNodeClick,
            onNodeHover: memoizedOnNodeHover,
          },
          position: pos,
          type: 'researchNode',
          style: {
            opacity: highlightedPath.length > 0 && !isHighlighted ? 0.25 : 1,
            transition: 'opacity 0.3s ease',
          },
        };
      });
  }, [nodes, positions, selectedCategory, highlightedPath, selectedNodeId, hoveredNodeId, memoizedOnNodeClick, memoizedOnNodeHover]);

  // React Flow edges oluştur (animasyonlarla)
  const rfEdges: Edge[] = useMemo(() => {
    return edges
      .filter((edge) => {
        const sourceNode = nodes.find((n) => n.id === edge.source);
        const targetNode = nodes.find((n) => n.id === edge.target);
        return (
          (selectedCategory === 'All' || sourceNode?.category === selectedCategory || targetNode?.category === selectedCategory)
        );
      })
      .map((edge) => {
        const sourceNode = nodes.find((n) => n.id === edge.source);
        const isHighlighted = highlightedPath.includes(edge.source) && highlightedPath.includes(edge.target);

        return {
          id: edge.id,
          source: edge.source,
          target: edge.target,
          animated: sourceNode?.status === 'in-progress' || isHighlighted,
          style: {
            stroke: sourceNode ? CATEGORY_COLORS[sourceNode.category] : '#00f3ff',
            strokeWidth: isHighlighted ? 3 : 2,
            opacity: highlightedPath.length > 0 && !isHighlighted ? 0.15 : 0.6,
            transition: 'all 0.3s ease',
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: sourceNode ? CATEGORY_COLORS[sourceNode.category] : '#00f3ff',
          },
        };
      });
  }, [edges, nodes, selectedCategory, highlightedPath]);

  const [rfNodesState, setNodes] = useNodesState(rfNodes);
  const [rfEdgesState, setEdges] = useEdgesState(rfEdges);

  useEffect(() => {
    setNodes(rfNodes);
  }, [rfNodes, setNodes]);

  useEffect(() => {
    setEdges(rfEdges);
  }, [rfEdges, setEdges]);

  return (
    <div className="w-full h-full bg-gradient-to-br from-[#0e0e0f] to-[#0a0a0b]">
      <ReactFlow
        nodes={rfNodesState}
        edges={rfEdgesState}
        nodeTypes={nodeTypes}
        fitView
        attributionPosition="bottom-left"
      >
        <Background color="#00f3ff" gap={16} size={0.5} style={{ opacity: 0.1 }} />
        <Controls />
      </ReactFlow>
    </div>
  );
};

export default ResearchGraphCanvas;
