export function buildCasesForDoctorGender(doctorGender = 'male') {
  const isFemale =
    doctorGender === 'female' ||
    doctorGender === 'Dra.' ||
    doctorGender === 'doutora';
  const salutation = isFemale ? 'Doutora' : 'Doutor';

  return [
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
        chiefComplaint: `${salutation}, trouxe o Lucas porque ele está vomitando muito e com diarreia líquida desde ontem à tarde.`,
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
        chiefComplaint: `${salutation}, estou com uma tosse carregada, febre e falta de ar que pioraram muito nos últimos três dias.`,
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
    {
      id: 'cm-has-03',
      title: 'Hipertensão Arterial Sistêmica em Consulta Ambulatorial',
      specialty: 'Clínica Médica',
      scenario: 'consultorio',
      durationSeconds: 360,
      patient: {
        name: 'Helena (49 anos)',
        profile: 'adult_female',
        isChild: false,
        accompaniedBy: null,
        companionProfile: 'none',
        shirtColor: '#f472b6',
        companionColor: '#94a3b8',
        chiefComplaint: `${salutation}, medi a pressão na farmácia essa semana e deu 15 por 9, mas não estou sentindo nada de diferente.`,
      },
      vitals: {
        pa: '154x94 mmHg',
        fc: '78 bpm',
        fr: '16 irpm',
        temp: '36,5 °C',
        spo2: '99%',
        hydration:
          'Corada, hidratada, sem edema de membros inferiores, bulhas rítmicas normofonéticas sem sopros.',
      },
      anamneseTopics: [
        {
          id: 'topic_habitos',
          label: 'Investigar alimentação (sal), atividade física, sono e estresse',
          keywords: ['sal', 'comida', 'exercicio', 'caminhada', 'sono', 'dorme', 'estresse'],
          response:
            'Como bastante comida pronta no trabalho, não faço exercício físico e ando dormindo pouco por conta do serviço.',
        },
        {
          id: 'topic_historico_familiar',
          label: 'Investigar histórico familiar de HAS e eventos cardiovasculares',
          keywords: ['familia', 'mae', 'pai', 'avô', 'pressao', 'infarto', 'avc'],
          response:
            'Minha mãe tem pressão alta há anos e meu pai teve um infarto aos 62 anos.',
        },
        {
          id: 'topic_sintomas_alarme',
          label: 'Investigar cefaleia intensa, dor torácica ou alterações visuais',
          keywords: ['cabeca', 'dor', 'peito', 'visao', 'falta', 'ar', 'tontura'],
          response:
            'Não tenho dor no peito, nem visão embaçada ou falta de ar.',
        },
      ],
      physicalExams: [
        {
          id: 'exam_cardio',
          label: 'Aferição de PA e ausculta cardiovascular',
          timeCost: 20,
          result:
            'PA confirmada em 154x94 mmHg em repouso; FC 78 bpm; ritmo cardíaco regular em 2 tempos, sem sopros audíveis.',
        },
      ],
      labExams: [
        {
          id: 'lab_perfil_has',
          label: 'Glicemia de jejum, perfil lipídico e creatinina',
          timeCost: 20,
          result:
            'Glicemia jejum: 92 mg/dL; Colesterol total: 198 mg/dL; Creatinina: 0,8 mg/dL; ECG normal.',
        },
      ],
      expectedDiagnosis:
        'Hipertensão Arterial Sistêmica (Estágio 1) sem lesão de órgão-alvo aguda',
      diagnosisOptions: [
        'Hipertensão Arterial Sistêmica (Estágio 1) sem lesão de órgão-alvo aguda',
        'Emergência hipertensiva com edema agudo de pulmão',
        'Hipotensão ortostática sintomática',
        'Síndrome coronariana aguda com supradesnivelamento de ST',
      ],
      managementOptions: [
        {
          id: 'mgmt_mev_has',
          label: 'Orientar mudanças no estilo de vida (redução de sódio, atividade física e sono) + seguimento',
        },
        {
          id: 'mgmt_anti_hipertensivo',
          label: 'Avaliar início de terapia anti-hipertensiva conforme risco cardiovascular',
        },
        {
          id: 'mgmt_sedacao_imediata',
          label: 'Encaminhar para internação em UTI por emergência hipertensiva',
        },
      ],
      checklist: [
        {
          id: 'c1',
          block: 'Básico',
          label: 'Apresentou-se adequadamente à paciente',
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
          label: 'Investigou hábitos de vida (sódio, exercício, sono) e antecedentes familiares',
          points: 5,
          topicId: 'topic_habitos',
        },
        {
          id: 'c4',
          block: 'Exame Físico',
          label: 'Confirmou PA e realizou avaliação cardiovascular',
          points: 4,
          examId: 'exam_cardio',
        },
        {
          id: 'c5',
          block: 'Diagnóstico',
          label: 'Identificou HAS sem emergência hipertensiva aguda',
          points: 5,
          diagMatch:
            'Hipertensão Arterial Sistêmica (Estágio 1) sem lesão de órgão-alvo aguda',
        },
        {
          id: 'c6',
          block: 'Manejo',
          label: 'Priorizou medidas não farmacológicas (MEV) e acompanhamento sem internação indevida',
          points: 6,
          mgmtId: 'mgmt_mev_has',
          forbidMgmtIds: ['mgmt_sedacao_imediata'],
        },
      ],
    },
    {
      id: 'enf-ic-04',
      title: 'Insuficiência Cardíaca Descompensada em Enfermaria',
      specialty: 'Cardiologia',
      scenario: 'enfermaria',
      durationSeconds: 420,
      patient: {
        name: 'Dona Nair (71 anos)',
        profile: 'elderly_female',
        isChild: false,
        accompaniedBy: 'Filha (Camila, 41 anos)',
        companionProfile: 'mother',
        shirtColor: '#a78bfa',
        companionColor: '#fb7185',
        chiefComplaint: `${salutation}, a mamãe está cansando para dormir com dois travesseiros e os pés amanheceram bem inchados.`,
      },
      vitals: {
        pa: '146x88 mmHg',
        fc: '108 bpm',
        fr: '24 irpm',
        temp: '36,7 °C',
        spo2: '93% em ar ambiente',
        hydration:
          'Edema bilateral de membros inferiores (++/4+), turgência jugular discreta, estertores crepitantes bibasais.',
      },
      anamneseTopics: [
        {
          id: 'topic_ortopneia_dpn',
          label: 'Investigar ortopneia, dispneia paroxística noturna e ganho de peso',
          keywords: ['travesseiro', 'deita', 'noite', 'acorda', 'peso', 'inchaco', 'pe'],
          response:
            'Ela não consegue ficar baixa na cama, precisa de travesseiros altos e acordou faltando ar de madrugada.',
        },
        {
          id: 'topic_adesao_ic',
          label: 'Investigar uso regular de medicações e ingestão de líquidos/sal',
          keywords: ['remedio', 'diuretico', 'furosemida', 'sal', 'agua', 'esqueceu', 'tomou'],
          response:
            'Ela acabou ficando uns dias sem o remédio de tirar líquido porque acabou a receita e comeu mais salgado.',
        },
      ],
      physicalExams: [
        {
          id: 'exam_volemia_ic',
          label: 'Ausculta pulmonar e avaliação de edema/jugular',
          timeCost: 25,
          result:
            'Estertores crepitantes até terço médio/bases pulmonares; edema maleolar bilateral simétrico (++/4+); SpO2 93% em ar ambiente.',
        },
      ],
      labExams: [
        {
          id: 'lab_bnp_rx',
          label: 'Radiografia de Tórax e função renal/eletrólitos',
          timeCost: 25,
          result:
            'Aumento de área cardíaca e congestão hilar bilateral; Creatinina: 1,1 mg/dL; Potássio: 4,2 mEq/L.',
        },
      ],
      expectedDiagnosis:
        'Insuficiência Cardíaca congestiva descompensada (perfil quente e úmido)',
      diagnosisOptions: [
        'Insuficiência Cardíaca congestiva descompensada (perfil quente e úmido)',
        'Trombose venosa profunda isolada sem congestão',
        'Pneumonia lobar com derrame empiematoso',
        'Choque cardiogênico frio e seco',
      ],
      managementOptions: [
        {
          id: 'mgmt_diuretico_o2',
          label: 'Iniciar diurético de alça (furosemida) e oxigenoterapia conforme saturação',
        },
        {
          id: 'mgmt_restricao_sal',
          label: 'Orientar controle hídrico/salino e reintrodução segura das medicações de base',
        },
        {
          id: 'mgmt_sobrecarga_hidrica',
          label: 'Prescrever expansão volêmica rápida com 2.000 mL de soro fisiológico',
        },
      ],
      checklist: [
        {
          id: 'c1',
          block: 'Básico',
          label: 'Apresentou-se à paciente e à acompanhante',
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
          label: 'Investigou ortopneia/DPN e adesão medicamentosa',
          points: 5,
          topicId: 'topic_ortopneia_dpn',
        },
        {
          id: 'c4',
          block: 'Exame Físico',
          label: 'Avaliou sinais de congestão pulmonar e edema periférico',
          points: 5,
          examId: 'exam_volemia_ic',
        },
        {
          id: 'c5',
          block: 'Diagnóstico',
          label: 'Reconheceu descompensação congestiva de Insuficiência Cardíaca',
          points: 5,
          diagMatch:
            'Insuficiência Cardíaca congestiva descompensada (perfil quente e úmido)',
        },
        {
          id: 'c6',
          block: 'Manejo',
          label: 'Indicou diurético de alça sem sobrecarga hídrica indevida',
          points: 6,
          mgmtId: 'mgmt_diuretico_o2',
          forbidMgmtIds: ['mgmt_sobrecarga_hidrica'],
        },
      ],
    },
    {
      id: 'ped-asma-05',
      title: 'Crise Asmática Leve/Moderada em Criança',
      specialty: 'Pediatria',
      scenario: 'consultorio',
      durationSeconds: 360,
      patient: {
        name: 'Sofia (7 anos)',
        profile: 'child_girl',
        isChild: true,
        accompaniedBy: 'Mãe (Patrícia, 35 anos)',
        companionProfile: 'mother',
        shirtColor: '#f9a8d4',
        companionColor: '#38bdf8',
        chiefComplaint: `${salutation}, a Sofia começou a chiar no peito e tossir seco depois de brincar na poeira hoje à tarde.`,
      },
      vitals: {
        pa: '98x62 mmHg',
        fc: '112 bpm',
        fr: '24 irpm',
        temp: '36,8 °C',
        spo2: '95% em ar ambiente',
        hydration:
          'Fala frases completas, sem tiragem subcostal intensa, sibilos expiratórios difusos leves.',
      },
      anamneseTopics: [
        {
          id: 'topic_gatilhos_asma',
          label: 'Investigar gatilhos (poeira, mofo, exercício, frio) e crises prévias',
          keywords: ['poeira', 'crise', 'bombinha', 'inalador', 'alergia', 'rinite', 'noite'],
          response:
            'Ela já teve outras crises leves antes, piora com poeira ou mudança de tempo e tem rinite.',
        },
        {
          id: 'topic_gravidade_asma',
          label: 'Avaliar fala, cansaço para correr e uso de medicação de resgate',
          keywords: ['falar', 'frase', 'respirar', 'salbutamol', 'broncodilatador', 'cansaco'],
          response:
            'Consegue conversar normal, mas cansa rápido se corre e ainda não usamos o broncodilatador hoje.',
        },
      ],
      physicalExams: [
        {
          id: 'exam_ausculta_ped',
          label: 'Ausculta respiratória e esforço ventilatório',
          timeCost: 20,
          result:
            'Sibilos expiratórios discretos em ambos os hemitóraces; esforço ventilatório leve; SpO2 95% em ar ambiente.',
        },
      ],
      labExams: [],
      expectedDiagnosis: 'Exacerbação asmática leve a moderada',
      diagnosisOptions: [
        'Exacerbação asmática leve a moderada',
        'Corpo estranho em via aérea com cianose grave',
        'Laringite estridulosa grave sem broncoespasmo',
        'Insuficiência cardíaca congênita',
      ],
      managementOptions: [
        {
          id: 'mgmt_saba_espacador',
          label: 'Administrar broncodilatador beta-2 agonista de curta duração (SABA) com espaçador',
        },
        {
          id: 'mgmt_plano_acao_asma',
          label: 'Orientar plano de ação escrito, controle ambiental e sinais de gravidade',
        },
        {
          id: 'mgmt_antitussigeno_asma',
          label: 'Prescrever apenas xarope antitussígeno e liberar sem reavaliação',
        },
      ],
      checklist: [
        {
          id: 'c1',
          block: 'Básico',
          label: 'Apresentou-se à mãe e à criança',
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
          label: 'Investigou gatilhos ambientais e crises prévias',
          points: 5,
          topicId: 'topic_gatilhos_asma',
        },
        {
          id: 'c4',
          block: 'Exame Físico',
          label: 'Avaliou ausculta pulmonar, esforço respiratório e saturação',
          points: 5,
          examId: 'exam_ausculta_ped',
        },
        {
          id: 'c5',
          block: 'Diagnóstico',
          label: 'Identificou exacerbação asmática leve a moderada',
          points: 5,
          diagMatch: 'Exacerbação asmática leve a moderada',
        },
        {
          id: 'c6',
          block: 'Manejo',
          label: 'Indicou broncodilatador inalatório com espaçador e orientações',
          points: 6,
          mgmtId: 'mgmt_saba_espacador',
          forbidMgmtIds: ['mgmt_antitussigeno_asma'],
        },
      ],
    },
    {
      id: 'cm-itu-06',
      title: 'Infecção do Trato Urinário Baixo (Cistite Aguda)',
      specialty: 'Clínica Médica',
      scenario: 'consultorio',
      durationSeconds: 360,
      patient: {
        name: 'Beatriz (28 anos)',
        profile: 'adult_female',
        isChild: false,
        accompaniedBy: null,
        companionProfile: 'none',
        shirtColor: '#34d399',
        companionColor: '#94a3b8',
        chiefComplaint: `${salutation}, estou com ardência forte para fazer xixi e indo ao banheiro toda hora desde ontem.`,
      },
      vitals: {
        pa: '118x74 mmHg',
        fc: '80 bpm',
        fr: '16 irpm',
        temp: '36,7 °C',
        spo2: '99%',
        hydration:
          'Afebril, sem dor lombar à punho-percussão (Giordano negativo), abdome flácido.',
      },
      anamneseTopics: [
        {
          id: 'topic_sintomas_urinarios',
          label: 'Caracterizar disúria, polaciúria, urgência e hematúria',
          keywords: ['arder', 'ardencia', 'xixi', 'urina', 'banheiro', 'sangue', 'vezes'],
          response:
            'Arde bastante no final de urinar, vou ao banheiro a cada 30 minutos com pouca urina e ontem saiu bem rosada.',
        },
        {
          id: 'topic_febre_lombar_gestacao',
          label: 'Investigar febre, dor lombar e possibilidade de gestação',
          keywords: ['febre', 'costa', 'lombar', 'gravida', 'gravidez', 'menstruacao'],
          response:
            'Não tive febre nem dor nas costas, e minha menstruação está em dia — não há chance de gravidez.',
        },
      ],
      physicalExams: [
        {
          id: 'exam_giordano',
          label: 'Exame abdominal e punho-percussão lombar',
          timeCost: 20,
          result:
            'Abdome indolor, sem massas; punho-percussão lombar (Giordano) negativa bilateralmente; afebril.',
        },
      ],
      labExams: [
        {
          id: 'lab_eas_urina',
          label: 'Sumário de urina (EAS / fita reagente)',
          timeCost: 15,
          result:
            'Leucocitúria acentuada, nitrito positivo e hemácias aumentadas, sem cilindros.',
        },
      ],
      expectedDiagnosis: 'Cistite aguda não complicada (ITU baixa)',
      diagnosisOptions: [
        'Cistite aguda não complicada (ITU baixa)',
        'Pielonefrite aguda com sepse urinária',
        'Cólica nefrética por cálculo ureteral sem infecção',
        'Insuficiência renal aguda anúrica',
      ],
      managementOptions: [
        {
          id: 'mgmt_atb_cistite',
          label: 'Prescrever esquema antimicrobiano curto para cistite aguda e hidratação',
        },
        {
          id: 'mgmt_sinais_pielonefrite',
          label: 'Orientar retorno imediato se surgir febre ou dor lombar',
        },
        {
          id: 'mgmt_analgesico_sem_atb',
          label: 'Tratar apenas com analgésico comum sem abordar a infecção urinária',
        },
      ],
      checklist: [
        {
          id: 'c1',
          block: 'Básico',
          label: 'Apresentou-se adequadamente à paciente',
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
          label: 'Investigou sintomas urinários e descartou sinais de pielonefrite/febre',
          points: 5,
          topicId: 'topic_sintomas_urinarios',
        },
        {
          id: 'c4',
          block: 'Exame Físico',
          label: 'Realizou exame abdominal e punho-percussão lombar',
          points: 4,
          examId: 'exam_giordano',
        },
        {
          id: 'c5',
          block: 'Diagnóstico',
          label: 'Diagnosticou Cistite aguda não complicada',
          points: 5,
          diagMatch: 'Cistite aguda não complicada (ITU baixa)',
        },
        {
          id: 'c6',
          block: 'Manejo',
          label: 'Indicou tratamento adequado para ITU baixa e orientações de retorno',
          points: 6,
          mgmtId: 'mgmt_atb_cistite',
          forbidMgmtIds: ['mgmt_analgesico_sem_atb'],
        },
      ],
    },
  ];
}

export const INITIAL_CASES = buildCasesForDoctorGender('male');