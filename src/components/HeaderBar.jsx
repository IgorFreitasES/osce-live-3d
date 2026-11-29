import React from 'react';
import { Activity, Clock, PlusCircle, Stethoscope, Volume2, VolumeX } from 'lucide-react';

export default function HeaderBar({
  cases,
  selectedCaseId,
  onSelectCase,
  timeLeft,
  stationStarted,
  voiceEnabled,
  onToggleVoice,
  viewMode,
  onToggleViewMode,
}) {
  const minutes = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const seconds = String(timeLeft % 60).padStart(2, '0');
  const isCritical = stationStarted && timeLeft <= 60;

  return (
    <header className="min-h-16 px-3 sm:px-4 lg:px-6 py-2 border-b border-slate-800 bg-slate-950/95 flex flex-wrap items-center justify-between gap-2 shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
          <Stethoscope className="w-4 h-4 sm:w-5 sm:h-5" />
        </div>
        <div>
          <h1 className="text-sm sm:text-base font-bold tracking-tight text-white leading-none">
            OSCE <span className="text-cyan-400">Live!</span> 3D
          </h1>
          <p className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5">
            Simulador Clínico • Padrão 30 pts
          </p>
        </div>
      </div>

      {/* Seletor de Estação (visível em todas as orientações, sem estourar) */}
      <div className="order-3 md:order-2 w-full md:w-auto md:flex-1 md:max-w-md flex items-center gap-2 min-w-0">
        <select
          value={selectedCaseId}
          onChange={(e) => onSelectCase(e.target.value)}
          disabled={stationStarted}
          aria-label="Selecionar caso clínico"
          className="w-full min-w-0 truncate bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 sm:py-2 focus:outline-none focus:border-cyan-500 disabled:opacity-60"
        >
          {cases.map((c) => (
            <option key={c.id} value={c.id}>
              [{c.specialty}] {c.title} ({c.scenario === 'enfermaria' ? 'Enfermaria' : 'Consultório'})
            </option>
          ))}
        </select>
      </div>

      {/* Controles Direitos */}
      <div className="order-2 md:order-3 flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* Cronômetro */}
        <div
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border font-mono-code text-xs sm:text-sm font-semibold ${
            isCritical
              ? 'bg-rose-500/20 border-rose-500 text-rose-300 animate-pulse'
              : 'bg-slate-900 border-slate-800 text-cyan-300'
          }`}
        >
          <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span>
            {minutes}:{seconds}
          </span>
        </div>

        {/* Toggle Voz PT-BR */}
        <button
          type="button"
          onClick={onToggleVoice}
          title="Ativar ou desativar voz sintetizada do paciente"
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition cursor-pointer ${
            voiceEnabled
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
              : 'bg-slate-900 border-slate-800 text-slate-400'
          }`}
        >
          {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          <span className="hidden sm:inline">{voiceEnabled ? 'Voz ON' : 'Voz OFF'}</span>
        </button>

        {/* Alternar Aluno / Professor */}
        <button
          type="button"
          onClick={onToggleViewMode}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-100 transition cursor-pointer"
        >
          {viewMode === 'student' ? (
            <>
              <PlusCircle className="w-4 h-4 text-cyan-400 shrink-0" />
              <span className="hidden xs:inline sm:inline">Criar Caso</span>
            </>
          ) : (
            <>
              <Activity className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="hidden xs:inline sm:inline">Voltar</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}