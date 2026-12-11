import { useEffect, useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Flame, ZoomIn, ZoomOut, Maximize } from 'lucide-react';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { Node } from '../types';
import { cn } from '../lib/utils';

export const Tree = ({ nodes, onNodeClick, selectedNodeId }: { nodes: Node[], onNodeClick?: (node: Node) => void, selectedNodeId?: string }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<{id: string, x1: number, y1: number, x2: number, y2: number}[]>([]);

  useEffect(() => {
    const updateLines = () => {
      if (!containerRef.current) return;
      const newLines = [];

      for (const node of nodes) {
        if (node.parentId) {
          const childEl = document.getElementById(`node-${node.id}`);
          const parentEl = document.getElementById(`node-${node.parentId}`);

          if (childEl && parentEl) {
            // Use offsetLeft/Top relative to the TransformComponent container
            // This makes lines scale perfectly with the zoom
            newLines.push({
              id: `${node.parentId}-${node.id}`,
              x1: childEl.offsetLeft + childEl.offsetWidth / 2,
              y1: childEl.offsetTop + childEl.offsetHeight / 2,
              x2: parentEl.offsetLeft + parentEl.offsetWidth / 2,
              y2: parentEl.offsetTop + parentEl.offsetHeight / 2,
            });
          }
        }
      }
      setLines(newLines);
    };

    updateLines();
    window.addEventListener('resize', updateLines);
    
    // Multiple updates to catch layout shifts from fonts/images loading
    const timeouts = [100, 500, 1000].map(t => setTimeout(updateLines, t));

    return () => {
      window.removeEventListener('resize', updateLines);
      timeouts.forEach(clearTimeout);
    };
  }, [nodes]);

  const maxLevel = Math.max(...nodes.map(n => n.level));
  const levels = Array.from({ length: maxLevel + 1 }, (_, i) => nodes.filter(n => n.level === i));

  return (
    <div className="w-full h-full relative group bg-zinc-950/50">
      <TransformWrapper
        initialScale={1}
        minScale={0.1}
        maxScale={4}
        centerOnInit={true}
        wheel={{ step: 0.1 }}
      >
        {({ zoomIn, zoomOut, resetTransform }) => (
          <>
            <div className="absolute top-4 right-4 z-50 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => zoomIn()} className="p-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-zinc-300 border border-zinc-700 shadow-lg">
                <ZoomIn className="w-5 h-5" />
              </button>
              <button onClick={() => zoomOut()} className="p-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-zinc-300 border border-zinc-700 shadow-lg">
                <ZoomOut className="w-5 h-5" />
              </button>
              <button onClick={() => resetTransform()} className="p-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-zinc-300 border border-zinc-700 shadow-lg">
                <Maximize className="w-5 h-5" />
              </button>
            </div>
            
            <TransformComponent wrapperClass="!w-full !h-full cursor-grab active:cursor-grabbing" contentClass="!w-full !h-full">
              <div ref={containerRef} className="relative min-w-[2000px] min-h-[800px] flex items-center justify-center py-20">
                <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
                  {lines.map(line => (
                    <motion.line
                      key={line.id}
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 0.4 }}
                      transition={{ duration: 1, ease: "easeInOut" }}
                      x1={line.x1}
                      y1={line.y1}
                      x2={line.x2}
                      y2={line.y2}
                      stroke="currentColor"
                      strokeWidth="2"
                      className="text-amber-500/50"
                    />
                  ))}
                </svg>
                <div className="flex flex-col-reverse items-center gap-24 relative z-10 w-full">
                  {levels.map((levelNodes, i) => (
                    <div key={i} className="flex justify-center gap-6 md:gap-10 flex-wrap px-10">
                      {levelNodes.map(node => (
                        <motion.div
                          key={node.id}
                          id={`node-${node.id}`}
                          onClick={() => onNodeClick?.(node)}
                          initial={{ scale: 0, opacity: 0, y: 20 }}
                          animate={{ scale: 1, opacity: 1, y: 0 }}
                          transition={{ type: "spring", stiffness: 260, damping: 20 }}
                          className={cn(
                            "px-6 py-3 rounded-full border-2 shadow-xl flex items-center justify-center text-center max-w-[220px] backdrop-blur-sm transition-all cursor-pointer hover:scale-105",
                            node.level === 0 
                              ? "bg-amber-500 text-black border-amber-400 font-bold" 
                              : "bg-zinc-900/90 text-zinc-100",
                            selectedNodeId === node.id ? "border-amber-400 ring-4 ring-amber-500/20" : "border-zinc-700 hover:border-zinc-500"
                          )}
                        >
                          {node.level === 0 && <Flame className="w-4 h-4 mr-2" />}
                          <div className="flex flex-col items-center">
                            <span className="truncate w-full">{node.name}</span>
                            {node.tags && node.tags.length > 0 && (
                              <div className="flex gap-1 mt-1">
                                {node.tags.slice(0, 2).map((tag, idx) => (
                                  <span key={idx} className="text-[10px] bg-zinc-800 px-1.5 py-0.5 rounded-md text-zinc-400 truncate max-w-[80px]">
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </TransformComponent>
          </>
        )}
      </TransformWrapper>
    </div>
  );
};
