import React, { useEffect, useState } from 'react';
import { signInWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import { GraduationCap, LogIn, ShieldCheck, Stethoscope } from 'lucide-react';
import {
  auth,
  googleProvider,
  subscribeToAuthUser,
} from '../services/firebaseClient.js';

export default function LoginScreen({
  initialStudentProfile,
  onEnterStudent,
  onEnterProfessor,
}) {
  const [roleTab, setRoleTab] = useState('student'); // 'student' | 'professor'

  // Dados do aluno
  const [studentName, setStudentName] = useState(initialStudentProfile?.name || '');
  const [titleStyle, setTitleStyle] = useState(
    initialStudentProfile?.titleStyle === 'Dra.' ? 'Dra.' : 'Dr.'
  );
  const [avatarGender, setAvatarGender] = useState(
    initialStudentProfile?.avatarGender === 'female' ? 'female' : 'male'
  );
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

  const handleStudentSubmit = (e) => {
    e.preventDefault();
    const cleanName = studentName.trim();
    if (!cleanName) {
      setStudentError('Informe seu nome para iniciar o atendimento.');
      return;
    }
    setStudentError('');
    onEnterStudent({
      name: cleanName,
      titleStyle,
      avatarGender,
    });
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
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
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
    <div className="min-h-dvh w-full bg-slate-950 text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-slate-900/95 border border-slate-800 p-5 sm:p-6 shadow-2xl space-y-5">
        <div className="text-center space-y-1.5">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 mx-auto">
            <Stethoscope className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold text-white">Simulador OSCE 3D</h1>
          <p className="text-xs text-slate-400">
            Selecione seu perfil para acessar as estações clínicas
          </p>
        </div>

        {/* Seletor Aluno / Professor */}
        <div className="grid grid-cols-2 rounded-xl bg-slate-950 border border-slate-800 p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setRoleTab('student');
              setAuthError('');
            }}
            className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer ${
              roleTab === 'student'
                ? 'bg-cyan-600 text-white'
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
                ? 'bg-indigo-600 text-white'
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
              className="w-full py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold uppercase tracking-wider transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Entrar como Estudante</span>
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