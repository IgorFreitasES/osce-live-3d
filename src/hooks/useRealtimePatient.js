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

  const disconnect = useCallback(() => {
    connectingRef.current = false;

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

        if (
          msg.type === 'output_audio_buffer.started' ||
          msg.type === 'response.audio.delta'
        ) {
          setSpeakingState(true);
        } else if (
          msg.type === 'output_audio_buffer.stopped' ||
          msg.type === 'output_audio_buffer.cleared' ||
          msg.type === 'response.audio.done' ||
          msg.type === 'response.done'
        ) {
          setSpeakingState(false);
        } else if (msg.type === 'input_audio_buffer.speech_started') {
          setSpeakingState(false);
        } else if (
          msg.type === 'conversation.item.input_audio_transcription.completed' &&
          msg.transcript
        ) {
          if (typeof callbacksRef.current.onDoctorTranscript === 'function') {
            callbacksRef.current.onDoctorTranscript(String(msg.transcript).trim());
          }
        } else if (
          msg.type === 'response.audio_transcript.done' &&
          msg.transcript
        ) {
          if (typeof callbacksRef.current.onPatientTranscript === 'function') {
            callbacksRef.current.onPatientTranscript(String(msg.transcript).trim());
          }
        } else if (msg.type === 'error') {
          console.warn('[Realtime Event Error]', msg.error);
          if (typeof callbacksRef.current.onError === 'function') {
            callbacksRef.current.onError(msg.error?.message || 'Erro na sessão Realtime');
          }
        }
      } catch {
        // ignora eventos não-JSON
      }
    },
    [setSpeakingState]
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
      const instructions = `${basePrompt}\n\n${openingGuidance}`;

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

      const localStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      localStreamRef.current = localStream;

      localStream.getTracks().forEach((track) => {
        pc.addTrack(track, localStream);
      });

      const dc = pc.createDataChannel('oai-events');
      dcRef.current = dc;
      dc.onmessage = (e) => handleDataChannelEvent(e.data);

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
        callbacksRef.current.onError(err?.message || 'Erro ao conectar Realtime');
      }
    }
  }, [disconnect, handleDataChannelEvent]);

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

  return {
    status,
    isSpeaking,
    disconnect,
  };
}