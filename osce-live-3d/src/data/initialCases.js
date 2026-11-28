/**
 * Casos clínicos estruturados no padrão oficial OSCE (30 pontos por blocos)
 * Cenários suportados: 'consultorio' | 'enfermaria'
 */
export const INITIAL_CASES = [
  {
    id: 'ped-geca-plano-a',
    title: 'Diarreia Aguda na Infância (GECA)',
    specialty: 'Pediatria',
    scenario: 'consultorio',
    durationSeconds: 420, // 7 minutos
    patient: {
      name: 'Lucas (3 anos) + Mãe (Mariana)',
      age: '3 anos',
      accompaniedBy: 'Mãe (Mariana, 28 anos)',
      shirtColor: '#38bdf8',
      companionColor: '#f472b6',
      chiefComplaint: 'Doutor, o Lucas está com diarreia desde ontem e estou muito preocupada.',
    },
    vitals: {
      pa: '95 x 60 mmHg',
      fc: '108 bpm',
      fr: '22 irpm',
      temp: '37.4 °C',
      spo2: '99%',
      hydration: 'Mucosas úmidas, lágrima presente, turgor normal, alerta, bebe água normalmente (Sem desidratação).',
    },
    anamneseTopics: [
      {
        id: 'febre_vomitos',
        label: 'Perguntar sobre febre, vômitos e estado geral',
        keywords: ['febre', 'vomito', 'vômito', 'consciencia', 'consciência', 'prostrado', 'atividade'],
        response: 'Ele teve um pico de 37,6 °C ontem à noite, vomitou apenas uma vez ontem, mas hoje está brincando normal e bebendo água.',
      },
      {
        id: 'sangue_muco',
        label: 'Questionar sangue ou muco nas fezes',
        keywords: ['sangue', 'muco', 'fezes', 'coco', 'cocô', 'disenteria', 'aspecto'],
        response: 'Não tem sangue nem muco não, doutor. São fezes bem líquidas, amareladas, umas 4 vezes desde ontem.',
      },
      {
        id: 'comorbidades',
        label: 'Investigar comorbidades, alergias e história pregressa',
        keywords: ['comorbidade', 'doenca', 'doença', 'alergia', 'remedio', 'remédio', 'internado', 'pregressa'],
        response: 'Ele é saudável, não tem alergia a nenhum remédio e nunca ficou internado. Vacinas estão em dia.',
      },
      {
        id: 'saneamento',
        label: 'Questionar saneamento básico e alimentação',
        keywords: ['saneamento', 'agua', 'água', 'esgoto', 'creche', 'escola', 'comeu', 'alimento'],
        response: 'Em casa temos água tratada e rede de esgoto, mas na creche dele outras duas crianças tiveram diarreia essa semana.',
      },
    ],
    physicalExams: [
      {
        id: 'sinais_vitais',
        label: 'Solicitar Sinais Vitais completos',
        timeCost: 15,
        result: 'PA: 95x60 mmHg | FC: 108 bpm | FR: 22 irpm | Temp: 37,4 °C | SpO2: 99%.',
      },
      {
        id: 'sinais_desidratacao',
        label: 'Avaliar Sinais de Desidratação (mucosas, turgor, enchimento capilar)',
        timeCost: 20,
        result: 'Criança ativa, olhos normais, lágrimas presentes, mucosa oral úmida, sinal da prega desaparece imediatamente, TEC < 2s.',
      },
    ],
    labExams: [
      {
        id: 'hemograma_fezes',
        label: 'Solicitar Hemograma + Coprocultura (Desnecessário no Plano A)',
        timeCost: 30,
        unnecessary: true,
        result: 'Exames laboratoriais não recomendados para GECA aguda sem sinais de alarme ou desidratação.',
      },
    ],
    expectedDiagnosis: 'geca sem sinais de desidratacao',
    diagnosisOptions: [
      'GECA sem sinais de desidratação (Plano A)',
      'GECA com desidratação grave (Plano C)',
      'Disenteria bacteriana invasiva',
      'Intussuscepção intestinal',
    ],
    managementOptions: [
      { id: 'sro_casa', label: 'Prescrever SRO (1 sachê em 1L de água, 100-200 mL após cada evacuação)' },
      { id: 'zinco', label: 'Prescrever Zinco 20 mg/dia por 10 dias' },
      { id: 'orientar_sinais', label: 'Orientar mãe sobre sinais de alarme / desidratação e retorno à UBS' },
      { id: 'nao_atb', label: 'NÃO prescrever antibiótico nem antiemético no PS' },
      { id: 'expansao_iv', label: 'Prescrever expansão venosa com SF 0,9% 20 mL/kg no PS' },
      { id: 'atb_empirico', label: 'Iniciar Ceftriaxona ou Ciprofloxacino empírico' },
    ],
    checklist: [
      // BÁSICO (3 pts)
      { id: 'chk_apres', block: 'Básico', label: 'Apresentação cordial à mãe e à criança', points: 1, autoKey: 'presented' },
      { id: 'chk_maos', block: 'Básico', label: 'Higienização das mãos antes do exame', points: 1, autoKey: 'washedHands' },
      { id: 'chk_postura', block: 'Básico', label: 'Postura adequada e comunicação clara com acompanhante', points: 1, autoKey: 'politeTone' },
      // ANAMNESE (4 pts)
      { id: 'chk_febre', block: 'Anamnese', label: 'Questionou febre, vômitos e estado geral', points: 1, topicId: 'febre_vomitos' },
      { id: 'chk_comorb', block: 'Anamnese', label: 'Questionou comorbidades e história pregressa', points: 1, topicId: 'comorbidades' },
      { id: 'chk_sangue', block: 'Anamnese', label: 'Questionou sangue ou muco nas fezes', points: 1, topicId: 'sangue_muco' },
      { id: 'chk_saneam', block: 'Anamnese', label: 'Questionou saneamento básico / epidemiologia', points: 1, topicId: 'saneamento' },
      // EXAME FÍSICO E EXAMES (6 pts)
      { id: 'chk_sv', block: 'Exame Físico', label: 'Solicitou Sinais Vitais', points: 2, examId: 'sinais_vitais' },
      { id: 'chk_desid', block: 'Exame Físico', label: 'Avaliou sinais de desidratação', points: 2, examId: 'sinais_desidratacao' },
      { id: 'chk_no_lab', block: 'Exame Físico', label: 'NÃO solicitou exames complementares desnecessários', points: 2, avoidLabId: 'hemograma_fezes' },
      // DIAGNÓSTICO (6 pts)
      { id: 'chk_diag', block: 'Diagnóstico', label: 'Diagnosticou GECA sem sinais de desidratação (Plano A)', points: 6, diagMatch: 'Plano A' },
      // MANEJO (11 pts)
      { id: 'chk_sro', block: 'Manejo', label: 'Prescreveu SRO e explicou diluição/oferta (100-200 mL)', points: 3, mgmtId: 'sro_casa' },
      { id: 'chk_zinco', block: 'Manejo', label: 'Prescreveu Zinco 20 mg/dia por 10 dias', points: 2, mgmtId: 'zinco' },
      { id: 'chk_alarme', block: 'Manejo', label: 'Orientou sinais de desidratação e retorno na UBS', points: 2, mgmtId: 'orientar_sinais' },
      { id: 'chk_no_atb', block: 'Manejo', label: 'NÃO prescreveu antibiótico nem medicação IV no PS', points: 4, mgmtId: 'nao_atb', forbidMgmtIds: ['expansao_iv', 'atb_empirico'] },
    ],
  },
  {
    id: 'ped-pneumonia-enfermaria',
    title: 'Pneumonia Comunitária com Tiragem Subcostal',
    specialty: 'Pediatria',
    scenario: 'enfermaria',
    durationSeconds: 420,
    patient: {
      name: 'Sofia (4 anos) — Leito 02',
      age: '4 anos',
      accompaniedBy: 'Pai (Carlos, 34 anos)',
      shirtColor: '#60a5fa',
      companionColor: '#94a3b8',
      chiefComplaint: 'Ela está com tosse forte há 4 dias, febre alta e cansaço para respirar.',
    },
    vitals: {
      pa: '92 x 58 mmHg',
      fc: '134 bpm',
      fr: '46 irpm (Taquipneia)',
      temp: '38.9 °C',
      spo2: '91% em ar ambiente',
      hydration: 'Taquipneica, tiragem subcostal leve, murmúrio vesicular diminuído em base direita com estertores crepitantes.',
    },
    anamneseTopics: [
      {
        id: 'tempo_febre',
        label: 'Investigar duração da febre e evolução da tosse',
        keywords: ['febre', 'tosse', 'dias', 'inicio', 'início', 'piorou'],
        response: 'Começou com resfriado há 4 dias, mas ontem a febre subiu para 39 graus e ela ficou bem cansadinha.',
      },
      {
        id: 'esforco_resp',
        label: 'Questionar esforço respiratório, gemência ou cianose',
        keywords: ['cansaco', 'cansaço', 'respirar', 'falta de ar', 'roxa', 'afundando', 'costela'],
        response: 'Percebi a barriguinha e as costelas dela afundando mais rápido desde hoje cedo, doutor.',
      },
      {
        id: 'vacinas_alergia',
        label: 'Checar vacinação (Pneumo-10) e alergias medicamentosas',
        keywords: ['vacina', 'alergia', 'penicilina', 'amoxicilina', 'cartao', 'cartão'],
        response: 'As vacinas estão todas em dia no cartão. Não tem alergia a penicilina nem a nenhum remédio.',
      },
    ],
    physicalExams: [
      {
        id: 'sv_oximetria',
        label: 'Aferir Sinais Vitais, FR e Oximetria de Pulso',
        timeCost: 15,
        result: 'FR: 46 irpm (Taquipneia para idade) | FC: 134 bpm | Temp: 38,9 °C | SpO2: 91% em ar ambiente.',
      },
      {
        id: 'ausculta_pulm',
        label: 'Realizar Ausculta Pulmonar e avaliar tiragem',
        timeCost: 20,
        result: 'Presença de tiragem subcostal. Estertores crepitantes e redução do murmúrio vesicular em base pulmonar direita.',
      },
    ],
    labExams: [
      {
        id: 'rx_torax',
        label: 'Solicitar Radiografia de Tórax (PA e Perfil)',
        timeCost: 25,
        unnecessary: false,
        result: 'Consolidação alveolar em lobo inferior direito com broncograma aéreo. Sem derrame pleural.',
      },
    ],
    expectedDiagnosis: 'pneumonia adquirida na comunidade grave',
    diagnosisOptions: [
      'Pneumonia Adquirida na Comunidade (PAC) com sinais de gravidade',
      'IVAS viral não complicada (Resfriado comum)',
      'Crise asmática leve sem infecção',
      'Laringotraqueíte viral (Crupe)',
    ],
    managementOptions: [
      { id: 'o2_suplementar', label: 'Ofertar O2 suplementar para manter SpO2 >= 94%' },
      { id: 'atb_iv', label: 'Iniciar antibioticoterapia venosa hospitalar (Ampicilina ou Penicilina Cristalina)' },
      { id: 'antitermico', label: 'Prescrever antitérmico e hidratação de manutenção' },
      { id: 'alta_amox', label: 'Dar alta imediata com Amoxicilina oral para casa' },
    ],
    checklist: [
      { id: 'chk_apres', block: 'Básico', label: 'Apresentação à criança e ao pai', points: 1.5, autoKey: 'presented' },
      { id: 'chk_maos', block: 'Básico', label: 'Higienização das mãos e uso de EPI', points: 1.5, autoKey: 'washedHands' },
      { id: 'chk_febre', block: 'Anamnese', label: 'Investigou tempo de febre e tosse', points: 1.5, topicId: 'tempo_febre' },
      { id: 'chk_esforco', block: 'Anamnese', label: 'Questionou sinais de desconforto respiratório', points: 1.5, topicId: 'esforco_resp' },
      { id: 'chk_vac', block: 'Anamnese', label: 'Checou vacinação e alergia a antibióticos', points: 1, topicId: 'vacinas_alergia' },
      { id: 'chk_sv', block: 'Exame Físico', label: 'Aferiu FR e SpO2 corretamente', points: 2, examId: 'sv_oximetria' },
      { id: 'chk_ausc', block: 'Exame Físico', label: 'Realizou ausculta pulmonar e identificou tiragem', points: 2, examId: 'ausculta_pulm' },
      { id: 'chk_rx', block: 'Exame Físico', label: 'Solicitou Radiografia de Tórax', points: 2, labId: 'rx_torax' },
      { id: 'chk_diag', block: 'Diagnóstico', label: 'Diagnosticou PAC com sinais de gravidade / internação', points: 6, diagMatch: 'PAC' },
      { id: 'chk_o2', block: 'Manejo', label: 'Indicou Oxigenoterapia suplementar (SpO2 < 92%)', points: 4, mgmtId: 'o2_suplementar' },
      { id: 'chk_atb', block: 'Manejo', label: 'Indicou internação + Antibiótico endovenoso', points: 5, mgmtId: 'atb_iv', forbidMgmtIds: ['alta_amox'] },
      { id: 'chk_sint', block: 'Manejo', label: 'Prescreveu antitérmico e suporte hídrico', points: 2, mgmtId: 'antitermico' },
    ],
  },
];
