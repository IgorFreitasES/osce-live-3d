/**
 * Serviço de conversa natural do paciente/acompanhante via Gemini API
 * Tenta modelos Flash rápidos em ordem caso algum retorne 404 na conta,
 * mantendo fallback local se não houver API Key ou em falha de rede.
 */
const GEMINI_MODELS = [
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash',
  'gemini-2.0-flash-lite',
];

function buildEndpoint(model) {
  return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
}

export function buildPatientSystemPrompt(caseData) {
  const topicsSummary = (caseData.anamneseTopics || [])
    .map((t) => `- ${t.label}: ${t.response}`)
    .join('\n');

  const vitalsSummary = caseData.vitals
    ? `PA: ${caseData.vitals.pa}, FC: ${caseData.vitals.fc}, FR: ${caseData.vitals.fr}, Temp: ${caseData.vitals.temp}, SpO2: ${caseData.vitals.spo2}. Achados: ${caseData.vitals.hydration}`
    : 'Sinais vitais só devem ser revelados quando o médico realizar o exame físico.';

  return [
    `Você está interpretando ${caseData.patient.accompaniedBy || caseData.patient.name} em uma estação simulada de OSCE na área de ${caseData.specialty}.`,
    `Caso clínico: ${caseData.title}.`,
    `Queixa principal inicial: "${caseData.patient.chiefComplaint}".`,
    `Fatos clínicos oficiais deste caso:\n${topicsSummary}`,
    `Dados objetivos de exame/sinais vitais: ${vitalsSummary}`,
    'Regras de atuação:',
    '1. Responda sempre em português do Brasil, de forma natural, humana e direta (1 a 3 frases curtas, adequadas para falar em voz alta).',
    '2. Nunca diga o nome do diagnóstico nem termos médicos difíceis como se fosse o médico; fale como paciente ou acompanhante leigo.',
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
}) {
  if (!apiKey || !apiKey.trim()) {
    return { text: fallbackReply, usedAI: false };
  }

  const historyContents = (messages || [])
    .filter((m) => m.sender === 'doctor' || m.sender === 'patient')
    .slice(-8)
    .map((m) => ({
      role: m.sender === 'doctor' ? 'user' : 'model',
      parts: [{ text: m.text }],
    }));

  historyContents.push({
    role: 'user',
    parts: [{ text: userQuestion }],
  });

  try {
    let aiText = '';

    for (const model of GEMINI_MODELS) {
      const response = await fetch(
        `${buildEndpoint(model)}?key=${encodeURIComponent(apiKey.trim())}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            system_instruction: {
              parts: [{ text: buildPatientSystemPrompt(caseData) }],
            },
            contents: historyContents,
            generationConfig: {
              temperature: 0.65,
              maxOutputTokens: 160,
            },
          }),
        }
      );

      if (response.status === 404) {
        console.warn(`[Gemini API] Modelo ${model} retornou 404, tentando próximo...`);
        continue;
      }

      if (!response.ok) {
        const errBody = await response.text().catch(() => '');
        console.warn('[Gemini API] Erro HTTP:', response.status, errBody);
        return { text: fallbackReply, usedAI: false };
      }

      const data = await response.json();
      aiText = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
      if (aiText) break;
    }

    if (!aiText) {
      return { text: fallbackReply, usedAI: false };
    }

    return { text: aiText, usedAI: true };
  } catch (err) {
    console.warn('[Gemini API] Falha de rede:', err);
    return { text: fallbackReply, usedAI: false };
  }
}