import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Clock,
  Filter,
  Play,
  Stethoscope,
  User,
} from 'lucide-react';

export default function CaseSelectionScreen({
  cases = [],
  studentProfile,
  onSelectCase,
  onBackToLogin,
}) {
  const [scenarioFilter, setScenarioFilter] = useState('all'); // 'all' | 'consultorio' | 'enfermaria'
  const [specialtyFilter, setSpecialtyFilter] = useState('all');

  const specialties = useMemo(() => {
    const set = new Set(cases.map((c) => c.specialty).filter(Boolean));
    return Array.from(set);
  }, [cases]);

  const filteredCases = useMemo(() => {
    return cases.filter((item) => {
      const matchScenario =
        scenarioFilter === 'all' ||
        (item.scenario || 'consultorio') === scenarioFilter;
      const matchSpecialty =
        specialtyFilter === 'all' || item.specialty === specialtyFilter;
      return matchScenario && matchSpecialty;
    });
  }, [cases, scenarioFilter, specialtyFilter]);

  const doctorLabel = studentProfile?.name
    ? `${studentProfile.titleStyle || 'Dr.'} ${studentProfile.name}`
    : 'Estudante';

  return (
    <div className="min-h-dvh w-full bg-slate-950 text-slate-100 flex flex-col">
      <header className="min-h-16 px-4 sm:px-6 py-2.5 border-b border-slate-800 bg-slate-950/95 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackToLogin}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 transition cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Início</span>
          </button>

          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-bold text-white truncate">
              Estações Clínicas OSCE
            </h1>
            <p className="text-[11px] text-slate-400 truncate">
              Atendimento como <strong>{doctorLabel}</strong> • Escolha um caso para iniciar
            </p>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-xs font-semibold">
          {filteredCases.length} estação(ões)
        </span>
      </header>

      <main className="flex-1 p-3 sm:p-5 max-w-5xl w-full mx-auto space-y-4">
        {/* Filtros por ambiente e especialidade */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-900/90 border border-slate-800 px-4 py-3.5">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-200">
            <Filter className="w-4 h-4 text-cyan-400" />
            <span>Filtrar estações:</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <select
              value={scenarioFilter}
              onChange={(e) => setScenarioFilter(e.target.value)}
              className="flex-1 sm:w-44 rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              <option value="all">Todos os ambientes</option>
              <option value="consultorio">Consultório</option>
              <option value="enfermaria">Enfermaria</option>
            </select>

            <select
              value={specialtyFilter}
              onChange={(e) => setSpecialtyFilter(e.target.value)}
              className="flex-1 sm:w-52 rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              <option value="all">Todas as especialidades</option>
              {specialties.map((spec) => (
                <option key={spec} value={spec}>
                  {spec}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Grade de estações */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCases.map((item) => {
            const isEnfermaria = item.scenario === 'enfermaria';
            const durationMin = Math.max(
              1,
              Math.round((item.durationSeconds || 420) / 60)
            );

            return (
              <div
                key={item.id}
                className="rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500/40 p-5 flex flex-col justify-between gap-4 shadow-lg transition"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-[11px] font-semibold">
                      <Stethoscope className="w-3 h-3" />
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
                        {item.patient?.accompaniedBy
                          ? ` • Acomp.: ${item.patient.accompaniedBy}`
                          : ''}
                      </span>
                    </p>
                    <p className="flex items-center gap-1.5 text-slate-400">
                      <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span>Duração: {durationMin} min</span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectCase?.(item.id)}
                  className="w-full py-2.5 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-xs font-bold uppercase tracking-wider text-white flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Abrir Estação</span>
                </button>
              </div>
            );
          })}
        </div>

        {filteredCases.length === 0 && (
          <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-8 text-center text-xs sm:text-sm text-slate-400">
            Nenhuma estação encontrada com os filtros selecionados.
          </div>
        )}
      </main>
    </div>
  );
}