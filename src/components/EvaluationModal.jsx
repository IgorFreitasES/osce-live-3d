import React from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';

export default function EvaluationModal({ evaluation, caseData, onRestart, onFinalize }) {
  if (!evaluation) return null;

  const percentage =
    evaluation.maxPoints > 0
      ? Math.round((evaluation.score / evaluation.maxPoints) * 100)
      : 0;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-xl rounded-2xl bg-slate-900 border border-slate-800 p-5 sm:p-6 space-y-5 shadow-2xl my-auto">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
              Resultado da Estação OSCE
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-white mt-0.5">
              {caseData?.title}
            </h2>
          </div>

          <div className="text-right shrink-0">
            <div className="text-2xl font-extrabold text-cyan-300">
              {evaluation.score} / {evaluation.maxPoints}
            </div>
            <div className="text-xs text-slate-400">{percentage}% de aproveitamento</div>
          </div>
        </div>

        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {(evaluation.items || []).map((item, index) => (
            <div
              key={item.id || index}
              className={`p-2.5 rounded-lg border text-xs flex items-start justify-between gap-3 ${
                item.earned
                  ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-100'
                  : 'bg-slate-950/60 border-slate-800 text-slate-300'
              }`}
            >
              <div className="flex items-start gap-2">
                {item.earned ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <span className="block text-[10px] uppercase tracking-wider opacity-70">
                    {item.block}
                  </span>
                  <span>{item.label}</span>
                </div>
              </div>
              <span className="font-bold shrink-0">
                +{item.earned ? item.points : 0} pts
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-slate-800">
          <button
            type="button"
            onClick={onRestart}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Refazer Estação</span>
          </button>

          <button
            type="button"
            onClick={onFinalize}
            className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-xs font-bold uppercase tracking-wider text-white transition cursor-pointer"
          >
            Finalizar
          </button>
        </div>
      </div>
    </div>
  );
}