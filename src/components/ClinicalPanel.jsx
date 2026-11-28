import React, { useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  FileSearch,
  HandMetal,
  HeartPulse,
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
    <div className="h-full flex flex-col bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden">
      {/* Barra de Ações Básicas (Postura OSCE) */}
      <div className="p-3 bg-slate-950/70 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Postura OSCE:
        </span>
        <div className="flex flex-wrap gap-1.5">
          <button
            disabled={!stationStarted || sessionState.actions.presented}
            onClick={() =>
              onBasicAction('presented', 'Olá, eu sou o médico responsável pelo atendimento hoje.')
            }
            className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium border transition ${
              sessionState.actions.presented
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200 disabled:opacity-40'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            Apresentar-se
          </button>

          <button
            disabled={!stationStarted || sessionState.actions.washedHands}
            onClick={() =>
              onBasicAction('washedHands', '*Higienizei as mãos com álcool 70% antes de examinar.*')
            }
            className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium border transition ${
              sessionState.actions.washedHands
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200 disabled:opacity-40'
            }`}
          >
            <HandMetal className="w-3.5 h-3.5" />
            Lavar Mãos
          </button>
        </div>
      </div>

      {/* Abas Clínicas */}
      <div className="grid grid-cols-3 border-b border-slate-800 bg-slate-950/40 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('anamnese')}
          className={`py-2.5 flex items-center justify-center gap-1.5 border-b-2 transition ${
            activeTab === 'anamnese'
              ? 'border-cyan-400 text-cyan-300 bg-cyan-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          Anamnese
        </button>

        <button
          onClick={() => setActiveTab('exame')}
          className={`py-2.5 flex items-center justify-center gap-1.5 border-b-2 transition ${
            activeTab === 'exame'
              ? 'border-cyan-400 text-cyan-300 bg-cyan-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <HeartPulse className="w-3.5 h-3.5" />
          Exame / Lab
        </button>

        <button
          onClick={() => setActiveTab('conduta')}
          className={`py-2.5 flex items-center justify-center gap-1.5 border-b-2 transition ${
            activeTab === 'conduta'
              ? 'border-cyan-400 text-cyan-300 bg-cyan-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <ClipboardCheck className="w-3.5 h-3.5" />
          Fechamento
        </button>
      </div>

      {/* Conteúdo das Abas */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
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
                      ? 'bg-slate-800/80 border border-slate-700 text-slate-300 italic'
                      : 'bg-slate-800 border border-slate-700 text-slate-100 mr-6'
                  }`}
                >
                  <span className="block text-[10px] font-bold uppercase tracking-wider opacity-70 mb-0.5">
                    {msg.sender === 'doctor'
                      ? 'Você (Médico)'
                      : msg.sender === 'system'
                      ? 'Avaliador / Sistema'
                      : caseData.patient.accompaniedBy || caseData.patient.name}
                  </span>
                  {msg.text}
                </div>
              ))}
            </div>

            {/* Perguntas Direcionadas */}
            <div className="pt-2 border-t border-slate-800">
              <p className="text-[11px] font-semibold text-slate-400 mb-2">
                Perguntas Rápidas da Anamnese:
              </p>
              <div className="space-y-1.5">
                {caseData.anamneseTopics.map((topic) => {
                  const asked = sessionState.askedTopics.includes(topic.id);
                  return (
                    <button
                      key={topic.id}
                      disabled={!stationStarted || asked}
                      onClick={() => onAskTopic(topic)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs border flex items-center justify-between transition ${
                        asked
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                          : 'bg-slate-800/90 hover:bg-slate-800 border-slate-700 text-slate-200 disabled:opacity-40'
                      }`}
                    >
                      <span>{topic.label}</span>
                      {asked && <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-400" />}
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
                Exame Físico Direcionado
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
                          disabled={!stationStarted || done}
                          onClick={() => onDoPhysicalExam(exam)}
                          className="px-2.5 py-1 rounded bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 text-[11px] font-semibold text-white shrink-0"
                        >
                          {done ? 'Realizado' : `Examinar (-${exam.timeCost}s)`}
                        </button>
                      </div>
                      {done && (
                        <p className="text-xs text-emerald-300 bg-emerald-950/50 border border-emerald-500/30 p-2 rounded">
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
                <FileSearch className="w-3.5 h-3.5 text-amber-400" />
                Exames Complementares (Avalie necessidade!)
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
                          disabled={!stationStarted || done}
                          onClick={() => onDoLabExam(lab)}
                          className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 text-[11px] font-semibold text-white shrink-0"
                        >
                          {done ? 'Solicitado' : `Solicitar (-${lab.timeCost}s)`}
                        </button>
                      </div>
                      {done && (
                        <p className="text-xs text-amber-200 bg-amber-950/40 border border-amber-500/30 p-2 rounded">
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
                1. Hipótese Diagnóstica Principal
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
                2. Conduta e Manejo Clínico (Marque todas aplicáveis)
              </label>
              <div className="space-y-1.5">
                {caseData.managementOptions.map((opt) => {
                  const checked = sessionState.selectedManagement.includes(opt.id);
                  return (
                    <label
                      key={opt.id}
                      className={`flex items-start gap-2 p-2.5 rounded-lg border text-xs cursor-pointer transition ${
                        checked
                          ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-100'
                          : 'bg-slate-800/70 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <input
                        type="checkbox"
                        disabled={!stationStarted}
                        checked={checked}
                        onChange={() => onToggleManagement(opt.id)}
                        className="mt-0.5 accent-emerald-400"
                      />
                      <span>{opt.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <button
              disabled={!stationStarted}
              onClick={onFinishStation}
              className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-emerald-950/50 transition"
            >
              Encerrar Estação e Gerar Nota (30 pts)
            </button>
          </div>
        )}
      </div>

      {/* Input Livre de Pergunta ao Paciente */}
      {activeTab === 'anamnese' && (
        <div className="p-2.5 border-t border-slate-800 bg-slate-950/70 space-y-1.5">
          {(mic?.isListening || mic?.interimTranscript || mic?.error) && (
            <div className="flex items-center justify-between text-[11px] px-1">
              <span className={mic?.error ? 'text-rose-400' : 'text-cyan-300 truncate'}>
                {mic?.error
                  ? mic.error
                  : mic?.interimTranscript
                  ? `Ouvindo: "${mic.interimTranscript}"`
                  : 'Fale agora sua pergunta ao paciente...'}
              </span>
              {mic?.isListening && (
                <button
                  type="button"
                  onClick={mic.stopListening}
                  className="text-slate-400 hover:text-slate-200 underline ml-2 shrink-0 cursor-pointer"
                >
                  Parar
                </button>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={!stationStarted}
              placeholder={
                stationStarted
                  ? 'Pergunte livremente (ex: teve febre? tem sangue nas fezes?)'
                  : 'Inicie a estação para conversar...'
              }
              className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
            />

            {mic?.isSupported && (
              <button
                type="button"
                disabled={!stationStarted || isSpeaking}
                onClick={mic.toggleListening}
                title={
                  !stationStarted
                    ? 'Inicie a estação para usar o microfone'
                    : isSpeaking
                    ? 'Aguarde o paciente terminar de falar'
                    : mic.isListening
                    ? 'Parar captura de voz'
                    : 'Falar pergunta ao vivo'
                }
                className={`px-3 py-2 rounded-lg border transition flex items-center justify-center cursor-pointer disabled:opacity-40 ${
                  mic.isListening
                    ? 'bg-rose-600/25 border-rose-500 text-rose-200 animate-pulse'
                    : 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
                }`}
              >
                {mic.isListening ? (
                  <MicOff className="w-4 h-4" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
              </button>
            )}

            <button
              type="submit"
              disabled={!stationStarted || !inputText.trim()}
              className="px-3 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}