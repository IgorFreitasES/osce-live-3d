/**
 * Serviço de síntese de voz para os personagens da estação OSCE.
 * Suporta voz nativa do navegador ('browser') e voz experimental OpenAI ('openai')
 * via Cloudflare Worker, com fallback automático para o navegador em caso de falha.
 */
import { synthesizeOpenAIVoice } from './openaiVoiceService.js';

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
  if (patProfile === 'baby') return 'adult_female'; // bebê não fala: quem fala é a mãe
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
    this.voiceEngine = 'browser'; // 'browser' | 'openai'
    this._playToken = 0;
    this._activeAudioCleanup = null;
    this._activeAbortController = null;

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

  setVoiceEngine(engine) {
    this.voiceEngine = engine === 'openai' ? 'openai' : 'browser';
  }

  getVoiceEngine() {
    return this.voiceEngine;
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

    if (this._activeAbortController) {
      try {
        this._activeAbortController.abort();
      } catch {
        // ignora
      }
      this._activeAbortController = null;
    }

    if (typeof this._activeAudioCleanup === 'function') {
      this._activeAudioCleanup();
      this._activeAudioCleanup = null;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this._setSpeakingState(false);
  }

  _speakWithBrowser(cleaned, token) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this._setSpeakingState(false);
      return;
    }

    const sentences = splitIntoSentences(cleaned);
    const voice = this._pickVoice();
    const prosody = this._getProsody();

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

  /**
   * Voz OpenAI em pedaços: a resposta é dividida em frases, todas são geradas em paralelo
   * e tocadas em sequência — a primeira frase começa a tocar sem esperar o áudio inteiro.
   */
  async _speakWithOpenAI(cleaned, caseData, token) {
    const controller = new AbortController();
    this._activeAbortController = controller;

    // agrupa frases em até 3 pedaços; o primeiro é curto para começar a tocar logo
    const sentences = splitIntoSentences(cleaned);
    const chunks = [];
    let current = '';
    for (const sentence of sentences) {
      const limit = chunks.length === 0 ? 110 : 220;
      if (current && (current + ' ' + sentence).length > limit && chunks.length < 2) {
        chunks.push(current);
        current = sentence;
      } else {
        current = current ? `${current} ${sentence}` : sentence;
      }
    }
    if (current) chunks.push(current);

    const jobs = chunks.map((chunk) => {
      const job = synthesizeOpenAIVoice({
        text: chunk,
        speakerProfile: this.profile,
        caseData,
        signal: controller.signal,
      });
      job.catch(() => {}); // evita "unhandled rejection" se for cancelado
      return job;
    });

    const playOne = (audio, cleanup) =>
      new Promise((resolve, reject) => {
        this._activeAudioCleanup = cleanup;
        audio.onplay = () => {
          if (token === this._playToken) this._setSpeakingState(true);
        };
        audio.onended = () => {
          if (this._activeAudioCleanup === cleanup) this._activeAudioCleanup = null;
          cleanup();
          resolve();
        };
        audio.onerror = () => {
          if (this._activeAudioCleanup === cleanup) this._activeAudioCleanup = null;
          cleanup();
          reject(new Error('Falha ao tocar o áudio'));
        };
        audio.play().catch(reject);
      });

    let spokenChunks = 0;
    try {
      for (let i = 0; i < jobs.length; i++) {
        const { audio, cleanup } = await jobs[i];
        if (token !== this._playToken || !this.enabled) {
          cleanup();
          return;
        }
        await playOne(audio, cleanup);
        spokenChunks = i + 1;
        if (token !== this._playToken) return;
      }
      if (token === this._playToken) this._setSpeakingState(false);
    } catch (err) {
      if (err?.name === 'AbortError' || token !== this._playToken) {
        return;
      }
      console.warn('[SpeechService] Fallback para voz do navegador:', err?.message || err);
      if (token === this._playToken && this.enabled) {
        // continua só com o que ainda não foi falado
        const rest = chunks.slice(spokenChunks).join(' ') || cleaned;
        this._speakWithBrowser(rest, token);
      }
    } finally {
      if (this._activeAbortController === controller) {
        this._activeAbortController = null;
      }
    }
  }

  speak(text, caseData = null) {
    if (caseData) {
      this.setProfileFromCase(caseData);
    }

    this.stop();

    if (!this.enabled) return;

    const cleaned = cleanTextForSpeech(text);
    if (!cleaned) return;

    const token = this._playToken;

    if (this.voiceEngine === 'openai') {
      this._speakWithOpenAI(cleaned, caseData, token);
    } else {
      this._speakWithBrowser(cleaned, token);
    }
  }
}

export const speechService = new SpeechService();