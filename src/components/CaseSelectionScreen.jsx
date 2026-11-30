import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Clock,
  Filter,
  LogOut,
  Stethoscope,
  User,
  Users,
} from 'lucide-react';
import AmbientLoginBackdrop from './AmbientLoginBackdrop.jsx';

function getProfileBadgeLabel(profile) {
  switch (profile) {
    case 'child_girl':
      return 'Criança (Menina)';
    case 'child_boy':
      return 'Criança (Menino)';
    case 'elderly_female':
      return 'Idosa';
    case 'elderly_male':
      return 'Idoso';
    case 'adult_female':
      return 'Mulher Adulta';
    case 'adult_male':
      return 'Homem Adulto';
    default:
      return null;
  }
}

function getCompanionBadgeLabel(companionProfile, accompaniedBy) {
  if (!accompaniedBy && (!companionProfile || companionProfile === 'none')) return null;
  switch (companionProfile) {
    case 'mother':
      return 'Mãe';
    case 'father':
      return 'Pai';
    case 'elderly_female':
      return 'Avó / Idosa';
    case 'elderly_male':
      return 'Avô / Idoso';
    default:
      return accompaniedBy || 'Acompanhante';
  }
}

export default function CaseSelectionScreen({
  cases = [],
  studentProfile,
  onSelectCase,
  onBackToLogin,
}) {
  const [scenarioFilter, setScenarioFilter] = useState('all'); // 'all' | 'consultorio' | 'enfermaria'

  const filteredCases = useMemo(() => {
    if (scenarioFilter === 'all') return cases;
    return cases.filter((c) => (c.scenario || 'consultorio') === scenarioFilter);
  }, [cases, scenarioFilter]);

  const titlePrefix = studentProfile?.titleStyle || 'Dr.';
  const cleanName = studentProfile?.name?.trim() || 'Estudante';
  const greetingText =
    titlePrefix === 'Dra.'
      ? `Bem-vinda, Dra. ${cleanName}`
      : `Bem-vindo, Dr. ${cleanName}`;

  return (
    <div className="relative min-h-dvh w-full flex flex-col text-slate-100 overflow-y-auto">
      <AmbientLoginBackdrop />

      <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex-1 flex flex-col">
        {/* Saudação ao aluno */}
        <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl bg-slate-950/90 border border-slate-800 p-5 sm:p-6 backdrop-blur-md shadow-xl">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/35 text-cyan-300 text-xs font-semibold">
              <Stethoscope className="w-3.5 h-3.5" />
              <span>OSCE Live! 3D • Estações Clínicas</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {greetingText}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Selecione o ambiente na caixa abaixo e escolha o caso para entrar na simulação.
            </p>
          </div>

          <button
            type="button"
            onClick={onBackToLogin}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-slate-400" />
            <span>Trocar Perfil</span>
          </button>
        </div>

        {/* Filtro por caixa de seleção: Enfermaria / Consultório */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-950/85 border border-slate-800 px-4 py-3.5 backdrop-blur-md">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-200">
            <Filter className="w-4 h-4 text-cyan-400" />
            <label htmlFor="scenario-filter-box">Ambiente da estação:</label>
          </div>

          <select
            id="scenario-filter-box"
            value={scenarioFilter}
            onChange={(e) => setScenarioFilter(e.target.value)}
            className="w-full sm:w-64 rounded-xl bg-slate-900 border border-slate-700 px-3.5 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
          >
            <option value="all">Todos ({cases.length})</option>
            <option value="consultorio">Consultório</option>
            <option value="enfermaria">Enfermaria</option>
          </select>
        </div>

        {/* Lista de casos */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCases.map((item) => {
            const isEnfermaria = item.scenario === 'enfermaria';
            const durationMin = Math.max(1, Math.round((item.durationSeconds || 420) / 60));
            const patientBadge = getProfileBadgeLabel(
              item.patient?.profile || (item.patient?.isChild ? 'child_girl' : null)
            );
            const companionBadge = getCompanionBadgeLabel(
              item.patient?.companionProfile,
              item.patient?.accompaniedBy
            );

            return (
              <div
                key={item.id}
                className="group rounded-2xl bg-slate-950/90 hover:bg-slate-900/95 border border-slate-800 hover:border-cyan-500/50 p-5 flex flex-col justify-between gap-4 backdrop-blur-md transition shadow-lg"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-[11px] font-semibold">
                      {item.specialty || 'Clínica'}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                        isEnfermaria
                          ? 'bg-indigo-500/15 border-indigo-500/35 text-indigo-300'
                          : 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                      }`}
                    >
                      <Building2 className="w-3 h-3" />
                      {isEnfermaria ? 'Enfermaria' : 'Consultório'}
                    </span>
                  </div>

                  <h2 className="text-base sm:text-lg font-bold text-white leading-snug">
                    {item.title}
                  </h2>

                  <div className="space-y-1 text-xs text-slate-300">
                    <p className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>
                        <strong>Paciente:</strong> {item.patient?.name}
                        {patientBadge ? ` (${patientBadge})` : ''}
                      </span>
                    </p>

                    {(item.patient?.accompaniedBy || companionBadge) && (
                      <p className="flex items-center gap-1.5 text-slate-300">
                        <Users className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        <span>
                          <strong>Acompanhante:</strong>{' '}
                          {item.patient?.accompaniedBy || companionBadge}
                          {item.patient?.accompaniedBy && companionBadge
                            ? ` • ${companionBadge}`
                            : ''}
                        </span>
                      </p>
                    )}

                    <p className="flex items-center gap-1.5 text-slate-400">
                      <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span>Duração: {durationMin} min</span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectCase(item.id)}
                  className="w-full py-2.5 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-xs sm:text-sm font-bold text-white flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <span>Selecionar Caso</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </button>
              </div>
            );
          })}
        </div>

        {filteredCases.length === 0 && (
          <div className="mt-6 rounded-2xl bg-slate-950/85 border border-slate-800 p-8 text-center text-xs sm:text-sm text-slate-400">
            Nenhum caso encontrado para esse ambiente.
          </div>
        )}
      </div>
    </div>
  );
}