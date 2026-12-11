import { useState } from 'react';
import { Flame } from 'lucide-react';
import { getCreativeInfo } from './services/gemini';
import { Node, Suggestion, CurrentFigureInfo } from './types';
import { InputStep } from './components/InputStep';
import { SelectStep } from './components/SelectStep';
import { FinishedStep } from './components/FinishedStep';
import { Tree } from './components/Tree';

export default function App() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [step, setStep] = useState<'input' | 'select' | 'finished'>('input');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentInfos, setCurrentInfos] = useState<CurrentFigureInfo[]>([]);
  const [selectedSuggestions, setSelectedSuggestions] = useState<Suggestion[]>([]);
  const [generation, setGeneration] = useState(1);
  const [userName, setUserName] = useState("Tú");
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);

  const handleInitialSubmit = async (name: string, refs: string[]) => {
    setLoading(true);
    setError(null);
    setUserName(name);
    
    const userNode: Node = { id: 'user', name, level: 0 };
    const initialNodes: Node[] = refs.map((r, i) => ({
      id: `initial-${i}`,
      name: r,
      level: 1,
      parentId: 'user'
    }));

    setNodes([userNode, ...initialNodes]);

    try {
      const infos = await getCreativeInfo(initialNodes.map(n => ({ id: n.id, name: n.name })));
      setCurrentInfos(infos);
      setStep('select');
    } catch (err) {
      console.error("Error fetching info:", err);
      setError("Hubo un error al consultar a los ancestros. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSuggestion = (suggestion: Suggestion) => {
    setSelectedSuggestions(prev => {
      const isSelected = prev.some(s => s.id === suggestion.id);
      if (isSelected) {
        return prev.filter(s => s.id !== suggestion.id);
      } else {
        const parentInfo = currentInfos.find(i => i.id === suggestion.parentId);
        const maxForParent = parentInfo ? Math.min(3, parentInfo.suggestions.length) : 3;
        const parentSelections = prev.filter(s => s.parentId === suggestion.parentId);
        
        if (parentSelections.length >= maxForParent) return prev; // Max 3 per parent
        return [...prev, suggestion];
      }
    });
  };

  const handleContinue = async () => {
    const canContinue = currentInfos.every(info => {
      const max = Math.min(3, info.suggestions.length);
      return selectedSuggestions.filter(s => s.parentId === info.id).length === max;
    });
    
    if (!canContinue) return;
    setLoading(true);
    setError(null);

    const nextLevel = generation + 1;
    const newNodes: Node[] = selectedSuggestions.map(s => ({
      id: s.id,
      name: s.name,
      level: nextLevel,
      parentId: s.parentId,
      tags: s.tags,
      connection: s.connection
    }));

    setNodes(prev => [...prev, ...newNodes]);
    setGeneration(nextLevel);
    setSelectedSuggestions([]);

    try {
      const infos = await getCreativeInfo(newNodes.map(n => ({ id: n.id, name: n.name })));
      setCurrentInfos(infos);
      // Scroll to bottom to see new selection
      setTimeout(() => {
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
      }, 100);
    } catch (err) {
      console.error("Error fetching info:", err);
      setError("Hubo un error al consultar a los ancestros. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 font-sans selection:bg-amber-500/30">
      {/* Header */}
      <header className="border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 text-amber-500 font-bold text-xl tracking-tight">
            <Flame className="w-6 h-6" />
            Linaje Creativo
          </div>
          {step !== 'input' && (
            <div className="text-sm text-zinc-400 font-medium bg-zinc-900 px-3 py-1 rounded-full border border-zinc-800">
              Generación {generation}
            </div>
          )}
        </div>
      </header>

      <main className="pb-40">
        {step === 'input' && (
          <InputStep onSubmit={handleInitialSubmit} loading={loading} error={error} />
        )}

        {(step === 'select' || step === 'finished') && (
          <div className={cn("w-full relative border-zinc-900 bg-zinc-950/30", step === 'finished' ? "h-[60vh] border-b" : "border-b")}>
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-900/10 via-zinc-950 to-zinc-950 pointer-events-none z-0"></div>
            <Tree nodes={nodes} onNodeClick={setSelectedNode} selectedNodeId={selectedNode?.id} />
          </div>
        )}

        {step === 'select' && (
          <SelectStep 
            currentInfos={currentInfos}
            selectedSuggestions={selectedSuggestions}
            onToggleSuggestion={handleToggleSuggestion}
            onContinue={handleContinue}
            onFinish={() => setStep('finished')}
            loading={loading}
            error={error}
          />
        )}

        {step === 'finished' && (
          <FinishedStep nodes={nodes} userName={userName} selectedNode={selectedNode} />
        )}
      </main>
    </div>
  );
}
