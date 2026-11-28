import React from 'react';
import { Award, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';

export default function EvaluationModal({ evaluation, caseData, onRestart }) {
  if (!evaluation) return null;

  const blocks = ['Básico', 'Anamnese', 'Exame Físico', 'Diagnóstico', 'Manejo'];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Cabeçalho da Ficha */}
        <div className="p-5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Ficha de Avaliação OSCE</h2>
              <p className="text-xs text-slate-400">{caseData.title}</p>
            </div>
          </div>

          <div className="text-right">
            <div className="text-2xl font-bold font-mono-code text-cyan-400">
              {evaluation.totalScore} <span className="text-sm text-slate-400">/ 30 pts</span>
            </div>
            <span className="text-xs text-slate-400">Aproveitamento: {evaluation.percentage}%</span>
          </div>
        </div>

        {/* Checklist Detalhado por Bloco */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {blocks.map((blockName) => {
            const items = evaluation.results.filter((r) => r.block === blockName);
            if (items.length === 0) return null;

            const blockEarned = items.reduce((acc, i) => acc + i.earned, 0);
            const blockTotal = items.reduce((acc, i) => acc + i.points, 0);

            return (
              <div key={blockName} className="border border-slate-800 rounded-xl overflow-hidden">
                <div className="px-3.5 py-2 bg-slate-950/80 border-b border-slate-800 flex justify-between text-xs font-bold">
                  <span className="uppercase tracking-wider text-slate-300">{blockName}</span>
                  <span className="font-mono-code text-cyan-400">
                    {blockEarned} / {blockTotal} pts
                  </span>
                </div>
                <div className="divide-y divide-slate-800/70">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        {item.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                        )}
                        <span className={item.passed ? 'text-slate-100' : 'text-slate-400'}>
                          {item.label}
                        </span>
                      </div>
                      <span
                        className={`font-mono-code font-semibold shrink-0 ${
                          item.passed ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        +{item.earned}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Rodapé */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end">
          <button
            onClick={onRestart}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-bold text-white transition"
          >
            <RotateCcw className="w-4 h-4" />
            Refazer ou Escolher Outra Estação
          </button>
        </div>
      </div>
    </div>
  );
}
