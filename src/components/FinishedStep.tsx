import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Flame, Sparkles, Download, Network } from 'lucide-react';
import { Node, TreeSynthesis } from '../types';
import { generateTreeSynthesis } from '../services/gemini';

export const FinishedStep = ({ nodes, userName, selectedNode }: { nodes: Node[], userName: string, selectedNode?: Node | null }) => {
  const [synthesis, setSynthesis] = useState<TreeSynthesis | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSynthesis = async () => {
      try {
        const result = await generateTreeSynthesis(nodes, userName);
        setSynthesis(result);
      } catch (error) {
        console.error("Error generating synthesis:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSynthesis();
  }, [nodes, userName]);

  return (
    <div className="max-w-7xl mx-auto mt-8 p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Left Column: Node Details or General Info */}
      <div className="lg:col-span-1 space-y-6">
        {selectedNode ? (
          <motion.div 
            key={selectedNode.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-zinc-900/60 backdrop-blur-xl border border-amber-500/30 rounded-3xl p-8 shadow-2xl"
          >
            <h2 className="text-3xl font-bold text-amber-500 mb-2">{selectedNode.name}</h2>
            <div className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-6">
              Nivel {selectedNode.level} {selectedNode.level === 0 ? '(Raíz)' : ''}
            </div>
            
            {selectedNode.description && (
              <p className="text-zinc-300 leading-relaxed mb-6">{selectedNode.description}</p>
            )}
            
            {selectedNode.connection && (
              <div className="bg-zinc-950/50 p-4 rounded-xl border border-zinc-800 mb-6">
                <h4 className="text-xs font-bold text-zinc-500 uppercase mb-2">Conexión con su descendiente</h4>
                <p className="text-sm text-zinc-400">{selectedNode.connection}</p>
              </div>
            )}

            {selectedNode.tags && selectedNode.tags.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-zinc-500 uppercase mb-3">Etiquetas Meta</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedNode.tags.map((tag, idx) => (
                    <span key={idx} className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-3 py-1 rounded-full text-sm">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-3xl p-8 shadow-2xl text-center"
          >
            <div className="inline-block p-6 bg-amber-500/10 rounded-full mb-6">
              <Flame className="w-16 h-16 text-amber-500" />
            </div>
            <h2 className="text-3xl font-bold text-zinc-50 mb-4">Tu Linaje Completado</h2>
            <p className="text-zinc-400 mb-8">
              Has trazado tu árbol genealógico creativo. Haz clic en cualquier nodo del árbol para ver sus detalles, meta-etiquetas y conexiones.
            </p>
            <button
              onClick={() => window.print()}
              className="w-full bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-medium py-3 px-6 rounded-xl flex items-center justify-center transition-colors mb-4"
            >
              <Download className="w-5 h-5 mr-2" /> Guardar / Imprimir Árbol
            </button>
            <button
              onClick={() => window.location.reload()}
              className="w-full bg-zinc-950 hover:bg-zinc-900 text-zinc-400 border border-zinc-800 font-medium py-3 px-6 rounded-xl transition-colors"
            >
              Comenzar de nuevo
            </button>
          </motion.div>
        )}
      </div>

      {/* Right Column: Synthesis */}
      <div className="lg:col-span-2">
        <div className="bg-zinc-900/40 backdrop-blur-sm border border-zinc-800/50 rounded-3xl p-8 h-full">
          <h3 className="text-2xl font-bold text-zinc-50 mb-8 flex items-center">
            <Sparkles className="w-6 h-6 text-amber-500 mr-3" />
            Síntesis de tu ADN Creativo
          </h3>

          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 text-zinc-500">
              <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }}>
                <Network className="w-12 h-12 mb-4 text-amber-500/50" />
              </motion.div>
              <p>Analizando meta-conexiones y patrones...</p>
            </div>
          ) : synthesis ? (
            <div className="space-y-10">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <h4 className="text-sm font-bold text-amber-500 uppercase tracking-widest mb-3">Tu ADN Creativo</h4>
                <p className="text-zinc-300 text-lg leading-relaxed">{synthesis.creativeDna}</p>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <h4 className="text-sm font-bold text-amber-500 uppercase tracking-widest mb-4">Meta-Conexiones</h4>
                <div className="grid gap-4">
                  {synthesis.metaConnections.map((conn, idx) => (
                    <div key={idx} className="bg-zinc-950/50 border border-zinc-800/80 rounded-2xl p-5">
                      <h5 className="font-bold text-zinc-100 mb-2">{conn.theme}</h5>
                      <p className="text-sm text-zinc-400 mb-3">{conn.description}</p>
                      <div className="flex flex-wrap gap-2">
                        {conn.figures.map((fig, i) => (
                          <span key={i} className="text-xs bg-zinc-800 text-zinc-300 px-2 py-1 rounded-md">
                            {fig}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-6">
                <h4 className="text-sm font-bold text-amber-500 uppercase tracking-widest mb-3">El Consejo de tus Ancestros</h4>
                <p className="text-amber-100/90 text-lg italic leading-relaxed">"{synthesis.advice}"</p>
              </motion.div>
            </div>
          ) : (
            <div className="text-zinc-500 text-center py-10">No se pudo generar la síntesis.</div>
          )}
        </div>
      </div>
    </div>
  );
};
