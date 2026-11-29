/**
 * Serviço de conversa natural do paciente/acompanhante via Gemini API
 * Usa o proxy seguro no Cloudflare Workers por padrão (mantendo a chave oculta),
 * ou chamada direta caso o usuário informe uma API Key própria no navegador.
 */
const PROXY_URL = 'https://osce-gemini-proxy.igortrindade2019freitas.workers.dev';

const GEMINI_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-3.8-flash',
];

function buildDirectEndpoint(model) {
  return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
}

export function buildPatientSystemPrompt(caseData, studentProfile) {
  const topicsSummary = (caseData.anamneseTopics || [])
    .map((t) => `- ${t.label}: ${t.response}`)
    .join('\n');

  const vitalsSummary = caseData.vitals
    ? `PA: ${caseData.vitals.pa}, FC: ${caseData.vitals.fc}, FR: ${caseData.vitals.fr}, Temp: ${caseData.vitals.temp}, SpO2: ${caseData.vitals.spo2}. Achados: ${caseData.vitals.hydration}`
    : 'Sinais vitais só devem ser revelados quando o médico realizar o exame físico.';

  const doctorGreeting = studentProfile?.name
    ? `${studentProfile.titleStyle || 'Dr.'} ${studentProfile.name}`
    : studentProfile?.titleStyle || 'Doutor(a)';

  const addressRule =
    studentProfile?.titleStyle === 'Dra.'
      ? `O médico que está atendendo você é uma mulher e deve ser chamado(a) de "${doctorGreeting}" (tratamento feminino, ex.: "Doutora", "senhora").`
      : `O médico que está atendendo você deve ser chamado de "${doctorGreeting}" (tratamento adequado ao perfil informado).`;

  return [
    `Você está interpretando ${caseData.patient.accompaniedBy || caseData.patient.name} em uma estação simulada de OSCE na área de ${caseData.specialty}.`,
    `Caso clínico: ${caseData.title}.`,
    `Queixa principal inicial: "${caseData.patient.chiefComplaint}".`,
    addressRule,
    `Fatos clínicos oficiais deste caso:\n${topicsSummary}`,
    `Dados objetivos de exame/sinais vitais: ${vitalsSummary}`,
    'Regras de atuação:',
    '1. Responda sempre em português do Brasil, de forma natural, humana e direta (1 a 3 frases curtas, adequadas para falar em voz alta).',
    '2. Nunca diga o nome do diagnóstico, nem sugira exames ou tratamentos/condutas; fale como paciente ou acompanhante leigo.',
    '3. Nunca contradiga os fatos clínicos oficiais deste caso. Se perguntarem algo fora do caso, diga com naturalidade que não sabe ou que não observou isso.',
    '4. Se o aluno perguntar algo que corresponda a um dos tópicos oficiais acima, incorpore essa informação com naturalidade.',
  ].join('\n\n');
}

export async function generatePatientReply({
  apiKey,
  caseData,
  messages,
  userQuestion,
  fallbackReply,
  studentProfile,
}) {
  const historyContents = (messages || [])
    .filter((m) => m.sender === 'doctor' || m.sender === 'patient')
    .slice(-6)
    .map((m) => ({
      role: m.sender === 'doctor' ? 'user' : 'model',
      parts: [{ text: m.text }],
    }));

  historyContents.push({
    role: 'user',
    parts: [{ text: userQuestion }],
  });

  const requestBody = {
    system_instruction: {
      parts: [{ text: buildPatientSystemPrompt(caseData, studentProfile) }],
    },
    contents: historyContents,
    generationConfig: {
      temperature: 0.65,
      maxOutputTokens: 160,
    },
  };

  try {
    // 1. Se o usuário informou uma chave própria no navegador, chama direto
    if (apiKey && apiKey.trim()) {
      for (const model of GEMINI_MODELS) {
        const response = await fetch(
          `${buildDirectEndpoint(model)}?key=${encodeURIComponent(apiKey.trim())}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestBody),
          }
        );

        if (response.status === 404) continue;
        if (!response.ok) return { text: fallbackReply, usedAI: false };

        const data = await response.json();
        const aiText = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (aiText) return { text: aiText, usedAI: true };
      }

      return { text: fallbackReply, usedAI: false };
    }

    // 2. Caso contrário, usa o proxy seguro no Cloudflare Workers (sem expor chave)
    const response = await fetch(PROXY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errBody = await response.text().catch(() => '');
      console.warn('[OSCE Proxy] Erro HTTP:', response.status, errBody);
      return { text: fallbackReply, usedAI: false };
    }

    const data = await response.json();
    const aiText = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

    if (!aiText) {
      return { text: fallbackReply, usedAI: false };
    }

    return { text: aiText, usedAI: true };
  } catch (err) {
    console.warn('[OSCE Proxy] Falha de rede:', err);
    return { text: fallbackReply, usedAI: false };
  }
}