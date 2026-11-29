import React from 'react';
import { Clock, Layers, LogOut, Stethoscope, Volume2, VolumeX } from 'lucide-react';

export default function HeaderBar({
  timeLeft,
  stationStarted,
  voiceEnabled,
  onToggleVoice,
  studentProfile,
  onBackToCases,
  onLogout,
}) {
  const minutes = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const seconds = String(timeLeft % 60).padStart(2, '0');
  const isCritical = stationStarted && timeLeft <= 60;

  const doctorLabel = studentProfile?.name
    ? `${studentProfile.titleStyle || 'Dr.'} ${studentProfile.name}`
    : 'Estudante';

  return (
    <header className="min-h-16 px-3 sm:px-4 lg:px-6 py-2 border-b border-slate-800 bg-slate-950/95 flex flex-wrap items-center justify-between gap-2 shrink-0">
      {/* Logo + Perfil do Estudante */}
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
          <Stethoscope className="w-4 h-4 sm:w-5 sm:h-5" />
        </div>
        <div>
          <h1 className="text-sm sm:text-base font-bold tracking-tight text-white leading-none">
            OSCE <span className="text-cyan-400">Live!</span> 3D
          </h1>
          <p className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 truncate max-w-44 sm:max-w-60">
            {doctorLabel}
          </p>
        </div>
      </div>

      {/* Controles Direitos */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* Voltar para seleção de casos */}
        <button
          type="button"
          onClick={onBackToCases}
          disabled={stationStarted}
          title="Escolher outro caso clínico"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-40 border border-slate-700 text-xs font-medium text-slate-200 transition cursor-pointer"
        >
          <Layers className="w-4 h-4 text-cyan-400 shrink-0" />
          <span className="hidden sm:inline">Casos</span>
        </button>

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

        {/* Sair / Voltar ao Login */}
        <button
          type="button"
          onClick={onLogout}
          disabled={stationStarted}
          title="Sair para a tela de login"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 border border-slate-700 text-xs font-semibold text-slate-100 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4 text-slate-300 shrink-0" />
          <span className="hidden sm:inline">Sair</span>
        </button>
      </div>
    </header>
  );
}