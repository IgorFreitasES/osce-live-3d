export const INITIAL_CASES = [
  {
    id: 'ped-gastro-01',
    title: 'Desidratação Aguda por Gastroenterite Infantil',
    specialty: 'Pediatria',
    scenario: 'consultorio',
    durationSeconds: 420,
    patient: {
      name: 'Lucas (4 anos)',
      profile: 'child_boy',
      isChild: true,
      accompaniedBy: 'Mãe (Mariana, 32 anos)',
      companionProfile: 'mother',
      shirtColor: '#38bdf8',
      companionColor: '#c084fc',
      chiefComplaint:
        'Doutor, trouxe o Lucas porque ele está vomitando muito e com diarreia líquida desde ontem à tarde.',
    },
    vitals: {
      pa: '92x58 mmHg',
      fc: '128 bpm',
      fr: '26 irpm',
      temp: '37,8 °C',
      spo2: '98%',
      hydration:
        'Mucosas secas, olhos levemente encovados, lágrima diminuída, tempo de enchimento capilar de 2 segundos, sinal da prega com retorno lento.',
    },
    anamneseTopics: [
      {
        id: 'topic_diarreia',
        label: 'Investigar características da diarreia (frequência, sangue, muco)',
        keywords: ['diarreia', 'fezes', 'coco', 'sangue', 'muco', 'liquida', 'vezes'],
        response:
          'Foram uns oito episódios desde ontem, bem líquida e amarelada, mas não vi sangue nem muco.',
      },
      {
        id: 'topic_vomitos',
        label: 'Investigar vômitos e aceitação de líquidos',
        keywords: ['vomito', 'vomitando', 'agua', 'liquido', 'aceita', 'bebe', 'mama'],
        response:
          'Ele vomitou umas cinco vezes. Quando dou água de uma vez ele coloca para fora, mas de colherinha até segura um pouco.',
      },
      {
        id: 'topic_diurese',
        label: 'Perguntar sobre diurese (urina / fraldas)',
        keywords: ['urina', 'xixi', 'diurese', 'fralda', 'banheiro'],
        response:
          'Ele fez bem menos xixi hoje, a última vez foi há quase seis horas e saiu bem concentrado.',
      },
      {
        id: 'topic_epidemiologia',
        label: 'Investigar contatos, creche ou alimentação recente',
        keywords: ['creche', 'escola', 'comeu', 'alimento', 'alguem', 'contato'],
        response:
          'Na creche dele tiveram outras duas crianças com virose essa semana.',
      },
    ],
    physicalExams: [
      {
        id: 'exam_hidratacao',
        label: 'Avaliar estado geral, hidratação e mucosas',
        timeCost: 20,
        result:
          'Criança irritada/sedenta, mucosas secas, olhos fundos, sinal da prega com retorno lento (< 2s). Sinais vitais: FC 128 bpm, PA 92x58 mmHg, Temp 37,8°C.',
      },
      {
        id: 'exam_abdome',
        label: 'Exame abdominal',
        timeCost: 20,
        result:
          'Abdome plano, flácido, ruídos hidroaéreos aumentados, indolor à palpação profunda, sem visceromegalias ou sinais de irritação peritoneal.',
      },
    ],
    labExams: [
      {
        id: 'lab_glicemia',
        label: 'Glicemia capilar',
        timeCost: 15,
        result: 'Glicemia capilar: 84 mg/dL (normoglicemia).',
      },
    ],
    expectedDiagnosis: 'Gastroenterite aguda com desidratação moderada (Plano B)',
    diagnosisOptions: [
      'Gastroenterite aguda com desidratação moderada (Plano B)',
      'Apendicite aguda em fase inicial',
      'Gastroenterite sem desidratação (Plano A)',
      'Choque hipovolêmico grave (Plano C)',
    ],
    managementOptions: [
      {
        id: 'mgmt_sro_plano_b',
        label: 'Iniciar Terapia de Reidratação Oral (SRO) na unidade (Plano B: 50 a 100 mL/kg em 4h)',
      },
      {
        id: 'mgmt_zinco',
        label: 'Prescrever suplementação de Sulfato de Zinco por 10 a 14 dias',
      },
      {
        id: 'mgmt_sinais_alarme',
        label: 'Orientar sinais de alarme e retorno imediato',
      },
      {
        id: 'mgmt_atb_empirico',
        label: 'Prescrever antibiótico empírico de amplo espectro',
      },
    ],
    checklist: [
      {
        id: 'c1',
        block: 'Básico',
        label: 'Apresentou-se adequadamente ao paciente/acompanhante',
        points: 2,
        autoKey: 'presented',
      },
      {
        id: 'c2',
        block: 'Básico',
        label: 'Higienizou as mãos com álcool antes do atendimento',
        points: 2,
        autoKey: 'washedHands',
      },
      {
        id: 'c3',
        block: 'Anamnese',
        label: 'Investigou características da diarreia (frequência e sangue/muco)',
        points: 4,
        topicId: 'topic_diarreia',
      },
      {
        id: 'c4',
        block: 'Anamnese',
        label: 'Investigou vômitos e tolerância oral a líquidos',
        points: 4,
        topicId: 'topic_vomitos',
      },
      {
        id: 'c5',
        block: 'Anamnese',
        label: 'Avaliou diurese / volume urinário',
        points: 3,
        topicId: 'topic_diurese',
      },
      {
        id: 'c6',
        block: 'Exame Físico',
        label: 'Avaliou estado de hidratação e sinais vitais',
        points: 4,
        examId: 'exam_hidratacao',
      },
      {
        id: 'c7',
        block: 'Diagnóstico',
        label: 'Definiu Gastroenterite aguda com desidratação moderada (Plano B)',
        points: 5,
        diagMatch: 'Gastroenterite aguda com desidratação moderada (Plano B)',
      },
      {
        id: 'c8',
        block: 'Manejo',
        label: 'Indicou Terapia de Reidratação Oral (Plano B) sem antibiótico desnecessário',
        points: 6,
        mgmtId: 'mgmt_sro_plano_b',
        forbidMgmtIds: ['mgmt_atb_empirico'],
      },
    ],
  },
  {
    id: 'cm-pneumonia-02',
    title: 'Pneumonia Adquirida na Comunidade em Enfermaria',
    specialty: 'Clínica Médica',
    scenario: 'enfermaria',
    durationSeconds: 420,
    patient: {
      name: 'Sr. Antônio (68 anos)',
      profile: 'elderly_male',
      isChild: false,
      accompaniedBy: null,
      companionProfile: 'none',
      shirtColor: '#60a5fa',
      companionColor: '#94a3b8',
      chiefComplaint:
        'Doutor, estou com uma tosse carregada, febre e falta de ar que pioraram muito nos últimos três dias.',
    },
    vitals: {
      pa: '130x80 mmHg',
      fc: '104 bpm',
      fr: '25 irpm',
      temp: '38,6 °C',
      spo2: '91% em ar ambiente',
      hydration:
        'Lúcido e orientado no tempo e espaço (Glasgow 15), taquipneico leve, crepitações finas em base pulmonar direita.',
    },
    anamneseTopics: [
      {
        id: 'topic_tosse_febre',
        label: 'Caracterizar tosse, expectoração e febre',
        keywords: ['tosse', 'catarro', 'escarro', 'febre', 'calafrio', 'dias'],
        response:
          'A tosse começou há quatro dias e agora sai um catarro amarelado grosso. Tive febre de quase 39 graus ontem.',
      },
      {
        id: 'topic_dispneia_dor',
        label: 'Investigar dispneia e dor torácica ventilatório-dependente',
        keywords: ['ar', 'cansaco', 'falta', 'dor', 'peito', 'respirar'],
        response:
          'Sinto falta de ar até para ir ao banheiro e uma pontada no lado direito das costas quando puxo o ar fundo.',
      },
      {
        id: 'topic_comorbidades',
        label: 'Investigar comorbidades, tabagismo e alergias medicamentosas',
        keywords: ['pressao', 'diabetes', 'fuma', 'tabagismo', 'alergia', 'remedio'],
        response:
          'Tenho pressão alta controlada com losartana, parei de fumar há dez anos e não tenho alergia a nenhum remédio.',
      },
    ],
    physicalExams: [
      {
        id: 'exam_respiratorio',
        label: 'Ausculta pulmonar e oximetria',
        timeCost: 25,
        result:
          'Murmúrio vesicular diminuído e estertores crepitantes em base direita. FR 25 irpm, SpO2 91% em ar ambiente, FC 104 bpm, PA 130x80 mmHg.',
      },
      {
        id: 'exam_neuro',
        label: 'Avaliação do nível de consciência (CURB-65)',
        timeCost: 15,
        result:
          'Paciente vigil, orientado auto e alopsiquicamente, sem confusão mental.',
      },
    ],
    labExams: [
      {
        id: 'lab_rx_torax',
        label: 'Radiografia de Tórax PA e Perfil',
        timeCost: 30,
        result:
          'Consolidação alveolar homogênea em lobo inferior direito com broncograma aéreo, sem derrame pleural volumoso.',
      },
      {
        id: 'lab_ureia_hmg',
        label: 'Hemograma e Ureia sérica',
        timeCost: 25,
        result:
          'Leucocitose (16.400/mm³) com desvio à esquerda; Ureia: 38 mg/dL.',
      },
    ],
    expectedDiagnosis: 'Pneumonia Adquirida na Comunidade (PAC) bacteriana',
    diagnosisOptions: [
      'Pneumonia Adquirida na Comunidade (PAC) bacteriana',
      'Insuficiência cardíaca descompensada isolada',
      'Asma brônquica em crise leve',
      'Tromboembolismo pulmonar maciço',
    ],
    managementOptions: [
      {
        id: 'mgmt_o2_suplementar',
        label: 'Ofertar oxigenoterapia suplementar para manter SpO2 >= 94%',
      },
      {
        id: 'mgmt_atb_pac',
        label: 'Iniciar antibioticoterapia empírica para PAC (Beta-lactâmico + Macrolídeo)',
      },
      {
        id: 'mgmt_alta_sem_atb',
        label: 'Dar alta imediata apenas com xarope antitussígeno',
      },
    ],
    checklist: [
      {
        id: 'c1',
        block: 'Básico',
        label: 'Apresentou-se adequadamente ao paciente',
        points: 2,
        autoKey: 'presented',
      },
      {
        id: 'c2',
        block: 'Básico',
        label: 'Higienizou as mãos com álcool antes do exame',
        points: 2,
        autoKey: 'washedHands',
      },
      {
        id: 'c3',
        block: 'Anamnese',
        label: 'Investigou características da tosse, expectoração e febre',
        points: 4,
        topicId: 'topic_tosse_febre',
      },
      {
        id: 'c4',
        block: 'Anamnese',
        label: 'Avaliou dispneia, dor pleurítica e comorbidades/alergias',
        points: 4,
        topicId: 'topic_comorbidades',
      },
      {
        id: 'c5',
        block: 'Exame Físico',
        label: 'Realizou ausculta pulmonar e verificou oximetria',
        points: 5,
        examId: 'exam_respiratorio',
      },
      {
        id: 'c6',
        block: 'Exames',
        label: 'Solicitou Radiografia de Tórax',
        points: 3,
        labId: 'lab_rx_torax',
      },
      {
        id: 'c7',
        block: 'Diagnóstico',
        label: 'Diagnosticou Pneumonia Adquirida na Comunidade (PAC) bacteriana',
        points: 5,
        diagMatch: 'Pneumonia Adquirida na Comunidade (PAC) bacteriana',
      },
      {
        id: 'c8',
        block: 'Manejo',
        label: 'Indicou oxigenoterapia e antibioticoterapia empírica adequada',
        points: 5,
        mgmtId: 'mgmt_atb_pac',
        forbidMgmtIds: ['mgmt_alta_sem_atb'],
      },
    ],
  },
];