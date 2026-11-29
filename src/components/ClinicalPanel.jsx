import React, { useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  FileSearch,
  HandMetal,
  HeartPulse,
  Keyboard,
  MessageSquare,
  Mic,
  MicOff,
  Send,
  UserCheck,
} from 'lucide-react';

export default function ClinicalPanel({
  caseData,
  stationStarted,
  isSpeaking = false,
  mic,
  inputMode = 'write',
  onChangeInputMode,
  messages,
  sessionState,
  onBasicAction,
  onAskTopic,
  onSendFreeQuestion,
  onDoPhysicalExam,
  onDoLabExam,
  onSelectDiagnosis,
  onToggleManagement,
  onFinishStation,
}) {
  const [activeTab, setActiveTab] = useState('anamnese');
  const [inputText, setInputText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputText.trim() || !stationStarted) return;
    onSendFreeQuestion(inputText.trim());
    setInputText('');
  };

  return (
    <div className="h-full min-h-0 flex flex-col bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden">
      {/* Barra de Ações Básicas + Chavinha Escrever / Microfone */}
      <div className="p-2.5 sm:p-3 bg-slate-950/70 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mr-1">
            Postura:
          </span>

          <button
            type="button"
            disabled={!stationStarted || sessionState.actions.presented}
            onClick={() =>
              onBasicAction('presented', 'Olá, eu sou o médico responsável pelo atendimento hoje.')
            }
            className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium border transition cursor-pointer ${
              sessionState.actions.presented
                ? 'bg-slate-800 border-cyan-500/40 text-cyan-200'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200 disabled:opacity-40'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Apresentar</span>
          </button>

          <button
            type="button"
            disabled={!stationStarted || sessionState.actions.washedHands}
            onClick={() =>
              onBasicAction('washedHands', '*Higienizei as mãos com álcool 70% antes de examinar.*')
            }
            className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium border transition cursor-pointer ${
              sessionState.actions.washedHands
                ? 'bg-slate-800 border-cyan-500/40 text-cyan-200'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200 disabled:opacity-40'
            }`}
          >
            <HandMetal className="w-3.5 h-3.5" />
            <span>Mãos</span>
          </button>
        </div>

        {/* Chavinha Estável: Escrever <-> Microfone */}
        <div
          role="group"
          aria-label="Modo de entrada: Escrever ou Microfone"
          className="flex items-center rounded-lg bg-slate-900 border border-slate-700 p-0.5 shrink-0"
        >
          <button
            type="button"
            onClick={() => onChangeInputMode?.('write')}
            className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
              inputMode === 'write'
                ? 'bg-cyan-600 text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5" />
            <span>Escrever</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeInputMode?.('mic')}
            className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
              inputMode === 'mic'
                ? 'bg-rose-600 text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
            <span>Mic</span>
          </button>
        </div>
      </div>

      {/* Abas Clínicas */}
      <div className="grid grid-cols-3 border-b border-slate-800 bg-slate-950/40 text-xs font-semibold shrink-0">
        <button
          type="button"
          onClick={() => setActiveTab('anamnese')}
          className={`py-2.5 flex items-center justify-center gap-1.5 border-b-2 transition cursor-pointer ${
            activeTab === 'anamnese'
              ? 'border-cyan-400 text-cyan-300 bg-cyan-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Anamnese</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('exame')}
          className={`py-2.5 flex items-center justify-center gap-1.5 border-b-2 transition cursor-pointer ${
            activeTab === 'exame'
              ? 'border-cyan-400 text-cyan-300 bg-cyan-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <HeartPulse className="w-3.5 h-3.5" />
          <span>Exame / Lab</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('conduta')}
          className={`py-2.5 flex items-center justify-center gap-1.5 border-b-2 transition cursor-pointer ${
            activeTab === 'conduta'
              ? 'border-cyan-400 text-cyan-300 bg-cyan-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <ClipboardCheck className="w-3.5 h-3.5" />
          <span>Fechamento</span>
        </button>
      </div>

      {/* Conteúdo das Abas */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-3">
        {activeTab === 'anamnese' && (
          <>
            {/* Histórico de Conversa */}
            <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`p-2.5 rounded-lg text-xs leading-relaxed ${
                    msg.sender === 'doctor'
                      ? 'bg-cyan-500/15 border border-cyan-500/30 text-cyan-100 ml-6'
                      : msg.sender === 'system'
                      ? 'bg-slate-800/80 border border-slate-700 text-slate-300'
                      : 'bg-slate-800 border border-slate-700 text-slate-100 mr-6'
                  }`}
                >
                  <span className="block text-[10px] font-bold uppercase tracking-wider opacity-70 mb-0.5">
                    {msg.sender === 'doctor'
                      ? 'Você'
                      : msg.sender === 'system'
                      ? 'Registro'
                      : caseData.patient.accompaniedBy || caseData.patient.name}
                  </span>
                  {msg.text}
                </div>
              ))}
            </div>

            {/* Perguntas Direcionadas (sem destacar acerto durante a prova) */}
            <div className="pt-2 border-t border-slate-800">
              <p className="text-[11px] font-semibold text-slate-400 mb-2">
                Perguntas de Anamnese:
              </p>
              <div className="space-y-1.5">
                {caseData.anamneseTopics.map((topic) => {
                  const asked = sessionState.askedTopics.includes(topic.id);
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      disabled={!stationStarted || asked}
                      onClick={() => onAskTopic(topic)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs border flex items-center justify-between transition cursor-pointer ${
                        asked
                          ? 'bg-slate-800/50 border-slate-700/60 text-slate-400'
                          : 'bg-slate-800/90 hover:bg-slate-800 border-slate-700 text-slate-200 disabled:opacity-40'
                      }`}
                    >
                      <span>{topic.label}</span>
                      {asked && <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-slate-400" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {activeTab === 'exame' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Exame Físico
              </h3>
              <div className="space-y-2">
                {caseData.physicalExams.map((exam) => {
                  const done = sessionState.doneExams.includes(exam.id);
                  return (
                    <div
                      key={exam.id}
                      className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-slate-100">{exam.label}</span>
                        <button
                          type="button"
                          disabled={!stationStarted || done}
                          onClick={() => onDoPhysicalExam(exam)}
                          className="px-2.5 py-1 rounded bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 text-[11px] font-semibold text-white shrink-0 cursor-pointer"
                        >
                          {done ? 'Realizado' : 'Examinar'}
                        </button>
                      </div>
                      {done && (
                        <p className="text-xs text-slate-200 bg-slate-900/80 border border-slate-700 p-2 rounded">
                          {exam.result}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <FileSearch className="w-3.5 h-3.5 text-slate-400" />
                Exames Complementares
              </h3>
              <div className="space-y-2">
                {caseData.labExams.map((lab) => {
                  const done = sessionState.doneLabs.includes(lab.id);
                  return (
                    <div
                      key={lab.id}
                      className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-slate-100">{lab.label}</span>
                        <button
                          type="button"
                          disabled={!stationStarted || done}
                          onClick={() => onDoLabExam(lab)}
                          className="px-2.5 py-1 rounded bg-slate-700 hover:bg-slate-600 disabled:bg-slate-800 text-[11px] font-semibold text-white shrink-0 cursor-pointer"
                        >
                          {done ? 'Solicitado' : 'Solicitar'}
                        </button>
                      </div>
                      {done && (
                        <p className="text-xs text-slate-200 bg-slate-900/80 border border-slate-700 p-2 rounded">
                          {lab.result}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'conduta' && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                1. Hipótese Diagnóstica
              </label>
              <div className="space-y-1.5">
                {caseData.diagnosisOptions.map((diag) => (
                  <label
                    key={diag}
                    className={`flex items-center gap-2 p-2.5 rounded-lg border text-xs cursor-pointer transition ${
                      sessionState.selectedDiagnosis === diag
                        ? 'bg-cyan-500/15 border-cyan-500 text-cyan-100'
                        : 'bg-slate-800/70 border-slate-700 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <input
                      type="radio"
                      name="diagnosis"
                      disabled={!stationStarted}
                      checked={sessionState.selectedDiagnosis === diag}
                      onChange={() => onSelectDiagnosis(diag)}
                      className="accent-cyan-400"
                    />
                    <span>{diag}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                2. Conduta e Manejo Clínico
              </label>
              <div className="space-y-1.5">
                {caseData.managementOptions.map((opt) => {
                  const checked = sessionState.selectedManagement.includes(opt.id);
                  return (
                    <label
                      key={opt.id}
                      className={`flex items-start gap-2 p-2.5 rounded-lg border text-xs cursor-pointer transition ${
                        checked
                          ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-100'
                          : 'bg-slate-800/70 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <input
                        type="checkbox"
                        disabled={!stationStarted}
                        checked={checked}
                        onChange={() => onToggleManagement(opt.id)}
                        className="mt-0.5 accent-cyan-400"
                      />
                      <span>{opt.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              disabled={!stationStarted}
              onClick={onFinishStation}
              className="w-full py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-xs font-bold uppercase tracking-wider text-white transition cursor-pointer"
            >
              Encerrar Estação
            </button>
          </div>
        )}
      </div>

      {/* Área de Entrada na Anamnese (Escrever ou Microfone) */}
      {activeTab === 'anamnese' && (
        <div className="p-2.5 border-t border-slate-800 bg-slate-950/80 shrink-0">
          {inputMode === 'write' ? (
            <form onSubmit={handleSubmit} className="flex gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                disabled={!stationStarted}
                placeholder={
                  stationStarted
                    ? 'Digite sua pergunta...'
                    : 'Inicie a estação para conversar...'
                }
                className="flex-1 min-w-0 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
              />
              <button
                type="submit"
                disabled={!stationStarted || !inputText.trim()}
                className="px-3 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1 text-xs">
                {mic?.error ? (
                  <span className="text-rose-400 block truncate">{mic.error}</span>
                ) : isSpeaking ? (
                  <span className="text-slate-300 block truncate">Falando...</span>
                ) : mic?.isListening ? (
                  <span className="text-cyan-300 block truncate">
                    {mic?.interimTranscript
                      ? `Ouvindo: "${mic.interimTranscript}"`
                      : 'Ouvindo...'}
                  </span>
                ) : mic?.isSupported ? (
                  <span className="text-slate-300 block truncate">
                    Microfone pronto
                  </span>
                ) : (
                  <span className="text-slate-400 block truncate">
                    Voz indisponível neste navegador; use Escrever
                  </span>
                )}
              </div>

              {mic?.isSupported && (
                <button
                  type="button"
                  disabled={!stationStarted || isSpeaking}
                  onClick={mic.toggleListening}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold border transition flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-40 ${
                    mic.isListening
                      ? 'bg-rose-600/30 border-rose-500 text-rose-100 animate-pulse'
                      : 'bg-cyan-600 hover:bg-cyan-500 border-cyan-500 text-white'
                  }`}
                >
                  {mic.isListening ? (
                    <>
                      <MicOff className="w-4 h-4" />
                      <span>Parar</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4" />
                      <span>Falar</span>
                    </>
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}