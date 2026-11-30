import React, { useEffect, useState } from 'react';
import { signOut } from 'firebase/auth';
import { LogOut, Play } from 'lucide-react';
import { INITIAL_CASES } from './data/initialCases.js';
import { auth } from './services/firebaseClient.js';
import { subscribeToCases, saveCaseToFirestore } from './services/casesService.js';
import { speechService } from './services/speechService.js';
import { evaluateStation } from './services/evaluator.js';
import { generatePatientReply } from './services/geminiService.js';
import LoginScreen from './components/LoginScreen.jsx';
import CaseSelectionScreen from './components/CaseSelectionScreen.jsx';
import HeaderBar from './components/HeaderBar.jsx';
import SceneViewport from './components/SceneViewport.jsx';
import ClinicalPanel from './components/ClinicalPanel.jsx';
import EvaluationModal from './components/EvaluationModal.jsx';
import CaseCreatorModal from './components/CaseCreatorModal.jsx';
import { useSpeechRecognition } from './hooks/useSpeechRecognition.js';

const DEFAULT_STUDENT_PROFILE = {
  name: '',
  titleStyle: 'Dr.',
  avatarGender: 'male',
};

const createEmptySession = () => ({
  actions: { presented: false, washedHands: false, politeTone: true },
  askedTopics: [],
  doneExams: [],
  doneLabs: [],
  selectedDiagnosis: '',
  selectedManagement: [],
});

export default function App() {
  const [sessionRole, setSessionRole] = useState(null); // null | 'student' | 'professor'
  const [studentStep, setStudentStep] = useState('cases'); // 'cases' | 'simulation'
  const [professorUser, setProfessorUser] = useState(null);

  const [studentProfile, setStudentProfile] = useState(() => {
    if (typeof window === 'undefined') return DEFAULT_STUDENT_PROFILE;
    try {
      const saved = JSON.parse(localStorage.getItem('osce_student_profile'));
      return {
        name: saved?.name || '',
        titleStyle: saved?.titleStyle === 'Dra.' ? 'Dra.' : 'Dr.',
        avatarGender: saved?.avatarGender === 'female' ? 'female' : 'male',
      };
    } catch {
      return DEFAULT_STUDENT_PROFILE;
    }
  });

  const [cases, setCases] = useState(INITIAL_CASES);
  const [selectedCaseId, setSelectedCaseId] = useState(INITIAL_CASES[0].id);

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
  const [savingCase, setSavingCase] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToCases((loadedCases) => {
      setCases(loadedCases);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (cases.length > 0 && !cases.some((c) => c.id === selectedCaseId)) {
      setSelectedCaseId(cases[0].id);
    }
  }, [cases, selectedCaseId]);

  const mic = useSpeechRecognition({
    lang: 'pt-BR',
    disabled:
      sessionRole !== 'student' ||
      studentStep !== 'simulation' ||
      !stationStarted ||
      isSpeaking ||
      Boolean(evaluation),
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

  useEffect(() => {
    speechService.onStateChange = (speaking) => setIsSpeaking(speaking);
    return () => {
      speechService.stop();
    };
  }, []);

  useEffect(() => {
    setTimeLeft(activeCase.durationSeconds);
    setStationStarted(false);
    setMessages([]);
    setSessionState(createEmptySession());
    setEvaluation(null);
    speechService.stop();
  }, [activeCase.id]);

  useEffect(() => {
    if (
      sessionRole !== 'student' ||
      studentStep !== 'simulation' ||
      !stationStarted ||
      evaluation
    ) {
      return;
    }
    if (timeLeft <= 0) {
      handleFinishStation();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [sessionRole, studentStep, stationStarted, timeLeft, evaluation]);

  const handleEnterStudent = (profile) => {
    setStudentProfile(profile);
    if (typeof window !== 'undefined') {
      localStorage.setItem('osce_student_profile', JSON.stringify(profile));
    }
    setProfessorUser(null);
    setStudentStep('cases');
    setSessionRole('student');
  };

  const handleSelectCaseFromList = (caseId) => {
    setSelectedCaseId(caseId);
    setEvaluation(null);
    setStationStarted(false);
    setStudentStep('simulation');
  };

  const handleBackToCases = () => {
    if (stationStarted) return;
    speechService.stop();
    setEvaluation(null);
    setStudentStep('cases');
  };

  const handleEnterProfessor = (user) => {
    setProfessorUser(user);
    setSessionRole('professor');
  };

  const handleLogout = async () => {
    speechService.stop();
    setStationStarted(false);
    setEvaluation(null);
    setStudentStep('cases');
    if (sessionRole === 'professor' && auth) {
      try {
        await signOut(auth);
      } catch (err) {
        console.warn('[Logout Professor]', err);
      }
    }
    setProfessorUser(null);
    setSessionRole(null);
  };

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
        text: `Estação iniciada — ${activeCase.specialty} (${Math.floor(
          activeCase.durationSeconds / 60
        )} min).`,
      },
      introMsg,
    ]);

    speechService.speak(activeCase.patient.chiefComplaint, activeCase);
  };

  const handleBasicAction = (actionKey, logText) => {
    const doctorPrefix = studentProfile?.name
      ? `${studentProfile.titleStyle} ${studentProfile.name}`
      : studentProfile?.titleStyle || 'Médico(a)';

    const personalizedText =
      actionKey === 'presented'
        ? `Olá, eu sou ${doctorPrefix}, responsável pelo atendimento hoje.`
        : logText;

    setSessionState((prev) => ({
      ...prev,
      actions: { ...prev.actions, [actionKey]: true },
    }));
    setMessages((prev) => [...prev, { sender: 'doctor', text: personalizedText }]);
  };

  const handleSendFreeQuestion = async (text) => {
    const normalized = text.toLowerCase();
    const matchedTopic = activeCase.anamneseTopics.find((t) =>
      t.keywords.some((kw) => normalized.includes(kw))
    );

    const localFallback = matchedTopic
      ? matchedTopic.response
      : 'Não saberia dizer com certeza sobre isso.';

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
      studentProfile,
    });

    setMessages((prev) => [...prev, { sender: 'patient', text: reply }]);
    speechService.speak(reply, activeCase);
  };

  const handleDoPhysicalExam = (exam) => {
    setSessionState((prev) => ({
      ...prev,
      doneExams: [...prev.doneExams, exam.id],
    }));
    setMessages((prev) => [
      ...prev,
      { sender: 'system', text: `Exame físico: ${exam.label} → ${exam.result}` },
    ]);
  };

  const handleDoLabExam = (lab) => {
    setSessionState((prev) => ({
      ...prev,
      doneLabs: [...prev.doneLabs, lab.id],
    }));
    setMessages((prev) => [
      ...prev,
      { sender: 'system', text: `Exame complementar: ${lab.label} → ${lab.result}` },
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

  const handleSaveNewCase = async (newCase) => {
    try {
      setSavingCase(true);
      const savedCase = await saveCaseToFirestore(newCase, professorUser?.email || '');
      setCases((prev) => {
        const exists = prev.some((c) => c.id === savedCase.id);
        return exists
          ? prev.map((c) => (c.id === savedCase.id ? savedCase : c))
          : [...prev, savedCase];
      });
      setSelectedCaseId(savedCase.id);
    } finally {
      setSavingCase(false);
    }
  };

  if (!sessionRole) {
    return (
      <LoginScreen
        initialStudentProfile={studentProfile}
        onEnterStudent={handleEnterStudent}
        onEnterProfessor={handleEnterProfessor}
      />
    );
  }

  if (sessionRole === 'professor') {
    return (
      <div className="min-h-dvh w-full flex flex-col bg-slate-950 text-slate-100">
        <header className="min-h-16 px-4 lg:px-6 py-2.5 border-b border-slate-800 bg-slate-950 flex items-center justify-between gap-3">
          <div>
            <h1 className="text-sm sm:text-base font-bold text-white">
              Painel do Professor — Gestão de Casos OSCE
            </h1>
            <p className="text-[11px] text-slate-400">
              {professorUser?.email || 'Docente autenticado'} • {cases.length} caso(s) disponível(is)
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-100 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sair</span>
          </button>
        </header>

        <main className="flex-1 min-h-0 p-3 lg:p-4">
          <CaseCreatorModal
            apiKey={apiKey}
            onSaveApiKey={handleSaveApiKey}
            onSaveCase={handleSaveNewCase}
            onCancel={handleLogout}
            saving={savingCase}
          />
        </main>
      </div>
    );
  }

  if (studentStep === 'cases') {
    return (
      <CaseSelectionScreen
        cases={cases}
        studentProfile={studentProfile}
        onSelectCase={handleSelectCaseFromList}
        onBackToLogin={handleLogout}
      />
    );
  }

  const sceneCaseData = {
    ...activeCase,
    doctorGender: studentProfile.avatarGender,
  };

  return (
    <div className="min-h-dvh lg:h-dvh w-full flex flex-col bg-slate-950 text-slate-100 overflow-x-hidden">
      <HeaderBar
        timeLeft={timeLeft}
        stationStarted={stationStarted}
        voiceEnabled={voiceEnabled}
        onToggleVoice={handleToggleVoice}
        studentProfile={studentProfile}
        onBackToCases={handleBackToCases}
        onLogout={handleLogout}
      />

      <main className="flex-1 min-h-0 p-3 lg:p-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 h-60 sm:h-72 lg:h-full relative shrink-0">
          <SceneViewport
            caseData={sceneCaseData}
            isSpeaking={isSpeaking}
            stationStarted={stationStarted}
            washedHands={sessionState.actions.washedHands}
          />

          {!stationStarted && !evaluation && (
            <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-xs rounded-xl flex flex-col items-center justify-center p-4 sm:p-6 text-center">
              <span className="px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-xs font-semibold mb-2.5">
                {activeCase.specialty}
              </span>
              <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-white max-w-md">
                {activeCase.title}
              </h2>
              <p className="text-xs text-slate-300 max-w-md mt-2">
                Paciente: <strong>{activeCase.patient.name}</strong>
              </p>
              <button
                type="button"
                onClick={handleStartStation}
                className="mt-4 sm:mt-5 flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-xs sm:text-sm font-bold text-white shadow-lg shadow-cyan-950/60 transition cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Iniciar Estação
              </button>
            </div>
          )}
        </div>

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
            onSendFreeQuestion={handleSendFreeQuestion}
            onDoPhysicalExam={handleDoPhysicalExam}
            onDoLabExam={handleDoLabExam}
            onSelectDiagnosis={handleSelectDiagnosis}
            onToggleManagement={handleToggleManagement}
            onFinishStation={handleFinishStation}
          />
        </div>
      </main>

      <EvaluationModal
        evaluation={evaluation}
        caseData={activeCase}
        onRestart={handleStartStation}
      />
    </div>
  );
}