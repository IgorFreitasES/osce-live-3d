/**
 * Serviço de Síntese de Voz (Web Speech API) em PT-BR
 * Inclui proteção contra falha de carregamento assíncrono de vozes no navegador.
 */
class SpeechService {
  constructor() {
    this.enabled = true;
    this.voices = [];
    this.isSpeaking = false;
    this.onStateChange = null;

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.loadVoices();
      window.speechSynthesis.onvoiceschanged = () => this.loadVoices();
    }
  }

  loadVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const allVoices = window.speechSynthesis.getVoices();
    const ptVoices = allVoices.filter((v) => v.lang.toLowerCase().includes('pt'));
    this.voices = ptVoices.length > 0 ? ptVoices : allVoices;
  }

  setEnabled(value) {
    this.enabled = value;
    if (!value) {
      this.stop();
    }
  }

  setSpeakingState(state) {
    this.isSpeaking = state;
    if (typeof this.onStateChange === 'function') {
      this.onStateChange(state);
    }
  }

  speak(text, { pitch = 1.05, rate = 1.02 } = {}) {
    if (!this.enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    window.speechSynthesis.cancel();

    if (this.voices.length === 0) {
      this.loadVoices();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.pitch = pitch;
    utterance.rate = rate;

    if (this.voices.length > 0) {
      const preferred =
        this.voices.find((v) => v.name.includes('Google') || v.name.includes('Luciana') || v.name.includes('Francisca')) ||
        this.voices[0];
      utterance.voice = preferred;
    }

    utterance.onstart = () => this.setSpeakingState(true);
    utterance.onend = () => this.setSpeakingState(false);
    utterance.onerror = () => this.setSpeakingState(false);

    window.speechSynthesis.speak(utterance);
  }

  stop() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.setSpeakingState(false);
  }
}

export const speechService = new SpeechService();
