/**
 * Serviço de síntese de voz para os personagens da estação OSCE.
 * Seleciona voz pt-BR consistente por perfil (feminino/masculino),
 * ajusta ritmo/tom por papel e fala sentença por sentença.
 */
const FEMALE_VOICE_HINTS = [
  'luciana',
  'francisca',
  'camila',
  'vitoria',
  'vitória',
  'helena',
  'maria',
  'fernanda',
  'google português do brasil',
  'microsoft maria',
  'microsoft francisca',
];

const MALE_VOICE_HINTS = [
  'daniel',
  'felipe',
  'ricardo',
  'thiago',
  'bruno',
  'rafael',
  'carlos',
  'microsoft daniel',
  'microsoft fabio',
  'microsoft fábio',
];

function cleanTextForSpeech(text) {
  return String(text || '')
    .replace(/[*_`#]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitIntoSentences(text) {
  const parts = text
    .split(/(?<=[.!?…])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  return parts.length > 0 ? parts : [text];
}

export function inferSpeakerProfile(caseData) {
  const speakerLabel = String(
    caseData?.patient?.accompaniedBy || caseData?.patient?.name || ''
  ).toLowerCase();

  if (
    speakerLabel.includes('mãe') ||
    speakerLabel.includes('mae') ||
    speakerLabel.includes('avó') ||
    speakerLabel.includes('avo') ||
    speakerLabel.includes('tia') ||
    speakerLabel.includes('sra')
  ) {
    return 'female';
  }

  if (
    speakerLabel.includes('pai') ||
    speakerLabel.includes('avô') ||
    speakerLabel.includes('sr')
  ) {
    return 'male';
  }

  // Padrão para pediatria com acompanhante quando não especificado
  return 'female';
}

class SpeechService {
  constructor() {
    this.enabled = true;
    this.isSpeaking = false;
    this.onStateChange = null;
    this.voices = [];
    this.profile = 'female';
    this._playToken = 0;

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this._loadVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        this._loadVoices();
      };
    }
  }

  _loadVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    this.voices = window.speechSynthesis.getVoices() || [];
  }

  _setSpeakingState(speaking) {
    this.isSpeaking = speaking;
    if (typeof this.onStateChange === 'function') {
      this.onStateChange(speaking);
    }
  }

  setProfile(profile) {
    this.profile = profile === 'male' ? 'male' : 'female';
  }

  setProfileFromCase(caseData) {
    this.setProfile(inferSpeakerProfile(caseData));
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
    if (!this.enabled) {
      this.stop();
    }
  }

  _pickVoice() {
    if (!this.voices || this.voices.length === 0) {
      this._loadVoices();
    }
    const list = this.voices || [];
    if (list.length === 0) return null;

    const ptBrVoices = list.filter((v) =>
      String(v.lang || '').toLowerCase().startsWith('pt-br')
    );
    const ptVoices =
      ptBrVoices.length > 0
        ? ptBrVoices
        : list.filter((v) => String(v.lang || '').toLowerCase().startsWith('pt'));

    const pool = ptVoices.length > 0 ? ptVoices : list;
    const hints = this.profile === 'male' ? MALE_VOICE_HINTS : FEMALE_VOICE_HINTS;
    const oppositeHints =
      this.profile === 'male' ? FEMALE_VOICE_HINTS : MALE_VOICE_HINTS;

    for (const hint of hints) {
      const match = pool.find((v) => String(v.name || '').toLowerCase().includes(hint));
      if (match) return match;
    }

    const nonOpposite = pool.find(
      (v) => !oppositeHints.some((hint) => String(v.name || '').toLowerCase().includes(hint))
    );

    return nonOpposite || pool[0] || null;
  }

  _getProsody() {
    if (this.profile === 'male') {
      return { rate: 0.98, pitch: 0.9 };
    }
    return { rate: 1.04, pitch: 1.06 };
  }

  stop() {
    this._playToken += 1;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this._setSpeakingState(false);
  }

  speak(text, caseData = null) {
    if (caseData) {
      this.setProfileFromCase(caseData);
    }

    this.stop();

    if (!this.enabled) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const cleaned = cleanTextForSpeech(text);
    if (!cleaned) return;

    const sentences = splitIntoSentences(cleaned);
    const voice = this._pickVoice();
    const prosody = this._getProsody();
    const token = this._playToken;

    let index = 0;

    const speakNext = () => {
      if (token !== this._playToken || !this.enabled) {
        this._setSpeakingState(false);
        return;
      }

      if (index >= sentences.length) {
        this._setSpeakingState(false);
        return;
      }

      const sentence = sentences[index++];
      const utterance = new SpeechSynthesisUtterance(sentence);

      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang || 'pt-BR';
      } else {
        utterance.lang = 'pt-BR';
      }

      utterance.rate = prosody.rate;
      utterance.pitch = prosody.pitch;
      utterance.volume = 1;

      utterance.onstart = () => {
        if (token === this._playToken) {
          this._setSpeakingState(true);
        }
      };

      utterance.onend = () => {
        if (token !== this._playToken) return;
        if (index < sentences.length) {
          setTimeout(speakNext, 110);
        } else {
          this._setSpeakingState(false);
        }
      };

      utterance.onerror = () => {
        if (token !== this._playToken) return;
        if (index < sentences.length) {
          setTimeout(speakNext, 110);
        } else {
          this._setSpeakingState(false);
        }
      };

      window.speechSynthesis.speak(utterance);
    };

    speakNext();
  }
}

export const speechService = new SpeechService();