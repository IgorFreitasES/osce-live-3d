import React, { useEffect, useState } from 'react';
import { Play } from 'lucide-react';
import { INITIAL_CASES } from './data/initialCases.js';
import { speechService } from './services/speechService.js';
import { evaluateStation } from './services/evaluator.js';
import { generatePatientReply } from './services/geminiService.js';
import HeaderBar from './components/HeaderBar.jsx';
import SceneViewport from './components/SceneViewport.jsx';
import ClinicalPanel from './components/ClinicalPanel.jsx';
import EvaluationModal from './components/EvaluationModal.jsx';
import CaseCreatorModal from './components/CaseCreatorModal.jsx';
import { useSpeechRecognition } from './hooks/useSpeechRecognition.js';

const createEmptySession = () => ({
  actions: { presented: false, washedHands: false, politeTone: true },
  askedTopics: [],
  doneExams: [],
  doneLabs: [],
  selectedDiagnosis: '',
  selectedManagement: [],
});

export default function App() {
  const [cases, setCases] = useState(INITIAL_CASES);
  const [selectedCaseId, setSelectedCaseId] = useState(INITIAL_CASES[0].id);
  const [viewMode, setViewMode] = useState('student'); // 'student' | 'creator'

  const activeCase = cases.find((c) => c.id === selectedCaseId) || cases[0];

  const [stationStarted, setStationStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(activeCase.durationSeconds);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const [inputMode, setInputMode] = useState(() => {
    if (typeof window === 'undefined') return 'write';
    return localStorage.getItem('osce_input_mode') === 'mic' ? 'mic' : 'write';
  });

  const [apiKey, setApiKey] = useState(() => {
    if (typeof window === 'undefined') return '';
    return localStorage.getItem('osce_gemini_key') || '';
  });

  const [messages, setMessages] = useState([]);
  const [sessionState, setSessionState] = useState(createEmptySession());
  const [evaluation, setEvaluation] = useState(null);

  const mic = useSpeechRecognition({
    lang: 'pt-BR',
    disabled: !stationStarted || isSpeaking || Boolean(evaluation),
    onTranscript: (spokenText) => {
      handleSendFreeQuestion(spokenText);
    },
  });

  const handleChangeInputMode = (mode) => {
    const nextMode = mode === 'mic' ? 'mic' : 'write';
    setInputMode(nextMode);
    if (typeof window !== 'undefined') {
      localStorage.setItem('osce_input_mode', nextMode);
    }
    if (nextMode === 'write' && mic?.isListening) {
      mic.stopListening();
    }
  };

  // Sincroniza estado visual quando o sintetizador de voz fala
  useEffect(() => {
    speechService.onStateChange = (speaking) => setIsSpeaking(speaking);
    return () => {
      speechService.stop();
    };
  }, []);

  // Atualiza tempo quando troca de caso
  useEffect(() => {
    setTimeLeft(activeCase.durationSeconds);
    setStationStarted(false);
    setMessages([]);
    setSessionState(createEmptySession());
    setEvaluation(null);
    speechService.stop();
  }, [activeCase]);

  // Cronômetro regressivo
  useEffect(() => {
    if (!stationStarted || evaluation) return;
    if (timeLeft <= 0) {
      handleFinishStation();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [stationStarted, timeLeft, evaluation]);

  const handleSaveApiKey = (value) => {
    const clean = value.trim();
    setApiKey(clean);
    if (typeof window !== 'undefined') {
      if (clean) localStorage.setItem('osce_gemini_key', clean);
      else localStorage.removeItem('osce_gemini_key');
    }
  };

  const handleToggleVoice = () => {
    const next = !voiceEnabled;
    setVoiceEnabled(next);
    speechService.setEnabled(next);
  };

  const handleStartStation = () => {
    setStationStarted(true);
    setEvaluation(null);
    setSessionState(createEmptySession());
    setTimeLeft(activeCase.durationSeconds);

    const introMsg = {
      sender: 'patient',
      text: activeCase.patient.chiefComplaint,
    };
    setMessages([
      {
        sender: 'system',
        text: `Estação iniciada (${activeCase.specialty}). Você tem ${Math.floor(
          activeCase.durationSeconds / 60
        )} minutos para conduzir anamnese, exame físico, diagnóstico e manejo.`,
      },
      introMsg,
    ]);

    speechService.speak(activeCase.patient.chiefComplaint, activeCase);
  };

  const handleBasicAction = (actionKey, logText) => {
    setSessionState((prev) => ({
      ...prev,
      actions: { ...prev.actions, [actionKey]: true },
    }));
    setMessages((prev) => [...prev, { sender: 'doctor', text: logText }]);
  };

  const handleAskTopic = (topic) => {
    setSessionState((prev) => ({
      ...prev,
      askedTopics: prev.askedTopics.includes(topic.id)
        ? prev.askedTopics
        : [...prev.askedTopics, topic.id],
    }));

    setMessages((prev) => [
      ...prev,
      { sender: 'doctor', text: topic.label },
      { sender: 'patient', text: topic.response },
    ]);

    speechService.speak(topic.response, activeCase);
  };

  const handleSendFreeQuestion = async (text) => {
    const normalized = text.toLowerCase();
    const matchedTopic = activeCase.anamneseTopics.find((t) =>
      t.keywords.some((kw) => normalized.includes(kw))
    );

    const localFallback = matchedTopic
      ? matchedTopic.response
      : 'Não saberia dizer com certeza sobre isso, doutor, mas o que mais preocupa mesmo é o quadro que te contei.';

    if (matchedTopic) {
      setSessionState((prev) => ({
        ...prev,
        askedTopics: prev.askedTopics.includes(matchedTopic.id)
          ? prev.askedTopics
          : [...prev.askedTopics, matchedTopic.id],
      }));
    }

    setMessages((prev) => [...prev, { sender: 'doctor', text }]);

    const { text: reply } = await generatePatientReply({
      apiKey,
      caseData: activeCase,
      messages,
      userQuestion: text,
      fallbackReply: localFallback,
    });

    setMessages((prev) => [...prev, { sender: 'patient', text: reply }]);
    speechService.speak(reply, activeCase);
  };

  const handleDoPhysicalExam = (exam) => {
    setTimeLeft((prev) => Math.max(0, prev - exam.timeCost));
    setSessionState((prev) => ({
      ...prev,
      doneExams: [...prev.doneExams, exam.id],
    }));
    setMessages((prev) => [
      ...prev,
      { sender: 'system', text: `Exame físico realizado: ${exam.label} → ${exam.result}` },
    ]);
  };

  const handleDoLabExam = (lab) => {
    setTimeLeft((prev) => Math.max(0, prev - lab.timeCost));
    setSessionState((prev) => ({
      ...prev,
      doneLabs: [...prev.doneLabs, lab.id],
    }));
    setMessages((prev) => [
      ...prev,
      { sender: 'system', text: `Exame solicitado: ${lab.label} → ${lab.result}` },
    ]);
  };

  const handleSelectDiagnosis = (diag) => {
    setSessionState((prev) => ({ ...prev, selectedDiagnosis: diag }));
  };

  const handleToggleManagement = (mgmtId) => {
    setSessionState((prev) => {
      const exists = prev.selectedManagement.includes(mgmtId);
      return {
        ...prev,
        selectedManagement: exists
          ? prev.selectedManagement.filter((id) => id !== mgmtId)
          : [...prev.selectedManagement, mgmtId],
      };
    });
  };

  const handleFinishStation = () => {
    speechService.stop();
    setStationStarted(false);
    const result = evaluateStation(activeCase, sessionState);
    setEvaluation(result);
  };

  const handleSaveNewCase = (newCase) => {
    setCases((prev) => [...prev, newCase]);
    setSelectedCaseId(newCase.id);
    setViewMode('student');
  };

  return (
    <div className="min-h-dvh lg:h-dvh w-full flex flex-col bg-slate-950 text-slate-100 overflow-x-hidden">
      <HeaderBar
        cases={cases}
        selectedCaseId={selectedCaseId}
        onSelectCase={setSelectedCaseId}
        timeLeft={timeLeft}
        stationStarted={stationStarted}
        voiceEnabled={voiceEnabled}
        onToggleVoice={handleToggleVoice}
        viewMode={viewMode}
        onToggleViewMode={() =>
          setViewMode((prev) => (prev === 'student' ? 'creator' : 'student'))
        }
      />

      {viewMode === 'creator' ? (
        <CaseCreatorModal
          apiKey={apiKey}
          onSaveApiKey={handleSaveApiKey}
          onSaveCase={handleSaveNewCase}
          onCancel={() => setViewMode('student')}
        />
      ) : (
        <main className="flex-1 min-h-0 p-3 lg:p-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Coluna Esquerda: Cenário 3D */}
          <div className="lg:col-span-7 h-60 sm:h-72 lg:h-full relative shrink-0">
            <SceneViewport
              caseData={activeCase}
              isSpeaking={isSpeaking}
              stationStarted={stationStarted}
            />

            {!stationStarted && !evaluation && (
              <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-xs rounded-xl flex flex-col items-center justify-center p-4 sm:p-6 text-center">
                <span className="px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-xs font-semibold mb-2.5">
                  {activeCase.specialty} • 30 Pontos
                </span>
                <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-white max-w-md">
                  {activeCase.title}
                </h2>
                <p className="text-xs text-slate-300 max-w-md mt-2 leading-relaxed">
                  Paciente: <strong>{activeCase.patient.name}</strong>. Ao iniciar, o paciente
                  entrará no ambiente e você terá {Math.floor(activeCase.durationSeconds / 60)}{' '}
                  minutos para concluir a estação.
                </p>
                <button
                  type="button"
                  onClick={handleStartStation}
                  className="mt-4 sm:mt-5 flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-xs sm:text-sm font-bold text-white shadow-lg shadow-cyan-950/60 transition cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  Iniciar Estação OSCE Live!
                </button>
              </div>
            )}
          </div>

          {/* Coluna Direita: Painel Clínico */}
          <div className="lg:col-span-5 min-h-0 flex-1 lg:h-full flex flex-col">
            <ClinicalPanel
              caseData={activeCase}
              stationStarted={stationStarted}
              isSpeaking={isSpeaking}
              mic={mic}
              inputMode={inputMode}
              onChangeInputMode={handleChangeInputMode}
              messages={messages}
              sessionState={sessionState}
              onBasicAction={handleBasicAction}
              onAskTopic={handleAskTopic}
              onSendFreeQuestion={handleSendFreeQuestion}
              onDoPhysicalExam={handleDoPhysicalExam}
              onDoLabExam={handleDoLabExam}
              onSelectDiagnosis={handleSelectDiagnosis}
              onToggleManagement={handleToggleManagement}
              onFinishStation={handleFinishStation}
            />
          </div>
        </main>
      )}

      <EvaluationModal
        evaluation={evaluation}
        caseData={activeCase}
        onRestart={handleStartStation}
      />
    </div>
  );
}