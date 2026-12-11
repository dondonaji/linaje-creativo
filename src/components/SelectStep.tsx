import { Check } from 'lucide-react';
import { CurrentFigureInfo, Suggestion } from '../types';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

export const SelectStep = ({ 
  currentInfos, 
  selectedSuggestions, 
  onToggleSuggestion, 
  onContinue, 
  onFinish,
  loading,
  error
}: { 
  currentInfos: CurrentFigureInfo[],
  selectedSuggestions: Suggestion[],
  onToggleSuggestion: (s: Suggestion) => void,
  onContinue: () => void,
  onFinish: () => void,
  loading: boolean,
  error?: string | null
}) => {
  const isReadyToContinue = currentInfos.every(info => {
    const max = Math.min(3, info.suggestions.length);
    return selectedSuggestions.filter(s => s.parentId === info.id).length === max;
  });

  const completedParents = currentInfos.filter(info => {
    const max = Math.min(3, info.suggestions.length);
    return selectedSuggestions.filter(s => s.parentId === info.id).length === max;
  }).length;

  return (
    <div className="max-w-7xl mx-auto mt-8 p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-zinc-50 mb-2">Expande tu linaje</h2>
          <p className="text-zinc-400 text-lg">Selecciona 3 influencias por cada referente para continuar explorando hacia el pasado.</p>
        </div>
        <button
          onClick={onFinish}
          className="text-zinc-500 hover:text-zinc-300 transition-colors underline text-sm font-medium"
        >
          Finalizar árbol aquí
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {currentInfos.map((info, idx) => {
          const maxForThis = Math.min(3, info.suggestions.length);
          const selectedForThis = selectedSuggestions.filter(s => s.parentId === info.id).length;
          const isComplete = selectedForThis === maxForThis;

          return (
            <motion.div 
              key={info.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className={cn(
                "bg-zinc-900/40 backdrop-blur-sm border rounded-2xl p-6 flex flex-col shadow-xl transition-colors",
                isComplete ? "border-amber-500/30" : "border-zinc-800/50"
              )}
            >
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-2xl font-bold text-amber-500">{info.name}</h3>
                <span className={cn(
                  "text-xs font-bold px-2.5 py-1 rounded-md",
                  isComplete ? "bg-amber-500/20 text-amber-400" : "bg-zinc-800 text-zinc-400"
                )}>
                  {selectedForThis}/{maxForThis}
                </span>
              </div>
              <p className="text-sm text-zinc-300 mb-8 flex-grow leading-relaxed">{info.description}</p>
            
            <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className="w-4 h-[1px] bg-zinc-700"></span>
              Influencias & Conexiones
              <span className="flex-grow h-[1px] bg-zinc-700"></span>
            </h4>
            <div className="space-y-3">
              {info.suggestions.map(s => {
                const isSelected = selectedSuggestions.some(sel => sel.id === s.id);
                return (
                  <button
                    key={s.id}
                    onClick={() => onToggleSuggestion(s)}
                    className={cn(
                      "w-full text-left p-4 rounded-xl border transition-all duration-200 group",
                      isSelected 
                        ? "bg-amber-500/10 border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.1)]" 
                        : "bg-zinc-950/50 border-zinc-800/50 hover:border-zinc-600 hover:bg-zinc-900"
                    )}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className={cn("font-semibold text-base transition-colors", isSelected ? "text-amber-400" : "text-zinc-200 group-hover:text-zinc-50")}>
                        {s.name}
                      </span>
                      <div className={cn(
                        "w-5 h-5 rounded-full border flex items-center justify-center transition-colors flex-shrink-0 mt-0.5",
                        isSelected ? "bg-amber-500 border-amber-500" : "border-zinc-700 group-hover:border-zinc-500"
                      )}>
                        {isSelected && <Check className="w-3 h-3 text-black" />}
                      </div>
                    </div>
                    <p className="text-sm text-zinc-500 leading-relaxed">{s.connection}</p>
                  </button>
                );
              })}
            </div>
          </motion.div>
          );
        })}
      </div>

      {/* Floating Action Bar */}
      <motion.div 
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-zinc-900/90 backdrop-blur-xl border border-zinc-700/50 p-3 rounded-2xl shadow-2xl flex items-center gap-6 z-50"
      >
        {error && (
          <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-full max-w-md p-3 bg-red-500/10 border border-red-500/50 rounded-xl text-red-400 text-sm text-center whitespace-nowrap">
            {error}
          </div>
        )}
        <div className="text-zinc-300 pl-4">
          <span className={cn("font-bold text-xl", isReadyToContinue ? "text-amber-500" : "")}>
            {completedParents}
          </span>
          <span className="text-sm font-medium"> / {currentInfos.length} referentes completados</span>
        </div>
        <button
          onClick={onContinue}
          disabled={!isReadyToContinue || loading}
          className="bg-amber-500 hover:bg-amber-400 text-black font-bold py-3 px-8 rounded-xl flex items-center transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(245,158,11,0.2)]"
        >
          {loading ? "Explorando..." : "Continuar Linaje"}
        </button>
      </motion.div>
    </div>
  );
};
