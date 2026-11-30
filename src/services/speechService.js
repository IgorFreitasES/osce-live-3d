/**
 * Serviço de síntese de voz para os personagens da estação OSCE.
 * Adapta timbre, altura (pitch) e ritmo (rate) conforme o perfil demográfico:
 * criança menina/menino, mãe/mulher adulta, pai/homem adulto, idosa/idoso.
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
    .replace(/\bDra\.?\b/gi, 'Doutora')
    .replace(/\bDr\.?\b/gi, 'Doutor')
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
  const compProfile = caseData?.patient?.companionProfile;
  if (caseData?.patient?.accompaniedBy && compProfile && compProfile !== 'none') {
    if (compProfile === 'father') return 'adult_male';
    if (compProfile === 'elderly_male') return 'elderly_male';
    if (compProfile === 'elderly_female') return 'elderly_female';
    return 'adult_female';
  }

  const patProfile = caseData?.patient?.profile;
  if (patProfile) {
    return patProfile;
  }

  const speakerLabel = String(
    caseData?.patient?.accompaniedBy || caseData?.patient?.name || ''
  ).toLowerCase();

  if (speakerLabel.includes('menina') || speakerLabel.includes('criança')) return 'child_girl';
  if (speakerLabel.includes('menino')) return 'child_boy';
  if (speakerLabel.includes('avó') || speakerLabel.includes('idosa')) return 'elderly_female';
  if (speakerLabel.includes('avô') || speakerLabel.includes('idoso')) return 'elderly_male';
  if (speakerLabel.includes('pai') || speakerLabel.includes('sr')) return 'adult_male';

  return 'adult_female';
}

class SpeechService {
  constructor() {
    this.enabled = true;
    this.isSpeaking = false;
    this.onStateChange = null;
    this.voices = [];
    this.profile = 'adult_female';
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
    this.profile = profile || 'adult_female';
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

  _isMaleProfile() {
    return (
      this.profile === 'male' ||
      this.profile === 'adult_male' ||
      this.profile === 'elderly_male'
    );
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
    const isMale = this._isMaleProfile();
    const hints = isMale ? MALE_VOICE_HINTS : FEMALE_VOICE_HINTS;
    const oppositeHints = isMale ? FEMALE_VOICE_HINTS : MALE_VOICE_HINTS;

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
    switch (this.profile) {
      case 'child_girl':
        return { rate: 1.12, pitch: 1.42 };
      case 'child_boy':
        return { rate: 1.1, pitch: 1.32 };
      case 'elderly_female':
        return { rate: 0.9, pitch: 0.96 };
      case 'elderly_male':
        return { rate: 0.88, pitch: 0.78 };
      case 'adult_male':
      case 'male':
        return { rate: 0.98, pitch: 0.9 };
      case 'adult_female':
      case 'female':
      default:
        return { rate: 1.04, pitch: 1.06 };
    }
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