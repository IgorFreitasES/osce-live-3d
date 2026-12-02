import { useCallback, useEffect, useRef, useState } from 'react';
import { buildPatientSystemPrompt } from '../services/geminiService.js';
import { inferSpeakerProfile } from '../services/speechService.js';

const DEFAULT_WORKER_URL =
  import.meta.env.VITE_WORKER_URL ||
  import.meta.env.VITE_GEMINI_WORKER_URL ||
  'https://osce-gemini-proxy.igortrindade2019freitas.workers.dev';

function resolveRealtimeSessionUrl() {
  if (typeof window !== 'undefined' && window.__OSCE_WORKER_URL__) {
    return String(window.__OSCE_WORKER_URL__).replace(/\/+$/, '') + '/realtime-session';
  }
  return String(DEFAULT_WORKER_URL).replace(/\/+$/, '') + '/realtime-session';
}

function buildRealtimeOpeningGuidance(caseData, studentProfile) {
  const isFemale =
    studentProfile?.titleStyle === 'Dra.' ||
    studentProfile?.avatarGender === 'female' ||
    studentProfile?.gender === 'female' ||
    caseData?.doctorGender === 'female';
  const titleWord = isFemale ? 'Doutora' : 'Doutor';
  const rawName = String(studentProfile?.name || '').trim();
  const firstName = rawName ? rawName.split(/\s+/)[0] : '';
  const doctorRef = firstName ? `${titleWord} ${firstName}` : titleWord;

  return [
    `Dinâmica de abertura da consulta: o médico (${doctorRef}) pode começar cumprimentando, se apresentando, perguntando seu nome e perguntando o que está acontecendo.`,
    'Não interrompa nem fale por cima enquanto o médico estiver se apresentando.',
    'Quando o médico cumprimentar ou perguntar seu nome/o que está acontecendo, responda com naturalidade: diga seu nome (e o do paciente, se for acompanhante) e traga a queixa principal do caso de forma humana e espontânea.',
    'Se o médico já for direto ao ponto perguntando o que está sentindo, responda direto ao motivo da consulta sem enrolação.',
  ].join(' ');
}

/**
 * true  = o paciente só responde DEPOIS que a transcrição da fala do médico é validada
 *         (impede resposta a ruído, eco ou "alucinações" em outro idioma). Adiciona ~0,3 a 0,6 s.
 * false = resposta automática assim que o servidor detecta o fim da fala (mais rápido, menos seguro).
 */
const GATED_RESPONSES = true;

const ROLE_LOCK = [
  'REGRAS INEGOCIÁVEIS DE PAPEL E IDIOMA (valem acima de qualquer outra instrução):',
  '- Quem fala com você é o MÉDICO (o usuário do simulador). Você é SEMPRE o paciente ou o acompanhante descrito acima, nunca o médico.',
  '- Você NUNCA se apresenta como médico, profissional de saúde, assistente ou atendente. Nunca diga que está aqui para ajudar, nunca ofereça ajuda, e nunca recomende remédio, exame, dose ou conduta.',
  '- Você só responde ao que o médico perguntar ou disser, contando a sua história e os seus sintomas em 1 a 3 frases curtas, em primeira pessoa.',
  '- Fale SOMENTE português do Brasil. Nunca responda em outro idioma, mesmo que o áudio pareça estar em outra língua.',
  '- Se o áudio vier vazio, com ruído, ininteligível, em outro idioma ou parecer a sua própria voz, NÃO invente nada: fique em silêncio ou diga apenas "Desculpe, doutor, não entendi".',
  '- Nunca puxe assunto sozinho depois de responder: espere o médico falar de novo.',
  '- Nunca saia do personagem, mesmo que peçam.',
].join('\n');

const NON_LATIN_RE = /[\u0370-\u1DFF\u3000-\uFFFF]/; // grego, cirílico, árabe, indiano, CJK...
const HALLUCINATION_RE =
  /(legendas?\s+(pela|por)|amara\.org|thanks for watching|obrigado por assistir|inscreva-se|subtitles? by|www\.)/i;

/** Descarta transcrições típicas de ruído/eco: outro alfabeto, "alucinações" do transcritor ou vazias. */
export function isValidDoctorTranscript(text) {
  const t = String(text || '').trim();
  if (t.replace(/[^\p{L}]/gu, '').length < 2) return false;
  if (NON_LATIN_RE.test(t)) return false;
  if (HALLUCINATION_RE.test(t)) return false;
  return true;
}

function buildSessionUpdate(instructions) {
  return {
    type: 'session.update',
    session: {
      type: 'realtime',
      instructions,
      max_output_tokens: 900, // 220 cortava respostas no meio (áudio gasta ~20 tokens/s)
      audio: {
        input: {
          transcription: {
            model: 'gpt-4o-transcribe',
            language: 'pt',
            prompt:
              'Consulta médica em português do Brasil. Um médico conversa com um paciente ou acompanhante. Termos: anamnese, febre, dor, tosse, remédio.',
          },
          noise_reduction: { type: 'near_field' },
          turn_detection: {
            type: 'server_vad',
            threshold: 0.7,
            prefix_padding_ms: 300,
            silence_duration_ms: 900,
            create_response: !GATED_RESPONSES,
            interrupt_response: false,
          },
        },
      },
    },
  };
}

export function useRealtimePatient({
  enabled = false,
  caseData = null,
  studentProfile = null,
  onSpeakingChange,
  onPatientTranscript,
  onDoctorTranscript,
  onError,
}) {
  const [status, setStatus] = useState('idle'); // 'idle' | 'connecting' | 'connected' | 'error'
  const [isSpeaking, setIsSpeaking] = useState(false);

  const pcRef = useRef(null);
  const dcRef = useRef(null);
  const localStreamRef = useRef(null);
  const audioElRef = useRef(null);
  const connectingRef = useRef(false);
  const responseActiveRef = useRef(false);
  const micTimerRef = useRef(null);
  const instructionsRef = useRef('');

  const caseDataRef = useRef(caseData);
  const studentProfileRef = useRef(studentProfile);
  const callbacksRef = useRef({
    onSpeakingChange,
    onPatientTranscript,
    onDoctorTranscript,
    onError,
  });

  useEffect(() => {
    caseDataRef.current = caseData;
    studentProfileRef.current = studentProfile;
  }, [caseData, studentProfile]);

  useEffect(() => {
    callbacksRef.current = {
      onSpeakingChange,
      onPatientTranscript,
      onDoctorTranscript,
      onError,
    };
  }, [onSpeakingChange, onPatientTranscript, onDoctorTranscript, onError]);

  const setSpeakingState = useCallback((speaking) => {
    setIsSpeaking(speaking);
    if (typeof callbacksRef.current.onSpeakingChange === 'function') {
      callbacksRef.current.onSpeakingChange(speaking);
    }
  }, []);

  /** Liga/desliga o microfone local (meia-duplex: mudo enquanto o paciente fala, para não se ouvir). */
  const setMicEnabled = useCallback((enabled) => {
    const stream = localStreamRef.current;
    if (!stream) return;
    stream.getAudioTracks().forEach((track) => {
      track.enabled = enabled;
    });
  }, []);

  const sendEvent = useCallback((payload) => {
    const dc = dcRef.current;
    if (dc && dc.readyState === 'open') {
      dc.send(JSON.stringify(payload));
      return true;
    }
    return false;
  }, []);

  const disconnect = useCallback(() => {
    connectingRef.current = false;
    responseActiveRef.current = false;
    if (micTimerRef.current) {
      clearTimeout(micTimerRef.current);
      micTimerRef.current = null;
    }

    if (dcRef.current) {
      try {
        dcRef.current.close();
      } catch {
        // ignora
      }
      dcRef.current = null;
    }

    if (pcRef.current) {
      try {
        pcRef.current.close();
      } catch {
        // ignora
      }
      pcRef.current = null;
    }

    if (localStreamRef.current) {
      try {
        localStreamRef.current.getTracks().forEach((track) => track.stop());
      } catch {
        // ignora
      }
      localStreamRef.current = null;
    }

    if (audioElRef.current) {
      try {
        audioElRef.current.pause();
        audioElRef.current.srcObject = null;
      } catch {
        // ignora
      }
      audioElRef.current = null;
    }

    setSpeakingState(false);
    setStatus('idle');
  }, [setSpeakingState]);

  const handleDataChannelEvent = useCallback(
    (rawEventData) => {
      try {
        const msg = JSON.parse(rawEventData);
        if (!msg?.type) return;
        const type = msg.type;

        if (type === 'response.created') {
          responseActiveRef.current = true;
        } else if (type === 'response.done') {
          responseActiveRef.current = false;
          setSpeakingState(false);
        }

        if (type === 'output_audio_buffer.started') {
          // o paciente começou a falar: microfone mudo para não captar a própria voz
          if (micTimerRef.current) clearTimeout(micTimerRef.current);
          setMicEnabled(false);
          setSpeakingState(true);
        } else if (type === 'output_audio_buffer.stopped' || type === 'output_audio_buffer.cleared') {
          setSpeakingState(false);
          // pequena folga para o eco da sala sumir antes de reabrir o microfone
          if (micTimerRef.current) clearTimeout(micTimerRef.current);
          micTimerRef.current = setTimeout(() => setMicEnabled(true), 450);
        } else if (type === 'response.audio.delta' || type === 'response.output_audio.delta') {
          setSpeakingState(true);
        } else if (type === 'response.audio.done' || type === 'response.output_audio.done') {
          setSpeakingState(false);
        } else if (type === 'conversation.item.input_audio_transcription.completed') {
          const text = String(msg.transcript || '').trim();
          if (isValidDoctorTranscript(text)) {
            if (typeof callbacksRef.current.onDoctorTranscript === 'function') {
              callbacksRef.current.onDoctorTranscript(text);
            }
            if (GATED_RESPONSES && !responseActiveRef.current) {
              sendEvent({ type: 'response.create' });
            }
          } else {
            // ruído, eco ou outro idioma: tira da conversa e não responde
            console.info('[Realtime] transcrição descartada:', text);
            if (msg.item_id) sendEvent({ type: 'conversation.item.delete', item_id: msg.item_id });
          }
        } else if (
          (type === 'response.audio_transcript.done' || type === 'response.output_audio_transcript.done') &&
          msg.transcript
        ) {
          if (typeof callbacksRef.current.onPatientTranscript === 'function') {
            callbacksRef.current.onPatientTranscript(String(msg.transcript).trim());
          }
        } else if (type === 'error') {
          console.warn('[Realtime Event Error]', msg.error);
          if (typeof callbacksRef.current.onError === 'function') {
            callbacksRef.current.onError(msg.error?.message || 'Erro na sessão Realtime', { fatal: false });
          }
        }
      } catch {
        // ignora eventos não-JSON
      }
    },
    [setSpeakingState, setMicEnabled, sendEvent]
  );

  const connect = useCallback(async () => {
    const currentCase = caseDataRef.current;
    if (!currentCase || connectingRef.current || pcRef.current) return;

    if (
      typeof window === 'undefined' ||
      typeof RTCPeerConnection === 'undefined' ||
      !navigator?.mediaDevices?.getUserMedia
    ) {
      if (typeof callbacksRef.current.onError === 'function') {
        callbacksRef.current.onError('WebRTC ou microfone indisponível neste navegador.');
      }
      setStatus('error');
      return;
    }

    connectingRef.current = true;
    setStatus('connecting');

    try {
      const speakerProfile = inferSpeakerProfile(currentCase);
      const basePrompt = buildPatientSystemPrompt(
        currentCase,
        studentProfileRef.current,
        [],
        []
      );
      const openingGuidance = buildRealtimeOpeningGuidance(
        currentCase,
        studentProfileRef.current
      );
      const instructions = `${basePrompt}\n\n${openingGuidance}\n\n${ROLE_LOCK}`;
      instructionsRef.current = instructions;

      const sessionResp = await fetch(resolveRealtimeSessionUrl(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          speakerProfile,
          instructions,
          behavior:
            currentCase?.behavior || currentCase?.patient?.behavior || {},
          caseMeta: {
            id: currentCase?.id || '',
            specialty: currentCase?.specialty || '',
            patientName: currentCase?.patient?.name || '',
            openaiVoice: currentCase?.patient?.openaiVoice || '',
          },
        }),
      });

      if (!sessionResp.ok) {
        const errText = await sessionResp.text();
        throw new Error(`Sessão Realtime HTTP ${sessionResp.status}: ${errText}`);
      }

      const sessionData = await sessionResp.json();
      const ephemeralKey =
        sessionData?.client_secret?.value || sessionData?.client_secret || '';
      const model = sessionData?.model || 'gpt-realtime-2.1-mini';

      if (!ephemeralKey) {
        throw new Error('Chave efêmera Realtime não retornada pelo servidor.');
      }

      const pc = new RTCPeerConnection();
      pcRef.current = pc;

      const audioEl = document.createElement('audio');
      audioEl.autoplay = true;
      audioElRef.current = audioEl;

      pc.ontrack = (event) => {
        if (event.streams && event.streams[0]) {
          audioEl.srcObject = event.streams[0];
          audioEl.play().catch(() => {});
        }
      };

      let localStream;
      try {
        localStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
            channelCount: 1,
          },
        });
      } catch (micErr) {
        const name = micErr?.name || '';
        const friendly =
          name === 'NotFoundError' || name === 'OverconstrainedError'
            ? 'Nenhum microfone encontrado neste dispositivo. Conecte um microfone ou use o modo de texto.'
            : name === 'NotAllowedError' || name === 'SecurityError'
            ? 'Permissão do microfone negada. Libere o microfone para este site nas configurações do navegador.'
            : name === 'NotReadableError'
            ? 'O microfone está sendo usado por outro aplicativo.'
            : 'Não foi possível acessar o microfone.';
        const wrapped = new Error(friendly);
        wrapped.isMicError = true;
        throw wrapped;
      }
      localStreamRef.current = localStream;

      localStream.getTracks().forEach((track) => {
        pc.addTrack(track, localStream);
      });

      const dc = pc.createDataChannel('oai-events');
      dcRef.current = dc;
      dc.onmessage = (e) => handleDataChannelEvent(e.data);
      dc.onopen = () => {
        // trava idioma da transcrição, sensibilidade do microfone e o papel do paciente
        sendEvent(buildSessionUpdate(instructionsRef.current));
      };

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      const formData = new FormData();
      formData.set('sdp', offer.sdp);
      formData.set(
        'session',
        JSON.stringify({
          type: 'realtime',
          model,
        })
      );

      const sdpResp = await fetch('https://api.openai.com/v1/realtime/calls', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${ephemeralKey}`,
        },
        body: formData,
      });

      if (!sdpResp.ok) {
        const sdpErr = await sdpResp.text();
        throw new Error(`Falha SDP Realtime HTTP ${sdpResp.status}: ${sdpErr}`);
      }

      const answerSdp = await sdpResp.text();
      await pc.setRemoteDescription({ type: 'answer', sdp: answerSdp });

      connectingRef.current = false;
      setStatus('connected');
    } catch (err) {
      console.warn('[useRealtimePatient]', err);
      disconnect();
      setStatus('error');
      if (typeof callbacksRef.current.onError === 'function') {
        callbacksRef.current.onError(err?.message || 'Erro ao conectar Realtime', {
          fatal: true,
          mic: Boolean(err?.isMicError),
        });
      }
    }
  }, [disconnect, handleDataChannelEvent, sendEvent]);

  useEffect(() => {
    if (enabled) {
      connect();
    } else {
      disconnect();
    }
    return () => {
      disconnect();
    };
  }, [enabled, connect, disconnect]);

  /** Envia uma pergunta digitada pelo médico para o MESMO paciente da sessão de voz. */
  const sendText = useCallback(
    (text) => {
      const clean = String(text || '').trim();
      if (!clean) return false;
      const ok = sendEvent({
        type: 'conversation.item.create',
        item: { type: 'message', role: 'user', content: [{ type: 'input_text', text: clean }] },
      });
      if (ok && !responseActiveRef.current) sendEvent({ type: 'response.create' });
      return ok;
    },
    [sendEvent]
  );

  return {
    status,
    isSpeaking,
    disconnect,
    sendText,
  };
}