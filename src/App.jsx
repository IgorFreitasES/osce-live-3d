import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { signOut } from 'firebase/auth';
import {
  Building2,
  Clock,
  Filter,
  LogOut,
  Pencil,
  Play,
  Plus,
  Trash2,
  User,
} from 'lucide-react';
import {
  buildCasesForDoctorGender,
  INITIAL_CASES,
} from './data/initialCases.js';
import { auth, subscribeToAuthUser } from './services/firebaseClient.js';
import {
  deleteCaseFromFirestore,
  saveCaseToFirestore,
  subscribeToCases,
} from './services/casesService.js';
import { speechService } from './services/speechService.js';
import { evaluateStation } from './services/evaluator.js';
import {
  analyzeDoctorSpeechLocal,
  generatePatientReply,
} from './services/geminiService.js';
import LoginScreen from './components/LoginScreen.jsx';
import CaseSelectionScreen from './components/CaseSelectionScreen.jsx';
import HeaderBar from './components/HeaderBar.jsx';
import SceneViewport from './components/SceneViewport.jsx';
import ClinicalPanel from './components/ClinicalPanel.jsx';
import EvaluationModal from './components/EvaluationModal.jsx';
import CaseCreatorModal from './components/CaseCreatorModal.jsx';
import { useSpeechRecognition } from './hooks/useSpeechRecognition.js';
import { useRealtimePatient } from './hooks/useRealtimePatient.js';

const DEFAULT_STUDENT_PROFILE = {
  sessionId: '',
  name: '',
  titleStyle: 'Dr.',
  avatarGender: 'male',
  sexo: 'masculino',
};

const createEmptySession = () => ({
  actions: { presented: false, washedHands: false, politeTone: true },
  askedTopics: [],
  doneExams: [],
  doneLabs: [],
  selectedDiagnosis: '',
  selectedManagement: [],
});

function resolveDoctorGender(profile) {
  if (
    profile?.avatarGender === 'female' ||
    profile?.titleStyle === 'Dra.' ||
    profile?.gender === 'female'
  ) {
    return 'female';
  }
  return 'male';
}

function applyDoctorSalutationToCases(rawCases, doctorGender) {
  const defaultMap = new Map(
    buildCasesForDoctorGender(doctorGender).map((item) => [item.id, item])
  );
  const targetSalutation = doctorGender === 'female' ? 'Doutora' : 'Doutor';

  return rawCases.map((item) => {
    const templateMatch = defaultMap.get(item.id);
    if (templateMatch && !item.isCustomCase) {
      return {
        ...templateMatch,
        ...item,
        patient: {
          ...templateMatch.patient,
          ...item.patient,
          chiefComplaint: templateMatch.patient.chiefComplaint,
        },
        doctorGender,
      };
    }

    const updatedComplaint = item.patient?.chiefComplaint
      ? item.patient.chiefComplaint.replace(
          /\b(Doutor|Doutora|Dr\.|Dra\.)\b/gi,
          targetSalutation
        )
      : item.patient?.chiefComplaint;

    return {
      ...item,
      patient: {
        ...item.patient,
        chiefComplaint: updatedComplaint,
      },
      doctorGender,
    };
  });
}

export default function App() {
  const [sessionRole, setSessionRole] = useState(null); // null | 'student' | 'professor'
  const [studentStep, setStudentStep] = useState('cases'); // 'cases' | 'simulation'
  const [professorUser, setProfessorUser] = useState(null);
  const [isLeavingLogin, setIsLeavingLogin] = useState(false);

  // Navegação e filtros do Painel do Professor
  const [professorView, setProfessorView] = useState('list'); // 'list' | 'form'
  const [editingCase, setEditingCase] = useState(null);
  const [profScenarioFilter, setProfScenarioFilter] = useState('all'); // 'all' | 'consultorio' | 'enfermaria'
  const [profSpecialtyFilter, setProfSpecialtyFilter] = useState('all');
  const [deletingCaseId, setDeletingCaseId] = useState(null);

  const [studentProfile, setStudentProfile] = useState(() => {
    if (typeof window === 'undefined') return DEFAULT_STUDENT_PROFILE;
    try {
      const saved = JSON.parse(localStorage.getItem('osce_student_profile'));
      return {
        sessionId: saved?.sessionId || '',
        name: saved?.name || '',
        titleStyle: saved?.titleStyle === 'Dra.' ? 'Dra.' : 'Dr.',
        avatarGender: saved?.avatarGender === 'female' ? 'female' : 'male',
        sexo:
          saved?.sexo ||
          (saved?.avatarGender === 'female' ? 'feminino' : 'masculino'),
      };
    } catch {
      return DEFAULT_STUDENT_PROFILE;
    }
  });

  const doctorGender = useMemo(
    () => resolveDoctorGender(studentProfile),
    [studentProfile]
  );
  const doctorSalutation = doctorGender === 'female' ? 'Doutora' : 'Doutor';

  const [rawCases, setRawCases] = useState(INITIAL_CASES);
  const cases = useMemo(
    () => applyDoctorSalutationToCases(rawCases, doctorGender),
    [rawCases, doctorGender]
  );

  const [selectedCaseId, setSelectedCaseId] = useState(INITIAL_CASES[0].id);

  const activeCase = cases.find((c) => c.id === selectedCaseId) || cases[0];

  const [stationStarted, setStationStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(activeCase.durationSeconds);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [voiceEngine, setVoiceEngine] = useState('browser'); // 'browser' | 'openai'
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [handWashActive, setHandWashActive] = useState(false); // animação de lavar as mãos (dura alguns segundos)
  const handWashTimerRef = useRef(null);

  const [inputMode, setInputMode] = useState(() => {
    if (typeof window === 'undefined') return 'write';
    return localStorage.getItem('osce_input_mode') === 'mic' ? 'mic' : 'write';
  });

  const [micMode, setMicMode] = useState(() => {
    if (typeof window === 'undefined') return 'auto';
    return localStorage.getItem('osce_mic_mode') === 'manual' ? 'manual' : 'auto';
  });

  const [messages, setMessages] = useState([]);
  const [sessionState, setSessionState] = useState(createEmptySession());
  const [evaluation, setEvaluation] = useState(null);
  const [savingCase, setSavingCase] = useState(false);

  const sceneCaseData = useMemo(
    () => ({
      ...activeCase,
      doctorGender,
      doctorSalutation,
    }),
    [activeCase, doctorGender, doctorSalutation]
  );

  const realtimeEnabled =
    sessionRole === 'student' &&
    studentStep === 'simulation' &&
    stationStarted &&
    voiceEnabled &&
    voiceEngine === 'openai' &&
    !evaluation;

  const trackDoctorUtterance = useCallback(
    (doctorText) => {
      const normalized = String(doctorText || '').toLowerCase();
      const speechAnalysis = analyzeDoctorSpeechLocal(doctorText);
      const matchedTopic = activeCase.anamneseTopics.find((t) =>
        t.keywords.some((kw) => normalized.includes(kw))
      );

      if (speechAnalysis.washedHands) {
        setHandWashActive(true);
        if (handWashTimerRef.current) clearTimeout(handWashTimerRef.current);
        handWashTimerRef.current = setTimeout(() => setHandWashActive(false), 7000);
      }

      setSessionState((prev) => ({
        ...prev,
        actions: {
          ...prev.actions,
          presented: prev.actions.presented || speechAnalysis.presented,
          washedHands: prev.actions.washedHands || speechAnalysis.washedHands,
        },
        askedTopics:
          matchedTopic && !prev.askedTopics.includes(matchedTopic.id)
            ? [...prev.askedTopics, matchedTopic.id]
            : prev.askedTopics,
      }));

      return matchedTopic;
    },
    [activeCase.anamneseTopics]
  );

  const handleRealtimeDoctorTranscript = useCallback(
    (spokenText) => {
      if (!spokenText) return;
      trackDoctorUtterance(spokenText);
      setMessages((prev) => [...prev, { sender: 'doctor', text: spokenText }]);
    },
    [trackDoctorUtterance]
  );

  const handleRealtimePatientTranscript = useCallback(
    (replyText) => {
      if (!replyText) return;
      const sanitizedReply = replyText.replace(
        /\b(Doutor|Dr\.)\b/g,
        doctorGender === 'female' ? 'Doutora' : 'Doutor'
      );
      setMessages((prev) => [...prev, { sender: 'patient', text: sanitizedReply }]);
    },
    [doctorGender]
  );

  const handleRealtimeSpeakingChange = useCallback(
    (speaking) => {
      if (realtimeEnabled) {
        setIsSpeaking(speaking);
      }
    },
    [realtimeEnabled]
  );

  const handleRealtimeError = useCallback((errMsg, info = {}) => {
    console.warn('[Realtime Patient]', errMsg);
    if (info.fatal) {
      // sem microfone/conexão: avisa no chat e volta para a voz do navegador + texto
      setMessages((prev) => [
        ...prev,
        {
          sender: 'system',
          text: `Voz em tempo real indisponível: ${errMsg} Usando a voz do navegador; você pode escrever suas perguntas.`,
        },
      ]);
      setVoiceEngine('browser');
    }
  }, []);

  const realtimePatient = useRealtimePatient({
    enabled: realtimeEnabled,
    caseData: sceneCaseData,
    studentProfile: {
      ...studentProfile,
      avatarGender: doctorGender,
      titleStyle: doctorGender === 'female' ? 'Dra.' : 'Dr.',
      doctorSalutation,
    },
    onSpeakingChange: handleRealtimeSpeakingChange,
    onDoctorTranscript: handleRealtimeDoctorTranscript,
    onPatientTranscript: handleRealtimePatientTranscript,
    onError: handleRealtimeError,
  });

  const isRealtimeConnected =
    realtimeEnabled && realtimePatient.status === 'connected';

  useEffect(() => {
    speechService.setVoiceEngine(voiceEngine);
  }, [voiceEngine]);

  useEffect(() => {
    const unsubscribe = subscribeToCases((loadedCases) => {
      if (Array.isArray(loadedCases) && loadedCases.length > 0) {
        setRawCases(loadedCases);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubscribeAuth = subscribeToAuthUser((user) => {
      if (user) {
        setProfessorUser(user);
        setSessionRole((prev) => (prev === null ? 'professor' : prev));
      } else if (sessionRole === 'professor') {
        setProfessorUser(null);
        setSessionRole(null);
      }
    });
    return () => unsubscribeAuth();
  }, [sessionRole]);

  useEffect(() => {
    if (cases.length > 0 && !cases.some((c) => c.id === selectedCaseId)) {
      setSelectedCaseId(cases[0].id);
    }
  }, [cases, selectedCaseId]);

  const specialties = useMemo(() => {
    const set = new Set(cases.map((c) => c.specialty).filter(Boolean));
    return Array.from(set);
  }, [cases]);

  const filteredProfessorCases = useMemo(() => {
    return cases.filter((item) => {
      const matchScenario =
        profScenarioFilter === 'all' ||
        (item.scenario || 'consultorio') === profScenarioFilter;
      const matchSpecialty =
        profSpecialtyFilter === 'all' || item.specialty === profSpecialtyFilter;
      return matchScenario && matchSpecialty;
    });
  }, [cases, profScenarioFilter, profSpecialtyFilter]);

  const mic = useSpeechRecognition({
    lang: 'pt-BR',
    micMode,
    disabled:
      sessionRole !== 'student' ||
      studentStep !== 'simulation' ||
      !stationStarted ||
      isSpeaking ||
      Boolean(evaluation) ||
      realtimeEnabled,
    onTranscript: (spokenText) => {
      handleSendFreeQuestion(spokenText);
    },
  });

  const micForPanel = useMemo(
    () => ({
      ...mic,
      error: realtimeEnabled ? '' : mic.error,
      interimTranscript: realtimeEnabled ? '' : mic.interimTranscript,
      isListening: realtimeEnabled ? false : mic.isListening,
    }),
    [mic, realtimeEnabled]
  );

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

  const handleChangeMicMode = (mode) => {
    const nextMicMode = mode === 'manual' ? 'manual' : 'auto';
    if (mic?.isListening) {
      mic.stopListening();
    }
    setMicMode(nextMicMode);
    if (typeof window !== 'undefined') {
      localStorage.setItem('osce_mic_mode', nextMicMode);
    }
  };

  useEffect(() => {
    speechService.onStateChange = (speaking) => {
      if (!realtimeEnabled) {
        setIsSpeaking(speaking);
      }
    };
    return () => {
      speechService.stop();
    };
  }, [realtimeEnabled]);

  useEffect(() => {
    setTimeLeft(activeCase.durationSeconds);
    setStationStarted(false);
    setMessages([]);
    setSessionState(createEmptySession());
    setEvaluation(null);
    speechService.stop();
    realtimePatient.disconnect();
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
    const resolvedGender = resolveDoctorGender(profile);
    const normalizedProfile = {
      ...studentProfile,
      ...profile,
      sessionId: profile?.sessionId || studentProfile?.sessionId || '',
      avatarGender: resolvedGender,
      titleStyle: resolvedGender === 'female' ? 'Dra.' : 'Dr.',
      sexo:
        profile?.sexo ||
        (resolvedGender === 'female' ? 'feminino' : 'masculino'),
    };
    setStudentProfile(normalizedProfile);
    if (typeof window !== 'undefined') {
      localStorage.setItem(
        'osce_student_profile',
        JSON.stringify(normalizedProfile)
      );
    }
    setProfessorUser(null);
    setStudentStep('cases');
    setIsLeavingLogin(true);
    setTimeout(() => {
      setSessionRole('student');
      setIsLeavingLogin(false);
    }, 180);
  };

  const handleSelectCaseFromList = (caseId) => {
    setSelectedCaseId(caseId);
    setEvaluation(null);
    setStationStarted(false);
    setStudentStep('simulation');
  };

  const handleBackToCases = () => {
    speechService.stop();
    realtimePatient.disconnect();
    if (mic?.isListening) {
      mic.stopListening();
    }
    setStationStarted(false);
    setEvaluation(null);
    setStudentStep('cases');
  };

  const handleCancelStation = () => {
    speechService.stop();
    realtimePatient.disconnect();
    if (mic?.isListening) {
      mic.stopListening();
    }
    setStationStarted(false);
    setEvaluation(null);
    setMessages([]);
    setSessionState(createEmptySession());
    setTimeLeft(activeCase.durationSeconds);
    setStudentStep('cases');
  };

  const handleFinalizeEvaluation = () => {
    speechService.stop();
    realtimePatient.disconnect();
    if (mic?.isListening) {
      mic.stopListening();
    }
    setEvaluation(null);
    setStationStarted(false);
    setStudentStep('cases');
  };

  const handleEnterProfessor = (user) => {
    setProfessorUser(user);
    setEditingCase(null);
    setProfessorView('list');
    setIsLeavingLogin(true);
    setTimeout(() => {
      setSessionRole('professor');
      setIsLeavingLogin(false);
    }, 180);
  };

  const handleLogout = async () => {
    speechService.stop();
    realtimePatient.disconnect();
    if (mic?.isListening) {
      mic.stopListening();
    }
    setStationStarted(false);
    setEvaluation(null);
    setMessages([]);
    setSessionState(createEmptySession());
    setStudentStep('cases');
    setProfessorView('list');
    setEditingCase(null);
    if (auth?.currentUser) {
      try {
        await signOut(auth);
      } catch (err) {
        console.warn('[Logout Professor]', err);
      }
    }
    setProfessorUser(null);
    setSessionRole(null);
  };

  const handleToggleVoice = () => {
    const next = !voiceEnabled;
    setVoiceEnabled(next);
    speechService.setEnabled(next);
    if (!next) {
      realtimePatient.disconnect();
    }
  };

  const handleToggleVoiceEngine = () => {
    setVoiceEngine((prev) => {
      const next = prev === 'openai' ? 'browser' : 'openai';
      speechService.stop();
      if (next !== 'openai') {
        realtimePatient.disconnect();
      }
      speechService.setVoiceEngine(next);
      return next;
    });
  };

  const handleStartStation = () => {
    setStationStarted(true);
    setEvaluation(null);
    setSessionState(createEmptySession());
    setTimeLeft(activeCase.durationSeconds);

    const isRealtimeMode = voiceEnabled && voiceEngine === 'openai';

    if (isRealtimeMode) {
      setMessages([
        {
          sender: 'system',
          text: `Estação iniciada — ${activeCase.specialty} (${Math.floor(
            activeCase.durationSeconds / 60
          )} min). Inicie falando ou escrevendo.`,
        },
      ]);
      return;
    }

    const complaintText = activeCase.patient.chiefComplaint.replace(
      /\b(Doutor|Doutora|Dr\.|Dra\.)\b/gi,
      doctorSalutation
    );

    const introMsg = {
      sender: 'patient',
      text: complaintText,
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

    speechService.speak(complaintText, {
      ...activeCase,
      doctorGender,
    });
  };

  const handleSendFreeQuestion = async (text) => {
    const cleanText = String(text || '').trim();
    if (!cleanText) return;

    const matchedTopic = trackDoctorUtterance(cleanText);
    const localFallback = matchedTopic
      ? matchedTopic.response
      : `Não saberia dizer com certeza sobre isso, ${doctorSalutation.toLowerCase()}.`;

    setMessages((prev) => [...prev, { sender: 'doctor', text: cleanText }]);

    // Voz em tempo real conectada: a pergunta digitada vai para o MESMO paciente da sessão de voz
    if (isRealtimeConnected && realtimePatient.sendText(cleanText)) {
      return;
    }

    try {
      const { text: reply } = await generatePatientReply({
        caseData: {
          ...activeCase,
          doctorGender,
          doctorSalutation,
        },
        messages,
        userQuestion: cleanText,
        fallbackReply: localFallback,
        studentProfile: {
          ...studentProfile,
          avatarGender: doctorGender,
          titleStyle: doctorGender === 'female' ? 'Dra.' : 'Dr.',
          doctorSalutation,
        },
      });

      const rawReply = reply || localFallback;
      const sanitizedReply = rawReply.replace(
        /\b(Doutor|Dr\.)\b/g,
        doctorGender === 'female' ? 'Doutora' : 'Doutor'
      );

      setMessages((prev) => [...prev, { sender: 'patient', text: sanitizedReply }]);

      if (!isRealtimeConnected) {
        speechService.speak(sanitizedReply, {
          ...activeCase,
          doctorGender,
        });
      }
    } catch (err) {
      console.warn('[handleSendFreeQuestion]', err);
      setMessages((prev) => [...prev, { sender: 'patient', text: localFallback }]);
      if (!isRealtimeConnected) {
        speechService.speak(localFallback, {
          ...activeCase,
          doctorGender,
        });
      }
    }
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
    realtimePatient.disconnect();
    if (mic?.isListening) {
      mic.stopListening();
    }
    setStationStarted(false);
    const result = evaluateStation(activeCase, sessionState);
    setEvaluation(result);
  };

  const handleSaveNewCase = async (newCase) => {
    try {
      setSavingCase(true);
      const savedCase = await saveCaseToFirestore(newCase, professorUser?.email || '');
      setRawCases((prev) => {
        const exists = prev.some((c) => c.id === savedCase.id);
        return exists
          ? prev.map((c) => (c.id === savedCase.id ? savedCase : c))
          : [...prev, savedCase];
      });
      setSelectedCaseId(savedCase.id);
      setEditingCase(null);
      setProfessorView('list');
    } finally {
      setSavingCase(false);
    }
  };

  const handleDeleteCase = async (caseItem) => {
    if (!caseItem?.id) return;
    const confirmed =
      typeof window === 'undefined'
        ? true
        : window.confirm(`Deseja realmente apagar a estação "${caseItem.title}"?`);
    if (!confirmed) return;

    try {
      setDeletingCaseId(caseItem.id);
      await deleteCaseFromFirestore(caseItem.id);
      setRawCases((prev) => prev.filter((c) => c.id !== caseItem.id));
      if (selectedCaseId === caseItem.id) {
        const remaining = rawCases.filter((c) => c.id !== caseItem.id);
        setSelectedCaseId(remaining[0]?.id || INITIAL_CASES[0].id);
      }
    } finally {
      setDeletingCaseId(null);
    }
  };

  if (!sessionRole) {
    return (
      <div
        className={`transition-opacity duration-200 ${
          isLeavingLogin ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <LoginScreen
          initialStudentProfile={studentProfile}
          onEnterStudent={handleEnterStudent}
          onEnterProfessor={handleEnterProfessor}
        />
      </div>
    );
  }

  if (sessionRole === 'professor') {
    return (
      <div className="min-h-dvh w-full flex flex-col bg-slate-950 text-slate-100 osce-screen-enter">
        <header className="min-h-16 px-4 lg:px-6 py-2.5 border-b border-slate-800 bg-slate-950 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            <h1 className="text-sm sm:text-base font-bold text-white">
              Painel do Professor — Gestão de Casos OSCE
            </h1>
            <p className="text-[11px] text-slate-400">
              {professorUser?.email || 'Docente autenticado'} • {cases.length} caso(s)
              disponível(is)
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setEditingCase(null);
                setProfessorView('list');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                professorView === 'list'
                  ? 'bg-cyan-600 border-cyan-500 text-white'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              Casos ({cases.length})
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingCase(null);
                setProfessorView('form');
              }}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                professorView === 'form' && !editingCase
                  ? 'bg-cyan-600 border-cyan-500 text-white'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Novo Caso</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-100 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sair</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-3 sm:p-5 max-w-5xl w-full mx-auto">
          {professorView === 'list' ? (
            <div className="space-y-4">
              {/* Menu de filtros */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-900/90 border border-slate-800 px-4 py-3.5">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-200">
                  <Filter className="w-4 h-4 text-cyan-400" />
                  <span>Filtrar estações:</span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                  <select
                    value={profScenarioFilter}
                    onChange={(e) => setProfScenarioFilter(e.target.value)}
                    className="flex-1 sm:w-44 rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
                  >
                    <option value="all">Todos os ambientes</option>
                    <option value="consultorio">Consultório</option>
                    <option value="enfermaria">Enfermaria</option>
                  </select>

                  <select
                    value={profSpecialtyFilter}
                    onChange={(e) => setProfSpecialtyFilter(e.target.value)}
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

              {/* Lista de casos com Editar e Apagar */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredProfessorCases.map((item) => {
                  const isEnfermaria = item.scenario === 'enfermaria';
                  const durationMin = Math.max(
                    1,
                    Math.round((item.durationSeconds || 420) / 60)
                  );

                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 flex flex-col justify-between gap-4 shadow-lg"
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
                              {item.patient?.accompaniedBy
                                ? ` • ${item.patient.accompaniedBy}`
                                : ''}
                            </span>
                          </p>
                          <p className="flex items-center gap-1.5 text-slate-400">
                            <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                            <span>Duração: {durationMin} min</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCase(item);
                            setProfessorView('form');
                          }}
                          className="flex-1 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-cyan-200 flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Editar</span>
                        </button>

                        <button
                          type="button"
                          disabled={deletingCaseId === item.id}
                          onClick={() => handleDeleteCase(item)}
                          className="py-2 px-3 rounded-xl bg-rose-950/50 hover:bg-rose-900/60 border border-rose-500/30 disabled:opacity-50 text-xs font-semibold text-rose-200 flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>
                            {deletingCaseId === item.id ? 'Apagando...' : 'Apagar'}
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {filteredProfessorCases.length === 0 && (
                <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-8 text-center text-xs sm:text-sm text-slate-400">
                  Nenhuma estação encontrada com os filtros selecionados.
                </div>
              )}
            </div>
          ) : (
            <CaseCreatorModal
              initialCase={editingCase}
              onSaveCase={handleSaveNewCase}
              onCancel={() => {
                setEditingCase(null);
                setProfessorView('list');
              }}
              saving={savingCase}
            />
          )}
        </main>
      </div>
    );
  }

  if (studentStep === 'cases') {
    return (
      <div key="cases-screen" className="osce-screen-enter">
        <CaseSelectionScreen
          cases={cases}
          studentProfile={{
            ...studentProfile,
            avatarGender: doctorGender,
            titleStyle: doctorGender === 'female' ? 'Dra.' : 'Dr.',
          }}
          onSelectCase={handleSelectCaseFromList}
          onBackToLogin={handleLogout}
        />
      </div>
    );
  }

  return (
    <div className="min-h-dvh w-full flex flex-col bg-slate-950 text-slate-100 osce-screen-enter">
      <HeaderBar
        timeLeft={timeLeft}
        stationStarted={stationStarted}
        voiceEnabled={voiceEnabled}
        onToggleVoice={handleToggleVoice}
        voiceEngine={voiceEngine}
        onToggleVoiceEngine={handleToggleVoiceEngine}
        studentProfile={{
          ...studentProfile,
          avatarGender: doctorGender,
          titleStyle: doctorGender === 'female' ? 'Dra.' : 'Dr.',
        }}
        onBackToCases={handleBackToCases}
        onCancelStation={handleCancelStation}
        onLogout={handleLogout}
      />

      <main className="flex-1 p-3 lg:p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:h-[calc(100dvh-4rem)] lg:min-h-0">
        <div className="lg:col-span-7 h-60 sm:h-72 lg:h-full relative shrink-0">
          <SceneViewport
            caseData={sceneCaseData}
            isSpeaking={isSpeaking}
            stationStarted={stationStarted}
            washedHands={handWashActive}
          />

          {stationStarted && voiceEnabled && voiceEngine === 'openai' && (
            <div className="pointer-events-none absolute top-3 left-3 right-3 flex justify-center">
              <div className="px-3.5 py-1.5 rounded-full bg-slate-950/85 border border-emerald-500/40 text-emerald-200 text-[11px] sm:text-xs font-medium shadow-lg backdrop-blur-xs">
                Inicie falando ou escrevendo
              </div>
            </div>
          )}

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

        <div className="lg:col-span-5 lg:h-full lg:min-h-0 flex flex-col">
          <ClinicalPanel
            caseData={sceneCaseData}
            stationStarted={stationStarted}
            isSpeaking={isSpeaking}
            mic={micForPanel}
            isRealtimeMode={realtimeEnabled}
            realtimeStatus={realtimePatient.status}
            inputMode={inputMode}
            onChangeInputMode={handleChangeInputMode}
            micMode={micMode}
            onChangeMicMode={handleChangeMicMode}
            messages={messages}
            sessionState={sessionState}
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
        caseData={sceneCaseData}
        onRestart={handleStartStation}
        onFinalize={handleFinalizeEvaluation}
      />
    </div>
  );
}