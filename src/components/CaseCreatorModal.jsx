import React, { useEffect, useRef, useState } from 'react';
import { FileText, Loader2, Paperclip, Save, Sparkles, X } from 'lucide-react';
import {
  DEFAULT_PATIENT_BEHAVIOR,
  extractCaseFromMaterial,
  normalizePatientBehavior,
} from '../services/geminiService.js';

const EMOTIONAL_STATES = [
  'Tranquilo',
  'Ansioso',
  'Assustado',
  'Irritado',
  'Triste',
  'Confuso',
];

const PHYSICAL_CONDITIONS = [
  'Sem alterações aparentes',
  'Cansado',
  'Com dor',
  'Com falta de ar',
  'Debilitado',
];

const BODY_POSTURES = [
  'Postura natural',
  'Curvado, demonstrando desconforto',
  'Agitado, movimentando-se constantemente',
  'Imóvel, com pouca movimentação',
];

const COMMUNICATION_STYLES = [
  'Formal e objetivo',
  'Informal, linguagem popular',
  'Pouco comunicativo',
  'Comunicativo e detalhista',
];

function buildBehaviorPreviewText(behavior) {
  const emo = (behavior.emotionalState || DEFAULT_PATIENT_BEHAVIOR.emotionalState).toLowerCase();
  const cond = (
    behavior.physicalCondition || DEFAULT_PATIENT_BEHAVIOR.physicalCondition
  ).toLowerCase();
  const posture = (behavior.bodyPosture || DEFAULT_PATIENT_BEHAVIOR.bodyPosture).toLowerCase();
  const comm = (
    behavior.communicationStyle || DEFAULT_PATIENT_BEHAVIOR.communicationStyle
  ).toLowerCase();

  return `O paciente será ${emo}, estará na condição "${cond}", apresentará ${posture} e falará de maneira ${comm}.`;
}

export default function CaseCreatorModal({
  initialCase = null,
  onSaveCase,
  onCancel,
  saving = false,
}) {
  const [title, setTitle] = useState('');
  const [specialty, setSpecialty] = useState('Pediatria');
  const [scenario, setScenario] = useState('consultorio');
  const [patientName, setPatientName] = useState('');
  const [patientProfile, setPatientProfile] = useState('child_girl');
  const [accompaniedBy, setAccompaniedBy] = useState('');
  const [companionProfile, setCompanionProfile] = useState('mother');
  const [emotionalState, setEmotionalState] = useState(
    DEFAULT_PATIENT_BEHAVIOR.emotionalState
  );
  const [physicalCondition, setPhysicalCondition] = useState(
    DEFAULT_PATIENT_BEHAVIOR.physicalCondition
  );
  const [bodyPosture, setBodyPosture] = useState(
    DEFAULT_PATIENT_BEHAVIOR.bodyPosture
  );
  const [communicationStyle, setCommunicationStyle] = useState(
    DEFAULT_PATIENT_BEHAVIOR.communicationStyle
  );
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [question1, setQuestion1] = useState('');
  const [answer1, setAnswer1] = useState('');
  const [examResult, setExamResult] = useState('');
  const [correctDiag, setCorrectDiag] = useState('');
  const [wrongDiag, setWrongDiag] = useState('');
  const [correctMgmt, setCorrectMgmt] = useState('');

  // Estado da caixa de importação inteligente (texto / PDF)
  const [aiSourceText, setAiSourceText] = useState('');
  const [attachedFile, setAttachedFile] = useState(null);
  const [extractingAI, setExtractingAI] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiSuccess, setAiSuccess] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!initialCase) {
      setTitle('');
      setSpecialty('Pediatria');
      setScenario('consultorio');
      setPatientName('');
      setPatientProfile('child_girl');
      setAccompaniedBy('');
      setCompanionProfile('mother');
      setEmotionalState(DEFAULT_PATIENT_BEHAVIOR.emotionalState);
      setPhysicalCondition(DEFAULT_PATIENT_BEHAVIOR.physicalCondition);
      setBodyPosture(DEFAULT_PATIENT_BEHAVIOR.bodyPosture);
      setCommunicationStyle(DEFAULT_PATIENT_BEHAVIOR.communicationStyle);
      setChiefComplaint('');
      setQuestion1('');
      setAnswer1('');
      setExamResult('');
      setCorrectDiag('');
      setWrongDiag('');
      setCorrectMgmt('');
      setAiError('');
      setAiSuccess('');
      return;
    }

    const firstTopic = initialCase.anamneseTopics?.[0];
    const firstExam = initialCase.physicalExams?.[0];
    const firstWrongDiag = (initialCase.diagnosisOptions || []).find(
      (d) => d !== initialCase.expectedDiagnosis
    );
    const firstRightMgmt = (initialCase.managementOptions || []).find(
      (m) => m.id !== 'mgmt_wrong_1'
    );
    const behavior = normalizePatientBehavior(initialCase);

    setTitle(initialCase.title || '');
    setSpecialty(initialCase.specialty || 'Pediatria');
    setScenario(initialCase.scenario || 'consultorio');
    setPatientName(initialCase.patient?.name || '');
    setPatientProfile(
      initialCase.patient?.profile ||
        (initialCase.patient?.isChild ? 'child_girl' : 'adult_female')
    );
    setAccompaniedBy(initialCase.patient?.accompaniedBy || '');
    setCompanionProfile(
      initialCase.patient?.accompaniedBy
        ? initialCase.patient?.companionProfile &&
          initialCase.patient.companionProfile !== 'none'
          ? initialCase.patient.companionProfile
          : 'mother'
        : 'none'
    );
    setEmotionalState(behavior.emotionalState);
    setPhysicalCondition(behavior.physicalCondition);
    setBodyPosture(behavior.bodyPosture);
    setCommunicationStyle(behavior.communicationStyle);
    setChiefComplaint(initialCase.patient?.chiefComplaint || '');
    setQuestion1(firstTopic?.label || '');
    setAnswer1(firstTopic?.response || '');
    setExamResult(firstExam?.result || '');
    setCorrectDiag(initialCase.expectedDiagnosis || '');
    setWrongDiag(firstWrongDiag || '');
    setCorrectMgmt(firstRightMgmt?.label || '');
    setAiError('');
    setAiSuccess('');
  }, [initialCase]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAiError('');
    setAiSuccess('');

    const reader = new FileReader();
    reader.onload = () => {
      const resultStr = String(reader.result || '');
      const base64 = resultStr.includes(',') ? resultStr.split(',')[1] : resultStr;
      setAttachedFile({
        name: file.name,
        mimeType: file.type || 'application/pdf',
        base64,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleAutoFillWithAI = async () => {
    if (!aiSourceText.trim() && !attachedFile) {
      setAiError('Cole um texto/checklist ou anexe um PDF antes de gerar.');
      return;
    }

    try {
      setExtractingAI(true);
      setAiError('');
      setAiSuccess('');

      const parsed = await extractCaseFromMaterial({
        rawText: aiSourceText,
        fileData: attachedFile,
      });

      if (parsed.title) setTitle(parsed.title);
      if (parsed.specialty) setSpecialty(parsed.specialty);
      if (parsed.scenario === 'enfermaria' || parsed.scenario === 'consultorio') {
        setScenario(parsed.scenario);
      }
      if (parsed.patientName) setPatientName(parsed.patientName);
      if (parsed.patientProfile) setPatientProfile(parsed.patientProfile);
      setAccompaniedBy(parsed.accompaniedBy || '');
      setCompanionProfile(
        parsed.accompaniedBy
          ? parsed.companionProfile && parsed.companionProfile !== 'none'
            ? parsed.companionProfile
            : 'mother'
          : 'none'
      );
      if (parsed.emotionalState) setEmotionalState(parsed.emotionalState);
      if (parsed.physicalCondition) setPhysicalCondition(parsed.physicalCondition);
      if (parsed.bodyPosture) setBodyPosture(parsed.bodyPosture);
      if (parsed.communicationStyle) setCommunicationStyle(parsed.communicationStyle);
      if (parsed.chiefComplaint) setChiefComplaint(parsed.chiefComplaint);
      if (parsed.question1) setQuestion1(parsed.question1);
      if (parsed.answer1) setAnswer1(parsed.answer1);
      if (parsed.examResult) setExamResult(parsed.examResult);
      if (parsed.correctDiag) setCorrectDiag(parsed.correctDiag);
      if (parsed.wrongDiag) setWrongDiag(parsed.wrongDiag);
      if (parsed.correctMgmt) setCorrectMgmt(parsed.correctMgmt);

      setAiSuccess(
        'Campos preenchidos pela IA! Confira os dados abaixo antes de salvar.'
      );
    } catch (err) {
      console.error('[AI Case Extractor]', err);
      setAiError(
        'Não foi possível extrair os dados automaticamente. Verifique o arquivo ou tente colar o texto.'
      );
    } finally {
      setExtractingAI(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title || !patientName || !correctDiag) return;

    const isChild =
      patientProfile === 'child_girl' || patientProfile === 'child_boy';
    const isBaby = patientProfile === 'baby';
    // bebê sempre vem com acompanhante (quem fala é a mãe/pai)
    const hasCompanion =
      isBaby || (Boolean(accompaniedBy.trim()) && companionProfile !== 'none');
    const finalAccompaniedBy = accompaniedBy.trim() || (isBaby ? 'Mãe' : '');
    const finalCompanionProfile =
      companionProfile === 'none' && isBaby ? 'mother' : companionProfile;
    const cleanWrongDiag = wrongDiag || 'Diagnóstico diferencial não confirmado';
    const cleanMgmt = correctMgmt || 'Conduta protocolar de primeira linha';
    const cleanQuestion = question1 || 'Investigar início e evolução dos sintomas';
    const cleanAnswer =
      answer1 || 'Os sintomas começaram há cerca de 48 horas e vieram piorando.';
    const cleanExam =
      examResult ||
      'Sinais vitais aferidos; achados compatíveis com a hipótese clínica.';

    const behaviorPayload = {
      emotionalState,
      physicalCondition,
      bodyPosture,
      communicationStyle,
    };

    const baseTopics = initialCase?.anamneseTopics?.length
      ? initialCase.anamneseTopics.map((t, idx) =>
          idx === 0 ? { ...t, label: cleanQuestion, response: cleanAnswer } : t
        )
      : [
          {
            id: 'topic_custom_1',
            label: cleanQuestion,
            keywords: [
              'inicio',
              'sintoma',
              'tempo',
              'febre',
              'dor',
              'como',
              'quando',
            ],
            response: cleanAnswer,
          },
        ];

    const baseExams = initialCase?.physicalExams?.length
      ? initialCase.physicalExams.map((ex, idx) =>
          idx === 0 ? { ...ex, result: cleanExam } : ex
        )
      : [
          {
            id: 'exam_custom_1',
            label: 'Exame Físico Direcionado e Sinais Vitais',
            timeCost: 20,
            result: cleanExam,
          },
        ];

    const savedCase = {
      ...(initialCase || {}),
      id: initialCase?.id || `custom-${Date.now()}`,
      title,
      specialty,
      scenario,
      durationSeconds: initialCase?.durationSeconds || 420,
      behavior: behaviorPayload,
      patient: {
        ...(initialCase?.patient || {}),
        name: patientName,
        profile: patientProfile,
        isChild,
        accompaniedBy: hasCompanion ? finalAccompaniedBy : null,
        companionProfile: hasCompanion ? finalCompanionProfile : 'none',
        behavior: behaviorPayload,
        shirtColor:
          patientProfile === 'baby'
            ? '#fde68a'
            : patientProfile === 'child_girl'
            ? '#f472b6'
            : patientProfile === 'child_boy'
            ? '#38bdf8'
            : '#34d399',
        companionColor:
          companionProfile === 'father' || companionProfile === 'elderly_male'
            ? '#60a5fa'
            : '#c084fc',
        chiefComplaint: chiefComplaint || 'Doutor, vim para avaliação clínica.',
      },
      anamneseTopics: baseTopics,
      physicalExams: baseExams,
      labExams: initialCase?.labExams || [],
      expectedDiagnosis: correctDiag,
      diagnosisOptions: [correctDiag, cleanWrongDiag],
      managementOptions: [
        { id: 'mgmt_custom_1', label: cleanMgmt },
        {
          id: 'mgmt_wrong_1',
          label: 'Conduta expectante sem orientação de retorno',
        },
      ],
      checklist: [
        {
          id: 'c1',
          block: 'Básico',
          label: 'Apresentou-se e higienizou as mãos com álcool',
          points: 4,
          autoKey: 'washedHands',
        },
        {
          id: 'c2',
          block: 'Anamnese',
          label: cleanQuestion,
          points: 6,
          topicId: baseTopics[0]?.id || 'topic_custom_1',
        },
        {
          id: 'c3',
          block: 'Exame Físico',
          label: 'Realizou exame físico direcionado',
          points: 6,
          examId: baseExams[0]?.id || 'exam_custom_1',
        },
        {
          id: 'c4',
          block: 'Diagnóstico',
          label: `Diagnosticou: ${correctDiag}`,
          points: 7,
          diagMatch: correctDiag,
        },
        {
          id: 'c5',
          block: 'Manejo',
          label: cleanMgmt,
          points: 7,
          mgmtId: 'mgmt_custom_1',
          forbidMgmtIds: ['mgmt_wrong_1'],
        },
      ],
    };

    onSaveCase(savedCase);
  };

  const behaviorPreview = buildBehaviorPreviewText({
    emotionalState,
    physicalCondition,
    bodyPosture,
    communicationStyle,
  });

  return (
    <div className="w-full py-2">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 max-w-3xl mx-auto space-y-5">
        <div>
          <h2 className="text-lg font-bold text-white">
            {initialCase
              ? `Editar Estação OSCE — ${initialCase.title}`
              : 'Cadastrar Nova Estação OSCE (30 Pontos)'}
          </h2>
          <p className="text-xs text-slate-400">
            Importe um PDF/texto para a IA preencher automaticamente ou edite os
            campos manualmente.
          </p>
        </div>

        {/* Caixa Inteligente de Importação (Texto ou PDF) */}
        <div className="p-4 rounded-xl bg-slate-950/90 border border-cyan-500/30 space-y-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-cyan-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              Gerar / Preencher com Gemini (Texto ou PDF)
            </span>
          </div>

          <textarea
            rows={3}
            value={aiSourceText}
            onChange={(e) => setAiSourceText(e.target.value)}
            placeholder="Cole aqui o enunciado do caso clínico, checklist, matéria ou instruções (ou anexe um PDF abaixo)..."
            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-medium cursor-pointer"
              >
                <Paperclip className="w-3.5 h-3.5 text-cyan-400" />
                <span>Anexar PDF / Arquivo</span>
              </button>

              {attachedFile && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-cyan-500/15 border border-cyan-500/30 text-cyan-200">
                  <FileText className="w-3.5 h-3.5" />
                  <span className="max-w-[160px] truncate">{attachedFile.name}</span>
                  <button
                    type="button"
                    onClick={() => setAttachedFile(null)}
                    className="text-slate-300 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={extractingAI || (!aiSourceText.trim() && !attachedFile)}
              onClick={handleAutoFillWithAI}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white font-bold cursor-pointer"
            >
              {extractingAI ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Analisando material...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Preencher Campos com IA</span>
                </>
              )}
            </button>
          </div>

          {aiError && <p className="text-rose-400 text-[11px]">{aiError}</p>}
          {aiSuccess && (
            <p className="text-emerald-400 text-[11px] font-medium">
              {aiSuccess}
            </p>
          )}
        </div>

        {/* Formulário de Conferência e Edição */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Título da Estação *
              </label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Icterícia Neonatal"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Especialidade
              </label>
              <select
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              >
                <option value="Pediatria">Pediatria</option>
                <option value="Clínica Médica">Clínica Médica</option>
                <option value="Ginecologia e Obstetrícia">
                  Ginecologia e Obstetrícia
                </option>
                <option value="Cirurgia">Cirurgia</option>
                <option value="Saúde Coletiva">Saúde Coletiva</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Cenário 3D
              </label>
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
              <label className="block text-slate-300 font-semibold mb-1">
                Nome / Idade do Paciente *
              </label>
              <input
                required
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="Ex: Sofia (6 anos)"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Avatar e Voz do Paciente (3D)
              </label>
              <select
                value={patientProfile}
                onChange={(e) => setPatientProfile(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              >
                <option value="baby">
                  Bebê (menos de 2 anos, no colo da mãe/pai)
                </option>
                <option value="child_girl">
                  Criança — Menina (boneca infantil + voz infantil)
                </option>
                <option value="child_boy">
                  Criança — Menino (boneco infantil + voz infantil)
                </option>
                <option value="adult_female">Adulta — Mulher</option>
                <option value="adult_male">Adulto — Homem</option>
                <option value="elderly_female">Idosa — Mulher</option>
                <option value="elderly_male">Idoso — Homem</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Acompanhante (opcional)
              </label>
              <input
                value={accompaniedBy}
                onChange={(e) => {
                  setAccompaniedBy(e.target.value);
                  if (e.target.value.trim() && companionProfile === 'none') {
                    setCompanionProfile('mother');
                  }
                }}
                placeholder="Ex: Mãe (Camila, 31 anos) — deixe vazio se vier só"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Avatar e Voz do Acompanhante (3D)
              </label>
              <select
                value={companionProfile}
                onChange={(e) => setCompanionProfile(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              >
                <option value="none">
                  Sem acompanhante (paciente fala sozinho)
                </option>
                <option value="mother">Mãe (mulher adulta)</option>
                <option value="father">Pai (homem adulto)</option>
                <option value="elderly_female">Avó / Idosa</option>
                <option value="elderly_male">Avô / Idoso</option>
              </select>
            </div>
          </div>

          {/* Comportamento e apresentação do paciente */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
            <div>
              <h3 className="text-xs font-bold text-cyan-300 uppercase tracking-wider">
                Comportamento e apresentação do paciente
              </h3>
              <p className="text-[11px] text-slate-400">
                Orienta a interpretação emocional, o tom de voz e a apresentação
                física do caso.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Estado emocional
                </label>
                <select
                  value={emotionalState}
                  onChange={(e) => setEmotionalState(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
                >
                  {EMOTIONAL_STATES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Condição física
                </label>
                <select
                  value={physicalCondition}
                  onChange={(e) => setPhysicalCondition(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
                >
                  {PHYSICAL_CONDITIONS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Postura corporal
                </label>
                <select
                  value={bodyPosture}
                  onChange={(e) => setBodyPosture(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
                >
                  {BODY_POSTURES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Estilo de comunicação
                </label>
                <select
                  value={communicationStyle}
                  onChange={(e) => setCommunicationStyle(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
                >
                  {COMMUNICATION_STYLES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2 text-[11px] text-slate-300">
              <span className="font-semibold text-cyan-300">
                Interpretação gerada:{' '}
              </span>
              {behaviorPreview}
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">
              Queixa Principal (Fala Inicial)
            </label>
            <input
              value={chiefComplaint}
              onChange={(e) => setChiefComplaint(e.target.value)}
              placeholder="Ex: Doutor, ela está com febre alta e dor de garganta desde ontem."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Pergunta-chave da Anamnese
              </label>
              <input
                value={question1}
                onChange={(e) => setQuestion1(e.target.value)}
                placeholder="Ex: Investigar início da febre e sintomas associados"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Resposta do Paciente/Acompanhante
              </label>
              <input
                value={answer1}
                onChange={(e) => setAnswer1(e.target.value)}
                placeholder="Ex: Começou ontem à noite com 38,8°C e dor para engolir."
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">
              Achados do Exame Físico
            </label>
            <input
              value={examResult}
              onChange={(e) => setExamResult(e.target.value)}
              placeholder="Ex: Orofaringe hiperemiada com exsudato amigdaliano, linfonodomegalia cervical anterior."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Diagnóstico Correto *
              </label>
              <input
                required
                value={correctDiag}
                onChange={(e) => setCorrectDiag(e.target.value)}
                placeholder="Ex: Faringoamigdalite bacteriana aguda"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Diagnóstico Distrator
              </label>
              <input
                value={wrongDiag}
                onChange={(e) => setWrongDiag(e.target.value)}
                placeholder="Ex: Mononucleose infecciosa"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Conduta Esperada
              </label>
              <input
                value={correctMgmt}
                onChange={(e) => setCorrectMgmt(e.target.value)}
                placeholder="Ex: Amoxicilina VO por 10 dias e sintomáticos"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 cursor-pointer"
            >
              {initialCase ? 'Voltar para Lista' : 'Cancelar'}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-bold cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>
                {saving
                  ? 'Salvando...'
                  : initialCase
                  ? 'Salvar Alterações'
                  : 'Salvar Estação'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}