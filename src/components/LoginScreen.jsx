import React, { useEffect, useState } from 'react';
import {
  getRedirectResult,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth';
import {
  GraduationCap,
  LogIn,
  ShieldCheck,
  Stethoscope,
  UserCheck,
} from 'lucide-react';
import { auth, googleProvider } from '../services/firebaseClient.js';
import AmbientLoginBackdrop from './AmbientLoginBackdrop.jsx';

const ALLOWED_PROFESSOR_EMAILS = [
  '3512trindade@gmail.com',
];

export default function LoginScreen({
  initialStudentProfile,
  onEnterStudent,
  onEnterProfessor,
}) {
  const [role, setRole] = useState('student');

  // Estado do Estudante
  const [studentName, setStudentName] = useState(initialStudentProfile?.name || '');
  const [titleStyle, setTitleStyle] = useState(initialStudentProfile?.titleStyle || 'Dr.');
  const [avatarGender, setAvatarGender] = useState(
    initialStudentProfile?.avatarGender || 'male'
  );
  const [studentError, setStudentError] = useState('');

  // Estado do Professor (Google Auth)
  const [authError, setAuthError] = useState('');
  const [loadingAuth, setLoadingAuth] = useState(false);

  // Processa o retorno do login via redirecionamento no telemóvel (iOS/Android)
  useEffect(() => {
    if (!auth) return;

    let cancelled = false;
    setLoadingAuth(true);

    getRedirectResult(auth)
      .then(async (result) => {
        if (cancelled || !result?.user) return;
        const userEmail = (result.user.email || '').trim().toLowerCase();
        const allowedList = ALLOWED_PROFESSOR_EMAILS.map((e) => e.trim().toLowerCase());

        if (!allowedList.includes(userEmail)) {
          await signOut(auth);
          if (!cancelled) {
            setRole('professor');
            setAuthError('Esta conta Google não possui permissão de Professor/Preceptor.');
          }
          return;
        }

        if (!cancelled) {
          onEnterProfessor(result.user);
        }
      })
      .catch((err) => {
        console.warn('[Google Redirect Auth]', err);
        if (!cancelled) {
          setRole('professor');
          setAuthError(`Erro no retorno do Google (${err.code || 'falha de rede'}).`);
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingAuth(false);
      });

    return () => {
      cancelled = true;
    };
  }, [onEnterProfessor]);

  const handleSelectTitle = (nextTitle) => {
    setTitleStyle(nextTitle);
    setAvatarGender(nextTitle === 'Dra.' ? 'female' : 'male');
  };

  const handleStudentSubmit = (e) => {
    e.preventDefault();
    const cleanName = studentName.trim();
    if (!cleanName) {
      setStudentError('Informe seu nome para iniciar a simulação.');
      return;
    }
    setStudentError('');
    onEnterStudent({
      name: cleanName,
      titleStyle,
      avatarGender,
    });
  };

  const handleGoogleProfessorLogin = async () => {
    setAuthError('');
    if (!auth || !googleProvider) {
      setAuthError('Firebase Auth não inicializado.');
      return;
    }

    const isMobileDevice =
      typeof navigator !== 'undefined' &&
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    try {
      setLoadingAuth(true);

      // No iPhone/Android usa redirecionamento direto para não ser bloqueado
      if (isMobileDevice) {
        await signInWithRedirect(auth, googleProvider);
        return;
      }

      const result = await signInWithPopup(auth, googleProvider);
      const userEmail = (result.user.email || '').trim().toLowerCase();
      const allowedList = ALLOWED_PROFESSOR_EMAILS.map((e) => e.trim().toLowerCase());

      if (!allowedList.includes(userEmail)) {
        await signOut(auth);
        setAuthError('Esta conta Google não possui permissão de Professor/Preceptor.');
        return;
      }

      onEnterProfessor(result.user);
    } catch (err) {
      console.warn('[Google Auth]', err);
      if (
        err.code === 'auth/popup-blocked' ||
        err.code === 'auth/operation-not-supported-in-this-environment'
      ) {
        await signInWithRedirect(auth, googleProvider);
        return;
      }
      if (err.code !== 'auth/popup-closed-by-user') {
        setAuthError(`Não foi possível autenticar (${err.code || 'erro'}).`);
      }
    } finally {
      setLoadingAuth(false);
    }
  };

  return (
    <div className="relative min-h-dvh w-full flex items-center justify-center p-4 text-slate-100 overflow-y-auto">
      <AmbientLoginBackdrop />

      <div className="relative z-10 w-full max-w-md rounded-2xl bg-slate-950/90 border border-slate-800 p-6 shadow-2xl backdrop-blur-md">
        {/* Logo do Programa */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center text-cyan-400 mb-3">
            <Stethoscope className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            OSCE <span className="text-cyan-400">Live!</span> 3D
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Plataforma de Simulação Clínica Objetiva
          </p>
        </div>

        {/* Abas de Perfil */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-900 border border-slate-800 mb-5">
          <button
            type="button"
            onClick={() => setRole('student')}
            className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              role === 'student'
                ? 'bg-cyan-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Estudante</span>
          </button>

          <button
            type="button"
            onClick={() => setRole('professor')}
            className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              role === 'professor'
                ? 'bg-amber-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Professor</span>
          </button>
        </div>

        {role === 'student' ? (
          <form onSubmit={handleStudentSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Seu nome
              </label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Ex: Igor Freitas"
                className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Você será chamado no simulador por este nome.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Tratamento
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {['Dr.', 'Dra.'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => handleSelectTitle(t)}
                      className={`py-2 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                        titleStyle === t
                          ? 'bg-cyan-500/20 border-cyan-500 text-cyan-200'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Personagem 3D
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'male', label: 'Masculino' },
                    { id: 'female', label: 'Feminino' },
                  ].map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setAvatarGender(g.id)}
                      className={`py-2 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                        avatarGender === g.id
                          ? 'bg-cyan-500/20 border-cyan-500 text-cyan-200'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {studentError && (
              <p className="text-xs text-rose-400 bg-rose-950/40 border border-rose-500/30 rounded-lg px-3 py-2">
                {studentError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-xs font-bold uppercase tracking-wider text-white flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <UserCheck className="w-4 h-4" />
              <span>Entrar na Simulação</span>
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <p className="text-xs text-slate-300 leading-relaxed">
              Acesso exclusivo para docentes e preceptores criarem, editarem e publicarem
              estações clínicas em tempo real para os alunos.
            </p>

            {authError && (
              <p className="text-xs text-rose-400 bg-rose-950/40 border border-rose-500/30 rounded-lg px-3 py-2">
                {authError}
              </p>
            )}

            <button
              type="button"
              disabled={loadingAuth}
              onClick={handleGoogleProfessorLogin}
              className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-xs font-bold uppercase tracking-wider text-white flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>{loadingAuth ? 'Conectando...' : 'Entrar com Google'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}