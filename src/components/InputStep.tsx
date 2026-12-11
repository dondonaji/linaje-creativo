import { useState } from 'react';
import { motion } from 'motion/react';
import { Flame, ArrowRight, Sparkles } from 'lucide-react';

export const InputStep = ({ onSubmit, loading, error }: { onSubmit: (name: string, refs: string[]) => void, loading: boolean, error?: string | null }) => {
  const [name, setName] = useState("");
  const [refs, setRefs] = useState(["", "", ""]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (refs.every(r => r.trim())) {
      onSubmit(name.trim() || "Tú", refs.map(r => r.trim()));
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-8 bg-zinc-900/50 backdrop-blur-xl rounded-3xl border border-zinc-800/50 shadow-2xl">
      <div className="flex justify-center mb-6">
        <div className="p-4 bg-amber-500/10 rounded-full">
          <Flame className="w-12 h-12 text-amber-500" />
        </div>
      </div>
      <h1 className="text-3xl font-bold text-center mb-2 text-zinc-50">Tu Linaje Creativo</h1>
      <p className="text-zinc-400 text-center mb-8">
        Descubre tu árbol genealógico creativo. Ingresa 3 referentes que te inspiren profundamente.
      </p>
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/50 rounded-xl text-red-400 text-sm text-center">
            {error}
          </div>
        )}
        <div>
          <label className="block text-sm font-medium text-zinc-400 mb-2">Tu Nombre (Opcional)</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            className="w-full bg-zinc-950/50 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all placeholder:text-zinc-600"
            placeholder="Ej. Ana"
          />
        </div>
        <div className="space-y-3 pt-4 border-t border-zinc-800/50">
          <label className="block text-sm font-medium text-zinc-400 mb-2">Tus 3 Referentes Principales</label>
          {refs.map((ref, i) => (
            <input
              key={i}
              type="text"
              required
              value={ref}
              onChange={e => {
                const newRefs = [...refs];
                newRefs[i] = e.target.value;
                setRefs(newRefs);
              }}
              className="w-full bg-zinc-950/50 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all placeholder:text-zinc-600"
              placeholder={`Referente ${i + 1} (ej. ${['David Bowie', 'Frida Kahlo', 'Hayao Miyazaki'][i]})`}
            />
          ))}
        </div>
        <button
          type="submit"
          disabled={loading || !refs.every(r => r.trim())}
          className="w-full mt-8 bg-amber-500 hover:bg-amber-400 text-black font-bold py-4 px-4 rounded-xl flex items-center justify-center transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(245,158,11,0.2)] hover:shadow-[0_0_30px_rgba(245,158,11,0.4)]"
        >
          {loading ? (
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
              <Sparkles className="w-5 h-5" />
            </motion.div>
          ) : (
            <>
              Encender la antorcha <ArrowRight className="w-5 h-5 ml-2" />
            </>
          )}
        </button>
      </form>
    </div>
  );
};
