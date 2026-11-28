import { useCallback, useEffect, useRef, useState } from 'react';

export function useSpeechRecognition({
  lang = 'pt-BR',
  disabled = false,
  onTranscript,
}) {
  const recognitionRef = useRef(null);
  const onTranscriptRef = useRef(onTranscript);
  const disabledRef = useRef(disabled);
  const sentFinalInSessionRef = useRef(false);

  const [isSupported, setIsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  useEffect(() => {
    disabledRef.current = disabled;
  }, [disabled]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const SpeechRecognitionClass =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognitionClass) {
      setIsSupported(false);
      return;
    }

    setIsSupported(true);
    const recognition = new SpeechRecognitionClass();
    recognition.lang = lang;
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      sentFinalInSessionRef.current = false;
      setError('');
      setInterimTranscript('');
      setIsListening(true);
      console.log('[SpeechRecognition] Escuta iniciada');
    };

    recognition.onresult = (event) => {
      let interim = '';
      let finalText = '';

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const transcript = result[0]?.transcript || '';
        if (result.isFinal) {
          finalText += transcript;
        } else {
          interim += transcript;
        }
      }

      const cleanedInterim = interim.trim();
      setInterimTranscript(cleanedInterim);

      const cleanedFinal = finalText.trim();
      if (cleanedFinal && !sentFinalInSessionRef.current) {
        sentFinalInSessionRef.current = true;
        setInterimTranscript('');
        console.log('[SpeechRecognition] Texto final:', cleanedFinal);
        if (typeof onTranscriptRef.current === 'function') {
          onTranscriptRef.current(cleanedFinal);
        }
      }
    };

    recognition.onerror = (event) => {
      console.warn('[SpeechRecognition] Erro:', event.error);
      setIsListening(false);
      setInterimTranscript('');
      if (event.error === 'not-allowed') {
        setError('Permissão de microfone negada no navegador.');
      } else if (event.error === 'no-speech') {
        setError('Nenhuma fala detectada. Confira o microfone ativo.');
      } else if (event.error !== 'aborted') {
        setError(`Erro no microfone (${event.error}).`);
      }
    };

    recognition.onend = () => {
      console.log('[SpeechRecognition] Escuta encerrada');
      setIsListening(false);
      setInterimTranscript('');
    };

    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.abort();
      } catch {
        // Ignora erro ao desmontar
      }
    };
  }, [lang]);

  useEffect(() => {
    if (disabled && isListening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignora se já estiver parado
      }
    }
  }, [disabled, isListening]);

  const startListening = useCallback(() => {
    if (disabledRef.current || !recognitionRef.current || isListening) return;
    setError('');
    try {
      recognitionRef.current.start();
    } catch (err) {
      console.warn('[SpeechRecognition] Falha ao iniciar:', err);
    }
  }, [isListening]);

  const stopListening = useCallback(() => {
    if (!recognitionRef.current) return;
    try {
      recognitionRef.current.stop();
    } catch {
      // Ignora se já estiver parado
    }
  }, []);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  return {
    isSupported,
    isListening,
    interimTranscript,
    error,
    startListening,
    stopListening,
    toggleListening,
  };
}