import { useCallback, useEffect, useRef, useState } from 'react';

export function useSpeechRecognition({
  lang = 'pt-BR',
  disabled = false,
  micMode = 'auto', // 'auto' | 'manual'
  onTranscript,
}) {
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState('');

  const recognitionRef = useRef(null);
  const finalBufferRef = useRef('');
  const interimBufferRef = useRef('');
  const manualStopPendingRef = useRef(false);
  const sentForCurrentSessionRef = useRef(false);
  const onTranscriptRef = useRef(onTranscript);
  const micModeRef = useRef(micMode);

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  useEffect(() => {
    micModeRef.current = micMode;
  }, [micMode]);

  const SpeechRecognitionCtor =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const isSupported = Boolean(SpeechRecognitionCtor);

  const flushTranscript = useCallback(() => {
    if (sentForCurrentSessionRef.current) return;
    const combined = `${finalBufferRef.current} ${interimBufferRef.current}`
      .replace(/\s+/g, ' ')
      .trim();

    finalBufferRef.current = '';
    interimBufferRef.current = '';
    setInterimTranscript('');

    if (combined && typeof onTranscriptRef.current === 'function') {
      sentForCurrentSessionRef.current = true;
      onTranscriptRef.current(combined);
    }
  }, []);

  const stopListening = useCallback(() => {
    manualStopPendingRef.current = true;
    const rec = recognitionRef.current;
    if (rec) {
      try {
        rec.stop();
      } catch {
        // ignora erro se já estiver parado
      }
    }
    setIsListening(false);
    // Garante envio imediato ao clicar em parar no modo manual
    if (micModeRef.current === 'manual') {
      setTimeout(() => {
        flushTranscript();
      }, 60);
    }
  }, [flushTranscript]);

  const startListening = useCallback(() => {
    if (!isSupported || disabled) return;

    setError('');
    finalBufferRef.current = '';
    interimBufferRef.current = '';
    setInterimTranscript('');
    manualStopPendingRef.current = false;
    sentForCurrentSessionRef.current = false;

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // ignora
      }
    }

    const recognition = new SpeechRecognitionCtor();
    recognition.lang = lang;
    recognition.continuous = micModeRef.current === 'manual';
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let interimText = '';
      let finalChunk = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        const transcript = res?.[0]?.transcript || '';
        if (res.isFinal) {
          finalChunk += ` ${transcript}`;
        } else {
          interimText += ` ${transcript}`;
        }
      }

      if (finalChunk.trim()) {
        finalBufferRef.current = `${finalBufferRef.current} ${finalChunk}`
          .replace(/\s+/g, ' ')
          .trim();
      }

      const cleanInterim = interimText.replace(/\s+/g, ' ').trim();
      interimBufferRef.current = cleanInterim;
      setInterimTranscript(
        `${finalBufferRef.current} ${cleanInterim}`.replace(/\s+/g, ' ').trim()
      );

      // No modo automático, assim que o resultado final chega, já envia
      if (micModeRef.current === 'auto' && finalBufferRef.current) {
        sentForCurrentSessionRef.current = true;
        const textToSend = finalBufferRef.current;
        finalBufferRef.current = '';
        interimBufferRef.current = '';
        setInterimTranscript('');
        try {
          recognition.stop();
        } catch {
          // ignora
        }
        setIsListening(false);
        if (typeof onTranscriptRef.current === 'function') {
          onTranscriptRef.current(textToSend);
        }
      }
    };

    recognition.onerror = (event) => {
      if (disabled) return;
      if (event.error === 'no-speech') {
        if (micModeRef.current === 'manual' && manualStopPendingRef.current) {
          flushTranscript();
        }
      } else if (event.error === 'not-allowed') {
        setError('Permissão de microfone negada no navegador.');
      } else if (event.error !== 'aborted') {
        setError(`Erro no microfone (${event.error}).`);
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      if (disabled) return;
      if (micModeRef.current === 'manual') {
        if (manualStopPendingRef.current) {
          flushTranscript();
        } else if (!disabled && !sentForCurrentSessionRef.current) {
          // Em alguns navegadores o continuous encerra sozinho após pausa longa;
          // no modo manual, reinicia automaticamente até o usuário clicar em Parar
          try {
            recognition.start();
            setIsListening(true);
          } catch {
            flushTranscript();
          }
        }
      } else {
        flushTranscript();
      }
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch (err) {
      console.warn('[SpeechRecognition start]', err);
      setIsListening(false);
    }
  }, [isSupported, disabled, SpeechRecognitionCtor, lang, flushTranscript]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, stopListening, startListening]);

  useEffect(() => {
    if (disabled) {
      setError('');
      manualStopPendingRef.current = true;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignora
        }
      }
      if (isListening) {
        setIsListening(false);
      }
    }
  }, [disabled, isListening]);

  useEffect(() => {
    return () => {
      manualStopPendingRef.current = true;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignora
        }
      }
    };
  }, []);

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