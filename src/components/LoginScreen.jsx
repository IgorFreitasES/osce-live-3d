import React, { useEffect, useState } from 'react';
import { signInWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import { GraduationCap, LogIn, ShieldCheck, Stethoscope } from 'lucide-react';
import {
  auth,
  googleProvider,
  subscribeToAuthUser,
} from '../services/firebaseClient.js';
import { registerStudentAccessLog } from '../services/osceSession.js';
import MedicalPatternBackground from './MedicalPatternBackground.jsx';

const FONT_STYLES = {
  body: { fontFamily: "'Inter', system-ui, -apple-system, sans-serif" },
  display: {
    fontFamily: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
  },
  titleGlow: {
    fontFamily: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
    letterSpacing: '0.06em',
    textShadow:
      '0 0 18px rgba(34, 211, 238, 0.38), 0 0 38px rgba(6, 182, 212, 0.18)',
  },
};

export default function LoginScreen({
  initialStudentProfile,
  onEnterStudent,
  onEnterProfessor,
}) {
  const [roleTab, setRoleTab] = useState('student'); // 'student' | 'professor'

  // Dados do aluno
  const [studentName, setStudentName] = useState(
    initialStudentProfile?.name || ''
  );
  const [titleStyle, setTitleStyle] = useState(
    initialStudentProfile?.titleStyle === 'Dra.' ? 'Dra.' : 'Dr.'
  );
  const [avatarGender, setAvatarGender] = useState(
    initialStudentProfile?.avatarGender === 'female' ? 'female' : 'male'
  );
  const [studentLoading, setStudentLoading] = useState(false);
  const [studentError, setStudentError] = useState('');

  // Dados do professor
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    const unsubscribe = subscribeToAuthUser((user) => {
      if (user) {
        onEnterProfessor?.(user);
      }
    });
    return () => unsubscribe();
  }, [onEnterProfessor]);

  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    const cleanName = studentName.trim();
    if (cleanName.length < 2) {
      setStudentError(
        'Informe seu nome (mínimo 2 caracteres) para iniciar o atendimento.'
      );
      return;
    }

    try {
      setStudentLoading(true);
      setStudentError('');
      const profile = await registerStudentAccessLog({
        name: cleanName,
        titleStyle,
        avatarGender,
      });
      onEnterStudent(profile);
    } catch (err) {
      console.warn('[Log Acesso Estudante]', err);
      setStudentError(
        'Não foi possível registrar seu acesso agora. Tente novamente.'
      );
    } finally {
      setStudentLoading(false);
    }
  };

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    if (!auth) {
      setAuthError('Autenticação Firebase não configurada.');
      return;
    }
    try {
      setAuthLoading(true);
      setAuthError('');
      const cred = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      onEnterProfessor?.(cred.user);
    } catch (err) {
      console.warn('[Login Professor Email]', err);
      setAuthError('E-mail ou senha inválidos.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (!auth || !googleProvider) {
      setAuthError('Login com Google não disponível no momento.');
      return;
    }
    try {
      setAuthLoading(true);
      setAuthError('');
      const cred = await signInWithPopup(auth, googleProvider);
      onEnterProfessor?.(cred.user);
    } catch (err) {
      console.warn('[Login Professor Google]', err);
      setAuthError('Não foi possível concluir o login com Google.');
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <div
      style={FONT_STYLES.body}
      className="relative min-h-dvh w-full text-slate-100 flex items-center justify-center p-4 overflow-x-hidden"
    >
      {/* Fundo claro interativo com estetoscópios e seringas */}
      <MedicalPatternBackground />

      {/* Nuvem de sonho flutuante com leve transparência e rastro inclinado para a esquerda */}
      <aside
        aria-label="Recado do autor"
        className="relative sm:fixed sm:top-5 sm:left-3 z-10 w-full max-w-[330px] mb-4 sm:mb-0 self-start sm:self-auto"
      >
        <div className="relative rounded-3xl bg-slate-900/75 backdrop-blur-md border-2 border-slate-700/70 px-4 py-3.5 text-xs leading-relaxed text-slate-100 shadow-2xl">
          {/* Pequenos gomos suaves no topo para reforçar formato de nuvem */}
          <span
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute -top-2.5 left-6 w-7 h-5 rounded-full bg-slate-900/75 border-t-2 border-l-2 border-slate-700/70"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute -top-3 left-16 w-9 h-6 rounded-full bg-slate-900/75 border-t-2 border-slate-700/70"
          />

          <p>
            Bons estudos!! espero que seja util e que consiga ajudar voces de
            alguma forma. Me passem o feedback!
          </p>

          <div className="mt-3 flex items-center justify-between gap-3">
            <span
              className="font-medium text-cyan-300"
              style={FONT_STYLES.display}
            >
              Com carinho Igor :)
            </span>

            {/* Imagens dentro da nuvem com corações piscantes ao redor */}
            <div className="relative flex items-center gap-2 shrink-0 pt-1 pr-1">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-2 -left-1.5 text-sm text-pink-400 animate-pulse drop-shadow"
              >
                ♥
              </span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-2.5 left-9 text-xs text-rose-400 animate-bounce drop-shadow"
              >
                ♥
              </span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-2 -right-1 text-sm text-pink-400 animate-pulse drop-shadow"
              >
                ♥
              </span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-1.5 left-5 text-xs text-pink-300 animate-pulse drop-shadow"
              >
                ♡
              </span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 -right-1 text-sm text-rose-400 animate-bounce drop-shadow"
              >
                ♥
              </span>

              <img
                src={`${import.meta.env.BASE_URL}dog-coracao.jpg`}
                alt="Cachorro com coração rosa"
                className="w-14 h-14 rounded-xl object-cover border border-pink-400/50 shadow-sm"
              />
              <img
                src={`${import.meta.env.BASE_URL}beijx-lindx.gif`}
                alt="Um beijx lindx"
                className="w-14 h-14 rounded-xl object-cover border border-pink-400/50 shadow-sm"
              />
            </div>
          </div>
        </div>

        {/* Ponta de fumaça inclinada para a esquerda, sumindo no limite da tela */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden sm:flex flex-col items-start mt-1.5 gap-1.5"
        >
          <span className="ml-6 w-4 h-4 rounded-full bg-slate-900/65 backdrop-blur-xs border border-slate-700/60 opacity-85 animate-pulse" />
          <span className="ml-3 w-3 h-3 rounded-full bg-slate-900/45 border border-slate-700/45 opacity-60 animate-pulse" />
          <span className="ml-1 w-2 h-2 rounded-full bg-slate-900/25 border border-slate-700/25 opacity-35" />
          <span className="ml-0 w-1.5 h-1.5 rounded-full bg-slate-900/10 opacity-15" />
        </div>
      </aside>

      {/* Caixa escura principal de login contrastando com o fundo claro */}
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-slate-900/95 border border-slate-800 p-5 sm:p-6 shadow-2xl space-y-5">
        <div className="text-center space-y-1.5">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 mx-auto shadow-[0_0_20px_rgba(34,211,238,0.22)]">
            <Stethoscope className="w-5 h-5" />
          </div>
          <h1
            style={FONT_STYLES.titleGlow}
            className="text-2xl font-extrabold text-cyan-50"
          >
            Simulador OSCE 3D
          </h1>
          <p className="text-xs text-slate-400">
            Selecione seu perfil para acessar as estações clínicas
          </p>
        </div>

        {/* Seletor Aluno / Professor */}
        <div
          style={FONT_STYLES.display}
          className="grid grid-cols-2 rounded-xl bg-slate-950 border border-slate-800 p-1 text-xs font-bold tracking-wide"
        >
          <button
            type="button"
            onClick={() => {
              setRoleTab('student');
              setAuthError('');
            }}
            className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer ${
              roleTab === 'student'
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Estudante</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setRoleTab('professor');
              setStudentError('');
            }}
            className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer ${
              roleTab === 'professor'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Professor</span>
          </button>
        </div>

        {roleTab === 'student' ? (
          <form onSubmit={handleStudentSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Seu Nome *
              </label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Ex: Igor"
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Tratamento
                </label>
                <select
                  value={titleStyle}
                  onChange={(e) => setTitleStyle(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-slate-100 focus:outline-none focus:border-cyan-500"
                >
                  <option value="Dr.">Doutor</option>
                  <option value="Dra.">Doutora</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Avatar Médico (3D)
                </label>
                <select
                  value={avatarGender}
                  onChange={(e) => setAvatarGender(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-slate-100 focus:outline-none focus:border-cyan-500"
                >
                  <option value="male">Masculino</option>
                  <option value="female">Feminino</option>
                </select>
              </div>
            </div>

            {studentError && <p className="text-rose-400">{studentError}</p>}

            <button
              type="submit"
              disabled={studentLoading}
              style={FONT_STYLES.display}
              className="w-full py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-bold uppercase tracking-wider transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-cyan-950/50"
            >
              <LogIn className="w-4 h-4" />
              <span>
                {studentLoading
                  ? 'Registrando entrada...'
                  : 'Entrar como Estudante'}
              </span>
            </button>
          </form>
        ) : (
          <div className="space-y-4 text-xs">
            <form onSubmit={handleEmailLogin} className="space-y-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  E-mail institucional ou docente
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="professor@instituicao.edu.br"
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Senha
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {authError && <p className="text-rose-400">{authError}</p>}

              <button
                type="submit"
                disabled={authLoading}
                style={FONT_STYLES.display}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold uppercase tracking-wider transition cursor-pointer"
              >
                {authLoading ? 'Entrando...' : 'Entrar no Painel'}
              </button>
            </form>

            <div className="pt-2 border-t border-slate-800">
              <button
                type="button"
                disabled={authLoading}
                onClick={handleGoogleLogin}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 border border-slate-700 text-slate-100 font-semibold transition cursor-pointer"
              >
                Continuar com Google
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}