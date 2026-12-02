/**
 * Serviço de conversa natural do paciente/acompanhante, análise da fala do médico
 * e extração automática de estações OSCE via Gemini API (Cloudflare Workers Proxy).
 */
import { auth } from './firebaseClient.js';

const PROXY_URL = 'https://osce-gemini-proxy.igortrindade2019freitas.workers.dev';

export const DEFAULT_PATIENT_BEHAVIOR = {
  emotionalState: 'Tranquilo',
  physicalCondition: 'Sem alterações aparentes',
  bodyPosture: 'Postura natural',
  communicationStyle: 'Formal e objetivo',
};

export function normalizePatientBehavior(caseData = null) {
  const raw =
    caseData?.behavior ||
    caseData?.patient?.behavior ||
    caseData?.patient ||
    {};

  return {
    emotionalState:
      raw.emotionalState ||
      caseData?.emotionalState ||
      DEFAULT_PATIENT_BEHAVIOR.emotionalState,
    physicalCondition:
      raw.physicalCondition ||
      caseData?.physicalCondition ||
      DEFAULT_PATIENT_BEHAVIOR.physicalCondition,
    bodyPosture:
      raw.bodyPosture ||
      caseData?.bodyPosture ||
      DEFAULT_PATIENT_BEHAVIOR.bodyPosture,
    communicationStyle:
      raw.communicationStyle ||
      caseData?.communicationStyle ||
      DEFAULT_PATIENT_BEHAVIOR.communicationStyle,
  };
}

function buildBehaviorActingGuidance(behavior) {
  const lines = [
    `Estado emocional: ${behavior.emotionalState}.`,
    `Condição física: ${behavior.physicalCondition}.`,
    `Postura corporal: ${behavior.bodyPosture}.`,
    `Estilo de comunicação: ${behavior.communicationStyle}.`,
  ];

  const cond = String(behavior.physicalCondition || '').toLowerCase();
  const emo = String(behavior.emotionalState || '').toLowerCase();
  const style = String(behavior.communicationStyle || '').toLowerCase();

  if (cond.includes('dor') || cond.includes('falta de ar') || cond.includes('debilitado')) {
    lines.push(
      'Como há desconforto físico ou sintoma ativo, use frases mais curtas e naturais, com pausas breves (...) quando fizer sentido, mostrando incômodo real sem exageros teatrais.'
    );
  } else if (cond.includes('cansado')) {
    lines.push(
      'Como há cansaço, responda de forma mais econômica e pausada, sem respostas longas.'
    );
  }

  if (emo.includes('ansioso') || emo.includes('assustado')) {
    lines.push(
      'Demonstre preocupação ou receio de forma humana, fazendo pequenas hesitações quando inseguro.'
    );
  } else if (emo.includes('irritado')) {
    lines.push(
      'Demonstre impaciência moderada e objetividade, sem perder a verossimilhança clínica.'
    );
  } else if (emo.includes('confuso')) {
    lines.push(
      'Mostre leve dificuldade para organizar datas ou detalhes exatos se não tiver certeza.'
    );
  }

  if (style.includes('informal') || style.includes('popular')) {
    lines.push('Use linguagem coloquial simples do dia a dia, evitando termos médicos técnicos.');
  } else if (style.includes('pouco comunicativo')) {
    lines.push('Seja direto e sucinto; só dê detalhes extras se o médico perguntar.');
  } else if (style.includes('comunicativo') || style.includes('detalhista')) {
    lines.push('Relate os detalhes percebidos com clareza, mantendo-se fiel aos fatos do caso.');
  }

  lines.push(
    'Nunca escreva indicações cênicas entre parênteses ou asteriscos (como "(suspira)" ou "*tosse*"), pois o texto é falado em voz alta.'
  );

  return lines.join(' ');
}

function resolveIsFemaleDoctor(studentProfile, caseData = null) {
  return (
    studentProfile?.titleStyle === 'Dra.' ||
    studentProfile?.avatarGender === 'female' ||
    studentProfile?.gender === 'female' ||
    caseData?.doctorGender === 'female'
  );
}

function getShortDoctorAddress(studentProfile, caseData = null) {
  const isFemale = resolveIsFemaleDoctor(studentProfile, caseData);
  const titleWord = isFemale ? 'Doutora' : 'Doutor';
  const rawName = String(studentProfile?.name || '').trim();
  const firstName = rawName ? rawName.split(/\s+/)[0] : '';
  return firstName ? `${titleWord} ${firstName}` : titleWord;
}

export function analyzeDoctorSpeechLocal(doctorText) {
  const norm = String(doctorText || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const presented =
    /\b(sou|me chamo|meu nome e|me apresento|ola|bom dia|boa tarde|boa noite)\b/.test(norm) &&
    /\b(medico|medica|doutor|doutora|estudante|academico|academica|interno|interna|periodo|semestre|medicina|atendimento|consulta)\b/.test(
      norm
    );

  const washedHands =
    /(alcool|higieniz|desinfet|assepsia|antissepsia|\blav(ei|o|ar|ando|ado|amos|arei)\b[^.!?]{0,20}\bmaos?\b|\blimp(ei|o|ar|ando)\b[^.!?]{0,20}\bmaos?\b|\bpass(ei|o|ar|ando)\b[^.!?]{0,20}\b(alcool|gel)\b)/.test(
      norm
    );

  return { presented, washedHands };
}

export function buildPatientSystemPrompt(
  caseData,
  studentProfile,
  messages = [],
  unlockedLabs = []
) {
  const topicsSummary = (caseData?.anamneseTopics || [])
    .map((t) => `- ${t.label}: ${t.response}`)
    .join('\n');

  const labsSummary = (caseData?.labExams || [])
    .map((l) => {
      const unlocked = unlockedLabs.includes(l.id);
      return `- ${l.label} [${unlocked ? 'LIBERADO' : 'AINDA NÃO LIBERADO'}]: ${l.result}`;
    })
    .join('\n');

  const isFemale = resolveIsFemaleDoctor(studentProfile, caseData);
  const shortAddress = getShortDoctorAddress(studentProfile, caseData);
  const alreadyGreeted = (messages || []).some((m) => m.sender === 'patient');
  const behavior = normalizePatientBehavior(caseData);
  const actingGuidance = buildBehaviorActingGuidance(behavior);

  const speakerPersona = caseData?.patient?.accompaniedBy
    ? `${caseData.patient.accompaniedBy} (acompanhante de ${caseData.patient.name})`
    : caseData?.patient?.name || 'Paciente';

  return [
    `Você está interpretando ${speakerPersona} em uma estação simulada de OSCE na área de ${caseData?.specialty || 'Clínica Médica'}.`,
    `Caso clínico: ${caseData?.title || 'Atendimento clínico'}.`,
    `Cenário: ${caseData?.scenario || 'consultorio'}.`,
    `Queixa principal inicial: "${caseData?.patient?.chiefComplaint || ''}".`,
    `Perfil comportamental e físico do caso:\n${actingGuidance}`,
    `Forma correta de chamar o médico quando necessário: "${shortAddress}" (escreva sempre por extenso "${isFemale ? 'Doutora' : 'Doutor'}", nunca use "Dr." ou "Dra.", e nunca use o sobrenome ou nome completo).`,
    isFemale
      ? 'A profissional que está atendendo é do sexo feminino: caso mencione o título ou se refira a ela, use sempre o feminino ("Doutora", "ela"), nunca "Doutor" no masculino.'
      : 'O profissional que está atendendo é do sexo masculino: caso mencione o título ou se refira a ele, use sempre o masculino ("Doutor", "ele"), nunca "Doutora" no feminino.',
    alreadyGreeted
      ? 'A conversa já começou: NÃO repita o nome ou título do médico nesta resposta. Responda direto à pergunta ou fala de forma natural.'
      : `Na abertura, você pode chamar o médico de "${shortAddress}" no máximo uma vez, sem repetir nas próximas falas.`,
    `Fatos clínicos oficiais deste caso (anamnese e percepções leigas):\n${topicsSummary || '- Sem tópicos extras cadastrados.'}`,
    `Situação dos exames complementares neste momento:\n${labsSummary || '- Nenhum exame complementar específico cadastrado.'}`,
    'Regras de atuação:',
    '1. Responda sempre em português do Brasil, de forma natural, humana e direta (1 a 3 frases curtas, adequadas para falar em voz alta).',
    '2. Nunca diga o nome do diagnóstico, nem sugira exames, doses ou condutas médicas; fale como paciente ou acompanhante leigo.',
    '3. Nunca contradiga os fatos clínicos oficiais deste caso. Se perguntarem algo fora do caso, diga com naturalidade que não sabe ou que não percebeu isso.',
    '4. Se o aluno perguntar por resultado de exame complementar que ainda não foi solicitado/liberado, diga que ainda não tem esse resultado e que ele precisa solicitar na etapa de exames.',
    '5. Não antecipe achados técnicos de exame físico que o aluno ainda não examinou, a menos que seja um sintoma evidente percebido pelo paciente/acompanhante.',
    '6. PAPEL FIXO: quem conversa com você é o MÉDICO (o usuário do simulador). Você NUNCA é o médico nem um assistente: jamais diga que está aqui para ajudar, nunca ofereça remédio, tratamento ou orientação, e nunca faça perguntas de anamnese ao médico. Só responda ao que ele perguntar e conte a sua história.',
    '7. Se a fala do médico vier vazia, sem sentido ou em outro idioma, responda apenas "Desculpe, doutor, não entendi." e nada mais.',
  ].join('\n\n');
}

export async function generatePatientReply({
  caseData,
  messages,
  userQuestion,
  fallbackReply,
  studentProfile,
  unlockedLabs = [],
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
      parts: [
        {
          text: buildPatientSystemPrompt(
            caseData,
            studentProfile,
            messages,
            unlockedLabs
          ),
        },
      ],
    },
    contents: historyContents,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 160,
    },
  };

  try {
    const response = await fetch(PROXY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      return { text: fallbackReply, usedAI: false };
    }

    const data = await response.json();
    const aiText = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!aiText) return { text: fallbackReply, usedAI: false };

    const cleanedText = aiText
      .replace(/\s*\([^)]*\)\s*/g, ' ')
      .replace(/\s*\*[^*]*\*\s*/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const finalText = cleanedText || aiText;
    const isFemale = resolveIsFemaleDoctor(studentProfile, caseData);
    const normalizedReply = isFemale
      ? finalText.replace(/\bDoutor\b/g, 'Doutora').replace(/\bdoutor\b/g, 'doutora')
      : finalText;

    return { text: normalizedReply, usedAI: true };
  } catch (err) {
    console.warn('[OSCE Proxy] Falha de rede:', err);
    return { text: fallbackReply, usedAI: false };
  }
}

function parseJsonSafely(rawOutput = '') {
  const cleaned = String(rawOutput)
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) {
      throw new Error('A IA não retornou um JSON válido.');
    }
    return JSON.parse(match[0]);
  }
}

export async function extractCaseFromMaterial({ rawText = '', fileData = null }) {
  const instruction = [
    'Você é um especialista em educação médica e criação de estações práticas OSCE.',
    'Analise o texto e/ou documento anexado (caso clínico, apostila, checklist ou resumo) e extraia/estruture uma estação OSCE completa.',
    'Responda EXCLUSIVAMENTE com um objeto JSON válido (sem blocos de markdown ```json), contendo exatamente estas chaves:',
    '{',
    '  "title": "Título curto da estação",',
    '  "specialty": "Pediatria | Clínica Médica | Cardiologia | Ginecologia e Obstetrícia | Cirurgia | Saúde Coletiva",',
    '  "scenario": "consultorio | enfermaria",',
    '  "patientName": "Nome e idade do paciente",',
    '  "patientProfile": "baby (menor de 2 anos, no colo) | child_girl | child_boy | adult_female | adult_male | elderly_female | elderly_male",',
    '  "accompaniedBy": "Nome/parentesco do acompanhante ou string vazia se vier sozinho",',
    '  "companionProfile": "none | mother | father | elderly_female | elderly_male",',
    '  "emotionalState": "Tranquilo | Ansioso | Assustado | Irritado | Triste | Confuso",',
    '  "physicalCondition": "Sem alterações aparentes | Cansado | Com dor | Com falta de ar | Debilitado",',
    '  "bodyPosture": "Postura natural | Curvado, demonstrando desconforto | Agitado, movimentando-se constantemente | Imóvel, com pouca movimentação",',
    '  "communicationStyle": "Formal e objetivo | Informal, linguagem popular | Pouco comunicativo | Comunicativo e detalhista",',
    '  "chiefComplaint": "Fala inicial natural em primeira pessoa do paciente ou acompanhante",',
    '  "question1": "Principal pergunta/tópico da anamnese",',
    '  "answer1": "Resposta realista do paciente/acompanhante a essa pergunta",',
    '  "examResult": "Achados objetivos do exame físico e sinais vitais",',
    '  "correctDiag": "Diagnóstico principal correto",',
    '  "wrongDiag": "Diagnóstico diferencial distrator plausível",',
    '  "correctMgmt": "Conduta terapêutica e exames de primeira linha"',
    '}',
  ].join('\n');

  const parts = [{ text: instruction }];

  if (rawText && rawText.trim()) {
    parts.push({ text: `Material textual / checklist:\n${rawText.trim()}` });
  }

  if (fileData?.base64 && fileData?.mimeType) {
    parts.push({
      inline_data: {
        mime_type: fileData.mimeType,
        data: fileData.base64,
      },
    });
  }

  const requestBody = {
    contents: [{ role: 'user', parts }],
    generationConfig: {
      temperature: 0.25,
      maxOutputTokens: 1200,
    },
  };

  // rota exclusiva do professor: o Worker confere o login Firebase
  const user = auth.currentUser;
  if (!user) throw new Error('Faça login como professor para usar a extração com IA.');
  const idToken = await user.getIdToken();

  const response = await fetch(`${PROXY_URL}/extract-case`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
    body: JSON.stringify(requestBody),
  });

  if (response.status === 401) {
    throw new Error('Acesso restrito: entre com a conta de professor autorizada.');
  }
  if (!response.ok) {
    throw new Error(`Erro HTTP ${response.status} ao processar material com IA.`);
  }

  const data = await response.json();
  const rawOutput = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  return parseJsonSafely(rawOutput);
}