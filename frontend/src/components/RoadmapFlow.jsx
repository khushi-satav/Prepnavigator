import React, { useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  Handle,
  Position,
  BaseEdge,
  getSmoothStepPath,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

// Custom Edge to make it look like roadmap.sh with a sleek dark purple glow
const RoadmapEdge = ({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, style = {} }) => {
  const [edgePath] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 20,
  });

  return (
    <BaseEdge 
      path={edgePath} 
      id={id} 
      style={{ 
        ...style, 
        stroke: 'rgba(139, 92, 246, 0.4)', 
        strokeWidth: 4, 
        opacity: 1 
      }} 
    />
  );
};

// Custom Node Component (roadmap.sh style, restoring original yellow and grey colors)
const RoadmapNode = ({ data, id }) => {
  const isMain = parseInt(id) % 2 !== 0;
  const status = data.status || 'pending';

  let statusStyles = '';
  let badge = null;

  if (status === 'completed') {
    statusStyles = 'roadmap-node-completed';
    badge = (
      <span className="absolute -top-2 -right-2 bg-green-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-black border-2 border-white shadow-sm animate-fade-in">
        ✓
      </span>
    );
  } else if (status === 'in-progress') {
    statusStyles = 'roadmap-node-progress';
    badge = (
      <span className="absolute -top-1.5 -right-1.5 flex h-3.5 w-3.5">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
        <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-amber-500 border-2 border-white shadow-sm"></span>
      </span>
    );
  } else {
    statusStyles = isMain 
      ? 'roadmap-node-main' 
      : 'roadmap-node-sub';
  }
  
  return (
    <div className={`group relative px-6 py-3.5 rounded-xl border-2 transition-all duration-300 min-w-[200px] text-center ${statusStyles} hover:-translate-y-1`}>
      <Handle type="target" position={Position.Top} className="!opacity-0" />
      {badge}
      <div className="space-y-1">
        <h3 className="font-black text-xs uppercase tracking-tight">
          {data.label}
        </h3>
      </div>

      <Handle type="source" position={Position.Bottom} className="!opacity-0" />
    </div>
  );
};

const nodeTypes = {
  roadmap: RoadmapNode,
};

const edgeTypes = {
  roadmap: RoadmapEdge,
};

const RoadmapFlow = ({ nodes: rawNodes, onNodeClick }) => {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

  const { nodes, edges } = useMemo(() => {
    const formattedNodes = rawNodes.map((node, index) => {
      // Snake Layout Logic
      const row = Math.floor(index / 1); // Simple vertical for now, but centered
      let xPos = 0;
      if (index % 4 === 1) xPos = 200;
      if (index % 4 === 3) xPos = -200;

      return {
        id: node.id || String(index + 1),
        type: 'roadmap',
        data: { ...node },
        position: { x: xPos, y: index * 120 }, 
        draggable: true,
      };
    });

    const formattedEdges = formattedNodes.slice(0, -1).map((node, index) => ({
      id: `e${node.id}-${formattedNodes[index + 1].id}`,
      source: node.id,
      target: formattedNodes[index + 1].id,
      type: 'roadmap',
      style: { stroke: isDark ? 'rgba(139, 92, 246, 0.4)' : '#94a3b8', strokeWidth: 3 },
    }));

    return { nodes: formattedNodes, edges: formattedEdges };
  }, [rawNodes, isDark]);

  const canvasClass = isDark 
    ? "h-[900px] w-full bg-white/5 backdrop-blur-md rounded-[3rem] border border-white/10 overflow-hidden relative"
    : "h-[900px] w-full bg-white rounded-[3rem] border-2 border-gray-100 overflow-hidden relative";

  const controlsClass = isDark
    ? "!bg-white/10 !border !border-white/15 !shadow-2xl !rounded-2xl"
    : "!bg-white !border !border-gray-200 !shadow-lg !rounded-2xl";

  const dotColor = isDark ? "rgba(255, 255, 255, 0.1)" : "#f1f5f9";

  const badgeClass = isDark
    ? "flex items-center gap-3 bg-white/10 border border-white/10 text-white px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.3em] backdrop-blur-md"
    : "flex items-center gap-3 bg-gray-900 text-white px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.3em]";

  return (
    <div className={canvasClass}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodeClick={(_, node) => onNodeClick && onNodeClick(node.data)}
        fitView
        proOptions={{ hideAttribution: true }}
        minZoom={0.2}
        maxZoom={1.5}
      >
        <Background color={dotColor} gap={30} size={1} />
        <Controls className={controlsClass} />
      </ReactFlow>
      
      {/* Decorative Elements */}
      <div className="absolute top-10 left-10 pointer-events-none">
         <div className={badgeClass}>
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
            Interactive Path
         </div>
      </div>
    </div>
  );
};

export default RoadmapFlow;
