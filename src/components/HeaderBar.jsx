import React from 'react';
import {
  ArrowLeft,
  AudioWaveform,
  Clock,
  LogOut,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';

function formatTime(seconds) {
  const mins = Math.floor(Math.max(0, seconds) / 60);
  const secs = Math.max(0, seconds) % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function HeaderBar({
  timeLeft,
  stationStarted,
  voiceEnabled,
  onToggleVoice,
  voiceEngine = 'browser',
  onToggleVoiceEngine,
  studentProfile,
  onBackToCases,
  onCancelStation,
  onLogout,
}) {
  const isLowTime = stationStarted && timeLeft <= 60;
  const isOpenAIVoice = voiceEngine === 'openai';
  const formattedName = studentProfile?.name
    ? `${studentProfile.titleStyle || 'Dr.'} ${studentProfile.name}`
    : '';

  return (
    <header className="min-h-16 px-3 sm:px-4 lg:px-6 py-2 bg-slate-950/95 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        {onBackToCases && !stationStarted && (
          <button
            type="button"
            onClick={onBackToCases}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 transition cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Casos</span>
          </button>
        )}

        {stationStarted && onCancelStation && (
          <button
            type="button"
            onClick={onCancelStation}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-amber-950/60 hover:bg-amber-900/60 border border-amber-500/40 text-xs font-semibold text-amber-200 transition cursor-pointer shrink-0"
          >
            <XCircle className="w-3.5 h-3.5" />
            <span>Cancelar Estação</span>
          </button>
        )}

        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
          <span className="font-bold tracking-tight text-xs sm:text-sm lg:text-base text-white truncate">
            Simulador OSCE 3D
          </span>
          {formattedName && (
            <span className="hidden md:inline-block text-xs text-slate-400 truncate">
              • {formattedName}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <div
          className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg font-mono text-xs sm:text-sm font-bold border ${
            isLowTime
              ? 'bg-rose-950/80 border-rose-500/50 text-rose-300 animate-pulse'
              : 'bg-slate-900 border-slate-700 text-cyan-300'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>{formatTime(timeLeft)}</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleVoice}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 transition cursor-pointer"
            title={voiceEnabled ? 'Desativar voz do paciente' : 'Ativar voz do paciente'}
          >
            {voiceEnabled ? (
              <>
                <Volume2 className="w-4 h-4 text-cyan-400" />
                <span className="hidden sm:inline">Voz Ligada</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 text-slate-400" />
                <span className="hidden sm:inline">Voz Off</span>
              </>
            )}
          </button>

          {onToggleVoiceEngine && (
            <button
              type="button"
              onClick={onToggleVoiceEngine}
              aria-pressed={isOpenAIVoice}
              title={
                isOpenAIVoice
                  ? 'Voz experimental OpenAI ativa — clique para voltar à voz padrão'
                  : 'Voz padrão do navegador — clique para testar voz OpenAI'
              }
              className={`p-1.5 rounded-lg border transition cursor-pointer ${
                isOpenAIVoice
                  ? 'bg-emerald-950/80 hover:bg-emerald-900/80 border-emerald-500/50 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.22)]'
                  : 'bg-slate-800/80 hover:bg-slate-700 border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              <AudioWaveform className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-rose-950/60 border border-slate-700 hover:border-rose-500/40 text-xs font-semibold text-slate-200 hover:text-rose-200 transition cursor-pointer"
          title="Sair para a tela inicial"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Sair</span>
        </button>
      </div>
    </header>
  );
}