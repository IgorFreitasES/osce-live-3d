import { useCallback, useEffect, useRef, useState } from 'react';

export function useSpeechRecognition({
  lang = 'pt-BR',
  disabled = false,
  onTranscript,
}) {
  const recognitionRef = useRef(null);
  const [isSupported, setIsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState('');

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
      setError('');
      setInterimTranscript('');
      setIsListening(true);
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

      setInterimTranscript(interim.trim());

      const cleanedFinal = finalText.trim();
      if (cleanedFinal && typeof onTranscript === 'function') {
        setInterimTranscript('');
        onTranscript(cleanedFinal);
      }
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      setInterimTranscript('');
      if (event.error === 'not-allowed') {
        setError('Permissão de microfone negada no navegador.');
      } else if (event.error === 'no-speech') {
        setError('Nenhuma fala detectada.');
      } else if (event.error !== 'aborted') {
        setError(`Erro no microfone (${event.error}).`);
      }
    };

    recognition.onend = () => {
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
  }, [lang, onTranscript]);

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
    if (disabled || !recognitionRef.current || isListening) return;
    setError('');
    try {
      recognitionRef.current.start();
    } catch {
      // Evita erro se start() for chamado duas vezes em sequência
    }
  }, [disabled, isListening]);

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