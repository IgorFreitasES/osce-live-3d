import React, { useState } from 'react';
import { Save } from 'lucide-react';

/**
 * Painel do Professor / Criador para cadastrar novas estações OSCE
 * (ex: Icterícia Neonatal, IVAS, Sepse Neonatal, Doenças Exantemáticas)
 */
export default function CaseCreatorModal({ onSaveCase, onCancel }) {
  const [title, setTitle] = useState('');
  const [specialty, setSpecialty] = useState('Pediatria');
  const [scenario, setScenario] = useState('consultorio');
  const [patientName, setPatientName] = useState('');
  const [accompaniedBy, setAccompaniedBy] = useState('');
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [question1, setQuestion1] = useState('');
  const [answer1, setAnswer1] = useState('');
  const [examResult, setExamResult] = useState('');
  const [correctDiag, setCorrectDiag] = useState('');
  const [wrongDiag, setWrongDiag] = useState('');
  const [correctMgmt, setCorrectMgmt] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title || !patientName || !correctDiag) return;

    const newCase = {
      id: `custom-${Date.now()}`,
      title,
      specialty,
      scenario,
      durationSeconds: 420,
      patient: {
        name: patientName,
        accompaniedBy: accompaniedBy || null,
        shirtColor: '#34d399',
        companionColor: '#f472b6',
        chiefComplaint: chiefComplaint || 'Doutor, vim para avaliação clínica.',
      },
      anamneseTopics: [
        {
          id: 'topic_custom_1',
          label: question1 || 'Investigar início e evolução dos sintomas',
          keywords: ['inicio', 'sintoma', 'tempo', 'febre', 'dor', 'como'],
          response: answer1 || 'Os sintomas começaram há cerca de 48 horas e vieram piorando.',
        },
      ],
      physicalExams: [
        {
          id: 'exam_custom_1',
          label: 'Exame Físico Direcionado e Sinais Vitais',
          timeCost: 20,
          result: examResult || 'Sinais vitais aferidos; achados compatíveis com a hipótese clínica.',
        },
      ],
      labExams: [],
      expectedDiagnosis: correctDiag,
      diagnosisOptions: [correctDiag, wrongDiag || 'Diagnóstico diferencial não confirmado'],
      managementOptions: [
        { id: 'mgmt_custom_1', label: correctMgmt || 'Conduta protocolar de primeira linha' },
        { id: 'mgmt_wrong_1', label: 'Conduta expectante sem orientação de retorno' },
      ],
      checklist: [
        { id: 'c1', block: 'Básico', label: 'Apresentou-se e higienizou as mãos', points: 4, autoKey: 'presented' },
        { id: 'c2', block: 'Anamnese', label: question1 || 'Investigou queixa principal', points: 6, topicId: 'topic_custom_1' },
        { id: 'c3', block: 'Exame Físico', label: 'Realizou exame físico direcionado', points: 6, examId: 'exam_custom_1' },
        { id: 'c4', block: 'Diagnóstico', label: `Diagnosticou: ${correctDiag}`, points: 7, diagMatch: correctDiag },
        { id: 'c5', block: 'Manejo', label: correctMgmt || 'Prescreveu manejo adequado', points: 7, mgmtId: 'mgmt_custom_1', forbidMgmtIds: ['mgmt_wrong_1'] },
      ],
    };

    onSaveCase(newCase);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 max-w-3xl mx-auto w-full">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
        <div>
          <h2 className="text-lg font-bold text-white">Cadastrar Nova Estação OSCE (30 Pontos)</h2>
          <p className="text-xs text-slate-400">
            Crie cenários de Pediatria (IVAS, Icterícia Neonatal, Sepse, Exantemáticas) e teste no 3D.
          </p>
        </div>

<div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2 text-xs">
  <div className="flex items-center justify-between gap-2">
    <label className="font-semibold text-cyan-300">
      Gemini API Key (salva apenas neste navegador)
    </label>
    <span className="text-[11px] text-slate-400">
      {apiKey ? 'IA ativa no chat livre' : 'Sem chave: usando respostas locais'}
    </span>
  </div>
  <div className="flex gap-2">
    <input
      type="password"
      value={apiKey}
      onChange={(e) => onSaveApiKey(e.target.value)}
      placeholder="Cole sua chave AIza... do Google AI Studio"
      className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono-code"
    />
    {apiKey && (
      <button
        type="button"
        onClick={() => onSaveApiKey('')}
        className="px-3 py-2 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800"
      >
        Limpar
      </button>
    )}
  </div>
</div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Título da Estação *</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Icterícia Neonatal"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Especialidade</label>
              <select
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              >
                <option value="Pediatria">Pediatria</option>
                <option value="Clínica Médica">Clínica Médica</option>
                <option value="Ginecologia e Obstetrícia">Ginecologia e Obstetrícia</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Cenário 3D</label>
              <select
                value={scenario}
                onChange={(e) => setScenario(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              >
                <option value="consultorio">Cenário 1: Consultório</option>
                <option value="enfermaria">Cenário 2: Enfermaria / Leito</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Paciente *</label>
              <input
                required
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="Ex: RN de Ana (48h de vida)"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Acompanhante (opcional)</label>
              <input
                value={accompaniedBy}
                onChange={(e) => setAccompaniedBy(e.target.value)}
                placeholder="Ex: Mãe (Ana, 24 anos)"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Queixa Principal (Fala Inicial)</label>
            <input
              value={chiefComplaint}
              onChange={(e) => setChiefComplaint(e.target.value)}
              placeholder="Ex: Doutor, achei o rostinho e os olhos do meu bebê meio amarelados hoje."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Pergunta-chave da Anamnese</label>
              <input
                value={question1}
                onChange={(e) => setQuestion1(e.target.value)}
                placeholder="Ex: Questionar tipagem sanguínea materna e aleitamento"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Resposta do Paciente/Mãe</label>
              <input
                value={answer1}
                onChange={(e) => setAnswer1(e.target.value)}
                placeholder="Ex: Meu sangue é O negativo, ele mama exclusivo mas está sonolento."
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Achados do Exame Físico</label>
            <input
              value={examResult}
              onChange={(e) => setExamResult(e.target.value)}
              placeholder="Ex: Icterícia Zona III de Kramer, ativo, sem visceromegalias."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Diagnóstico Correto *</label>
              <input
                required
                value={correctDiag}
                onChange={(e) => setCorrectDiag(e.target.value)}
                placeholder="Ex: Icterícia neonatal por incompatibilidade ABO/Rh"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Diagnóstico Distrator</label>
              <input
                value={wrongDiag}
                onChange={(e) => setWrongDiag(e.target.value)}
                placeholder="Ex: Atresia de vias biliares"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Conduta Esperada</label>
              <input
                value={correctMgmt}
                onChange={(e) => setCorrectMgmt(e.target.value)}
                placeholder="Ex: Solicitar BT/frações, Coombs e iniciar Fototerapia"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold"
            >
              <Save className="w-4 h-4" />
              Salvar Estação
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
