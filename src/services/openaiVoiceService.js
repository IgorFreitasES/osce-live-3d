const DEFAULT_WORKER_URL =
  import.meta.env.VITE_WORKER_URL ||
  import.meta.env.VITE_GEMINI_WORKER_URL ||
  'https://osce-gemini-proxy.igortrindade2019freitas.workers.dev';

export function resolveVoiceWorkerUrl() {
  if (typeof window !== 'undefined' && window.__OSCE_WORKER_URL__) {
    return String(window.__OSCE_WORKER_URL__).replace(/\/+$/, '') + '/voice';
  }
  if (DEFAULT_WORKER_URL) {
    return String(DEFAULT_WORKER_URL).replace(/\/+$/, '') + '/voice';
  }
  return '/voice';
}

export function extractPatientBehavior(caseData = {}) {
  const raw = caseData?.behavior || caseData?.patient?.behavior || caseData || {};
  return {
    emotionalState: raw.emotionalState || 'Tranquilo',
    physicalCondition: raw.physicalCondition || 'Sem alterações aparentes',
    bodyPosture: raw.bodyPosture || 'Postura natural',
    communicationStyle: raw.communicationStyle || 'Formal e objetivo',
  };
}

export async function synthesizeOpenAIVoice({
  text,
  speakerProfile = 'adult_female',
  caseData = null,
  signal,
}) {
  const cleanText = String(text || '').trim().slice(0, 650);
  if (!cleanText) {
    throw new Error('Texto vazio para síntese OpenAI');
  }

  const endpoint = resolveVoiceWorkerUrl();
  const behavior = extractPatientBehavior(caseData);
  const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      text: cleanText,
      speakerProfile,
      behavior,
      caseMeta: {
        id: caseData?.id || '',
        specialty: caseData?.specialty || '',
        patientName: caseData?.patient?.name || '',
        openaiVoice: caseData?.patient?.openaiVoice || '',
      },
    }),
  });

  if (!response.ok) {
    let errDetail = '';
    try {
      errDetail = await response.text();
    } catch {
      errDetail = response.statusText;
    }
    throw new Error(`OpenAI voice HTTP ${response.status}: ${errDetail}`);
  }

  const blob = await response.blob();
  const audioUrl = URL.createObjectURL(blob);
  const audio = new Audio(audioUrl);

  const elapsedMs = Math.round(
    (typeof performance !== 'undefined' ? performance.now() : Date.now()) - startedAt
  );

  if (typeof console !== 'undefined') {
    console.info('[OpenAI Voice]', {
      latencyMs: elapsedMs,
      chars: cleanText.length,
      speakerProfile,
      behavior,
    });
  }

  return {
    audio,
    cleanup: () => {
      try {
        audio.pause();
        URL.revokeObjectURL(audioUrl);
      } catch {
        // ignora erros de limpeza
      }
    },
  };
}