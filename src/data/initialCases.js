function createInitialCases(doctorGender = 'male') {
  const isFemale =
    doctorGender === 'female' ||
    doctorGender === 'Dra.' ||
    doctorGender === 'doutora';
  const salutation = isFemale ? 'Doutora' : 'Doutor';

  return [
    {
      id: 't10-iamcsst-01',
      title: 'IAM com Supra de ST (IAMCSST)',
      specialty: 'Cardiologia',
      scenario: 'enfermaria',
      durationSeconds: 420,
      patient: {
        name: 'Carlos (59 anos)',
        profile: 'adult_male',
        isChild: false,
        accompaniedBy: null,
        companionProfile: 'none',
        shirtColor: '#f87171',
        companionColor: '#94a3b8',
        chiefComplaint: `${salutation}, estou com um aperto fortíssimo no meio do peito há cerca de 2 horas, que irradia para o braço esquerdo e dá suor frio.`,
      },
      vitals: {
        pa: '148x90 mmHg',
        fc: '98 bpm',
        fr: '22 irpm',
        temp: '36,6 °C',
        spo2: '95% em ar ambiente',
        hydration:
          'Sudorese fria, fácies de dor, consciente e orientado (Glasgow 15), sem estertores pulmonares importantes nem edema de MMII.',
      },
      anamneseTopics: [
        {
          id: 'topic_dor_toracica',
          label: 'Caracterizar dor torácica (início, duração, irradiação, intensidade, esforço/repouso)',
          keywords: ['dor', 'peito', 'aperto', 'braco', 'irradia', 'tempo', 'comecou', 'intensidade'],
          response:
            'Começou há duas horas em repouso, é um aperto forte nota 9 de 10, não melhora com repouso e puxa para o braço esquerdo.',
        },
        {
          id: 'topic_fatores_risco_sca',
          label: 'Investigar HAS, DM, DLP, tabagismo, história familiar, medicações e alergias',
          keywords: ['pressao', 'diabetes', 'colesterol', 'fuma', 'familia', 'remedio', 'alergia', 'antecedente'],
          response:
            'Tenho pressão alta e colesterol alto, fumo há 25 anos, meu pai infartou e não tenho alergia a medicamentos.',
        },
      ],
      physicalExams: [
        {
          id: 'exam_cardiopulm_sca',
          label: 'Sinais vitais, Glasgow, ausculta cardíaca/pulmonar e sinais de choque/IC',
          timeCost: 20,
          result:
            'PA 148x90 mmHg, FC 98 bpm, FR 22 irpm, Temp 36,6°C, SatO2 95%. Glasgow 15. Bulhas rítmicas sem sopros, murmúrio vesicular presente sem estertores, sem edema periférico ou sinais de choque.',
        },
      ],
      labExams: [
        {
          id: 'lab_ecg_10min',
          label: 'ECG de 12 derivações (em até 10 minutos)',
          timeCost: 15,
          result:
            'ECG realizado em 6 minutos evidenciando supradesnivelamento do segmento ST em parede anterior (V1-V4).',
        },
        {
          id: 'lab_troponina_labs_sca',
          label: 'Troponina, hemograma, eletrólitos, função renal, coagulograma e RX de tórax',
          timeCost: 25,
          result:
            'Troponina em elevação; hemograma, creatinina, potássio, sódio e coagulograma em coleta (não aguardar resultado para reperfusão); RX de tórax sem sinais de congestão grave.',
        },
      ],
      expectedDiagnosis: 'Infarto Agudo do Miocárdio com Supra de ST (IAMCSST)',
      diagnosisOptions: [
        'Infarto Agudo do Miocárdio com Supra de ST (IAMCSST)',
        'Angina estável crônica',
        'Doença do refluxo gastroesofágico',
        'Pericardite aguda viral',
      ],
      managementOptions: [
        {
          id: 'mgmt_reperfusao_tapt_sca',
          label: 'Monitorar, acesso venoso, O2 se SatO2 < 90%, AAS + inibidor P2Y12 + anticoagulação + estatina alta potência + reperfusão (ICP < 90/120 min ou fibrinólise em 30 min) + UTI coronária',
        },
        {
          id: 'mgmt_aguardar_troponina_alta',
          label: 'Aguardar resultado seriado de troponina por 6 horas antes de definir reperfusão e dar alta se dor ceder',
        },
      ],
      checklist: [
        { id: 'c1', block: 'Básico', label: 'Apresentou-se e higienizou as mãos', points: 2, autoKey: 'presented' },
        { id: 'c2', block: 'Anamnese', label: 'Caracterizou dor torácica e fatores de risco/antecedentes/alergias', points: 6, topicId: 'topic_dor_toracica' },
        { id: 'c3', block: 'Exame Físico', label: 'Avaliou sinais vitais, Glasgow, ausculta e sinais de choque/IC', points: 4, examId: 'exam_cardiopulm_sca' },
        { id: 'c4', block: 'Exames', label: 'Solicitou ECG em até 10 min com supra de ST, troponina, labs e RX tórax', points: 6, labId: 'lab_ecg_10min' },
        { id: 'c5', block: 'Diagnóstico', label: 'Diagnosticou IAMCSST', points: 2, diagMatch: 'Infarto Agudo do Miocárdio com Supra de ST (IAMCSST)' },
        { id: 'c6', block: 'Manejo', label: 'Indicou terapia antitrombótica, estatina de alta potência, estratégia de reperfusão e UTI coronária', points: 10, mgmtId: 'mgmt_reperfusao_tapt_sca', forbidMgmtIds: ['mgmt_aguardar_troponina_alta'] },
      ],
    },
    {
      id: 't10-scassst-02',
      title: 'SCA sem Supra de ST (SCASSST)',
      specialty: 'Cardiologia',
      scenario: 'enfermaria',
      durationSeconds: 420,
      patient: {
        name: 'Ricardo (63 anos)',
        profile: 'adult_male',
        isChild: false,
        accompaniedBy: null,
        companionProfile: 'none',
        shirtColor: '#fb923c',
        companionColor: '#94a3b8',
        chiefComplaint: `${salutation}, estou sentindo dor no peito que vai e volta aos esforços leves há dois dias e hoje veio mais forte.`,
      },
      vitals: {
        pa: '138x84 mmHg',
        fc: '88 bpm',
        fr: '18 irpm',
        temp: '36,5 °C',
        spo2: '97% em ar ambiente',
        hydration:
          'Lúcido e orientado (Glasgow 15), corado, hidratado, sem edema de MMII ou sinais de insuficiência cardíaca.',
      },
      anamneseTopics: [
        {
          id: 'topic_dor_scassst',
          label: 'Caracterizar dor torácica, relação com esforço/repouso e episódios prévios',
          keywords: ['dor', 'peito', 'esforco', 'repouso', 'dias', 'volta', 'episodio'],
          response:
            'Apareceu há dois dias quando subi uma rampa e hoje apertou mesmo andando devagar em casa.',
        },
        {
          id: 'topic_risco_scassst',
          label: 'Investigar fatores de risco, comorbidades, medicações, alergias e história familiar',
          keywords: ['diabetes', 'pressao', 'remedio', 'alergia', 'familia', 'comorbidade', 'antecedente'],
          response:
            'Tenho diabetes tipo 2 e pressão alta, uso metformina e losartana, sem alergias conhecidas.',
        },
      ],
      physicalExams: [
        {
          id: 'exam_scassst',
          label: 'Sinais vitais, Glasgow, ausculta cardíaca/pulmonar, edema e sinais de IC/instabilidade',
          timeCost: 20,
          result:
            'PA 138x84 mmHg, FC 88 bpm, FR 18 irpm, Temp 36,5°C, SatO2 97%. Glasgow 15, sem sopros, sem estertores, sem edema ou sinais de instabilidade.',
        },
      ],
      labExams: [
        {
          id: 'lab_ecg_trop_scassst',
          label: 'ECG em até 10 min (sem supra), troponina, labs gerais e RX de tórax',
          timeCost: 25,
          result:
            'ECG em 7 min com infradesnivelamento discreto de ST sem supra persistente; troponina elevada; eletrólitos, função renal, hemograma e RX de tórax sem alterações agudas graves.',
        },
      ],
      expectedDiagnosis: 'Síndrome Coronariana Aguda sem Supra de ST (SCASSST)',
      diagnosisOptions: [
        'Síndrome Coronariana Aguda sem Supra de ST (SCASSST)',
        'IAM com Supra de ST (IAMCSST)',
        'Costocondrite musculoesquelética',
        'Ansiedade / crise de pânico',
      ],
      managementOptions: [
        {
          id: 'mgmt_scassst_completo',
          label: 'Monitorar, acesso venoso, O2 se SatO2 < 90%, AAS + inibidor P2Y12 + anticoagulação + estatina alta potência + estratificação de risco (TIMI/GRACE/HEART) + estratégia invasiva (cateterismo)',
        },
        {
          id: 'mgmt_trombolise_scassst',
          label: 'Indicar trombólise/fibrinólise imediata e dispensar estratificação de risco',
        },
      ],
      checklist: [
        { id: 'c1', block: 'Básico', label: 'Apresentou-se e higienizou as mãos', points: 2, autoKey: 'presented' },
        { id: 'c2', block: 'Anamnese', label: 'Caracterizou dor, fatores de risco, comorbidades, medicações, alergias e história familiar', points: 6, topicId: 'topic_dor_scassst' },
        { id: 'c3', block: 'Exame Físico', label: 'Avaliou sinais vitais, Glasgow, ausculta, edema e sinais de IC/instabilidade', points: 4, examId: 'exam_scassst' },
        { id: 'c4', block: 'Exames', label: 'Solicitou ECG em até 10 min sem supra, troponina, exames laboratoriais e RX tórax', points: 6, labId: 'lab_ecg_trop_scassst' },
        { id: 'c5', block: 'Diagnóstico', label: 'Diagnosticou SCASSST', points: 2, diagMatch: 'Síndrome Coronariana Aguda sem Supra de ST (SCASSST)' },
        { id: 'c6', block: 'Manejo', label: 'Indicou antiagregação/anticoagulação, estatina alta potência, nitrato se indicado, estratificação de risco e cateterismo', points: 10, mgmtId: 'mgmt_scassst_completo', forbidMgmtIds: ['mgmt_trombolise_scassst'] },
      ],
    },
    {
      id: 't10-has-03',
      title: 'Hipertensão Arterial Sistêmica (Estágio e Conduta)',
      specialty: 'Clínica Médica',
      scenario: 'consultorio',
      durationSeconds: 360,
      patient: {
        name: 'Marcos (52 anos)',
        profile: 'adult_male',
        isChild: false,
        accompaniedBy: null,
        companionProfile: 'none',
        shirtColor: '#38bdf8',
        companionColor: '#94a3b8',
        chiefComplaint: `${salutation}, vim porque nos últimos dias minha pressão tem dado alta nas medições, mas só sinto uma dorzinha leve na nuca às vezes.`,
      },
      vitals: {
        pa: '164x102 mmHg',
        fc: '82 bpm',
        fr: '16 irpm',
        temp: '36,6 °C',
        spo2: '98%',
        hydration:
          'IMC 29,4 kg/m² (sobrepeso), circunferência abdominal aumentada, sem edema de MMII, turgência jugular ausente, pulsos periféricos presentes.',
      },
      anamneseTopics: [
        {
          id: 'topic_sintomas_tempo_has',
          label: 'Caracterizar sintomas, tempo de diagnóstico, adesão, medicações, alergias e substâncias que elevam PA',
          keywords: ['cabeca', 'visao', 'tempo', 'remedio', 'sal', 'antiinflamatorio', 'alergia', 'fumo'],
          response:
            'Nunca tinha feito tratamento regular, não tomei remédio contínuo, uso anti-inflamatório às vezes para dor nas costas e como bastante sal.',
        },
        {
          id: 'topic_comorb_loa_has',
          label: 'Investigar comorbidades (DM, DLP, DRC), histórico familiar, risco CV e lesão de órgão-alvo',
          keywords: ['diabetes', 'colesterol', 'rim', 'familia', 'coracao', 'vista', 'urina'],
          response:
            'Tenho colesterol um pouco alto, meu pai teve AVC e não tive visão turva nem falta de ar.',
        },
      ],
      physicalExams: [
        {
          id: 'exam_pa_completo_has',
          label: 'Aferição correta da PA (ambos os braços), sinais vitais, peso/altura/IMC, circunferência abdominal, auscultas, edema, pulsos e pés',
          timeCost: 20,
          result:
            'PA confirmada em ambos os braços (maior à direita: 164x102 mmHg); FC 82 bpm, FR 16 irpm, Temp 36,6°C, SatO2 98%. IMC 29,4 kg/m², sem turgência jugular, sem edema, pulsos simétricos e pés sem lesões.',
        },
      ],
      labExams: [
        {
          id: 'lab_rotina_has',
          label: 'Hemograma, glicemia/HbA1c, creatinina/TFG/albumina, Na/K, perfil lipídico, EAS + RAC, ECG e ecocardiograma',
          timeCost: 20,
          result:
            'Glicemia jejum 98 mg/dL, HbA1c 5,5%, creatinina 0,9 mg/dL, TFGe > 60 mL/min, K+ 4,3 mEq/L, Na+ 140 mEq/L, LDL 148 mg/dL, EAS + RAC normais, ECG sinusal sem sobrecarga importante.',
        },
      ],
      expectedDiagnosis: 'Hipertensão Arterial Sistêmica — Estágio 2',
      diagnosisOptions: [
        'Hipertensão Arterial Sistêmica — Estágio 2',
        'Normotensão / Pré-hipertensão',
        'Hipertensão Arterial Sistêmica — Estágio 1',
        'Emergência hipertensiva com lesão aguda grave',
      ],
      managementOptions: [
        {
          id: 'mgmt_has_estagio2',
          label: 'Dieta hipossódica (< 5 g/dia) + atividade física regular + anti-hipertensivo (ex.: Losartana 50 mg/dia ou IECA/BRA + Anlodipino 5 mg/dia ou HCTZ 25 mg/dia) + definir meta e retorno',
        },
        {
          id: 'mgmt_anti_hipertensivo_ev_emergencia',
          label: 'Internar em UTI para anti-hipertensivo endovenoso imediato sem lesão de órgão-alvo',
        },
      ],
      checklist: [
        { id: 'c1', block: 'Básico', label: 'Apresentou-se e higienizou as mãos', points: 3, autoKey: 'presented' },
        { id: 'c2', block: 'Anamnese', label: 'Investigou sintomas, tempo, adesão, medicações/substâncias, comorbidades, história familiar e LOA', points: 6, topicId: 'topic_sintomas_tempo_has' },
        { id: 'c3', block: 'Exame Físico', label: 'Aferiu PA adequadamente nos dois braços, SV, IMC, circunferência abdominal, auscultas, edema, pulsos e pés', points: 6, examId: 'exam_pa_completo_has' },
        { id: 'c4', block: 'Exames', label: 'Solicitou hemograma, glicemia/HbA1c, função renal, eletrólitos, lipídios, EAS+RAC, ECG e investigação de LOA', points: 6, labId: 'lab_rotina_has' },
        { id: 'c5', block: 'Diagnóstico', label: 'Diagnosticou HAS e classificou o estágio (Estágio 2)', points: 1, diagMatch: 'Hipertensão Arterial Sistêmica — Estágio 2' },
        { id: 'c6', block: 'Manejo', label: 'Indicou MEV (sal < 5 g/dia, exercício), anti-hipertensivo oral adequado e meta/retorno', points: 8, mgmtId: 'mgmt_has_estagio2', forbidMgmtIds: ['mgmt_anti_hipertensivo_ev_emergencia'] },
      ],
    },
    {
      id: 't10-ic-descomp-04',
      title: 'Insuficiência Cardíaca Descompensada (Perfil B)',
      specialty: 'Cardiologia',
      scenario: 'enfermaria',
      durationSeconds: 420,
      patient: {
        name: 'Seu José (68 anos)',
        profile: 'elderly_male',
        isChild: false,
        accompaniedBy: null,
        companionProfile: 'none',
        shirtColor: '#60a5fa',
        companionColor: '#94a3b8',
        chiefComplaint: `${salutation}, estou com falta de ar há 3 dias, canso até para coisas mínimas e só consigo dormir usando 3 travesseiros.`,
      },
      vitals: {
        pa: '142x86 mmHg',
        fc: '106 bpm',
        fr: '24 irpm',
        temp: '36,7 °C',
        spo2: '91% em ar ambiente',
        hydration:
          'Extremidades quentes e bem perfundidas, edema bilateral de MMII, ganho de 3,5 kg, tosse noturna e dispneia paroxística noturna.',
      },
      anamneseTopics: [
        {
          id: 'topic_congestao_ic',
          label: 'Investigar dispneia, ortopneia, DPN, edema, ganho de peso, tosse noturna e NYHA',
          keywords: ['falta de ar', 'travesseiro', 'noite', 'inchaco', 'peso', 'tosse', 'esforco', 'nyha'],
          response:
            'Acordo no meio da noite com falta de ar, uso três travesseiros, ganhei uns 3 a 4 quilos e as pernas incharam.',
        },
        {
          id: 'topic_gatilho_ic',
          label: 'Investigar doenças prévias (IAM, HAS, DM, valvulopatias, DRC), medicações/adesão, dieta e gatilho',
          keywords: ['infarto', 'pressao', 'remedio', 'sal', 'alergia', 'gatilho', 'descompensacao'],
          response:
            'Tenho pressão alta e já tive infarto antes; essa semana parei o remédio por conta própria e comi churrasco bem salgado.',
        },
      ],
      physicalExams: [
        {
          id: 'exam_hemodinamico_ic',
          label: 'Sinais vitais, inspeção geral, ausculta pulmonar/cardíaca, edema, perfusão, hepatomegalia e sinais de hipoperfusão/congestão',
          timeCost: 20,
          result:
            'PA 142x86 mmHg, FC 106 bpm, FR 24 irpm, Temp 36,7°C, SatO2 91%. Extremidades quentes, TEC < 3s, estertores crepitantes em bases pulmonares, edema de MMII e leve hepatomegalia.',
        },
      ],
      labExams: [
        {
          id: 'lab_ic_descomp',
          label: 'ECG, ecocardiograma, RX de tórax, BNP/NT-proBNP, hemograma, função renal, eletrólitos, glicemia, gasometria e troponina',
          timeCost: 25,
          result:
            'RX de tórax com cardiomegalia e congestão pulmonar; ECG com ritmo sinusal; ecocardiograma com FEVE de 32%; BNP elevado; função renal e eletrólitos sem alterações proibitivas.',
        },
      ],
      expectedDiagnosis: 'Insuficiência Cardíaca Descompensada — Perfil B (Quente e Úmido)',
      diagnosisOptions: [
        'Insuficiência Cardíaca Descompensada — Perfil B (Quente e Úmido)',
        'Insuficiência Cardíaca Compensada — Perfil A',
        'Insuficiência Cardíaca Descompensada — Perfil C (Frio e Úmido)',
        'Pneumonia lobar isolada sem insuficiência cardíaca',
      ],
      managementOptions: [
        {
          id: 'mgmt_perfil_b',
          label: 'Monitorização + acesso venoso + O2 se SatO2 < 90% + Furosemida EV + considerar nitrato/vasodilatador se PA adequada + investigar/tratar gatilho',
        },
        {
          id: 'mgmt_dobutamina_perfil_b',
          label: 'Iniciar dobutamina e soro rápido em paciente normotenso, quente e bem perfundido',
        },
      ],
      checklist: [
        { id: 'c1', block: 'Básico', label: 'Apresentou-se e higienizou as mãos', points: 2, autoKey: 'presented' },
        { id: 'c2', block: 'Anamnese', label: 'Investigou dispneia/ortopneia/DPN, sintomas associados, antecedentes, adesão, NYHA e gatilho', points: 8, topicId: 'topic_congestao_ic' },
        { id: 'c3', block: 'Exame Físico', label: 'Avaliou SV, inspeção, ausculta pulmonar/cardíaca, edema, perfusão, hepatomegalia e congestão/hipoperfusão', points: 6, examId: 'exam_hemodinamico_ic' },
        { id: 'c4', block: 'Exames', label: 'Solicitou ECG, ecocardiograma, RX de tórax, BNP/NT-proBNP e exames laboratoriais pertinentes', points: 6, labId: 'lab_ic_descomp' },
        { id: 'c5', block: 'Diagnóstico', label: 'Diagnosticou IC descompensada e classificou perfil hemodinâmico (Perfil B)', points: 2, diagMatch: 'Insuficiência Cardíaca Descompensada — Perfil B (Quente e Úmido)' },
        { id: 'c6', block: 'Manejo', label: 'Indicou monitorização/acesso, O2 se SatO2 < 90%, furosemida EV, vasodilatador se indicado e manejo do gatilho', points: 6, mgmtId: 'mgmt_perfil_b', forbidMgmtIds: ['mgmt_dobutamina_perfil_b'] },
      ],
    },
    {
      id: 't10-cad-05',
      title: 'Cetoacidose Diabética (CAD)',
      specialty: 'Clínica Médica',
      scenario: 'enfermaria',
      durationSeconds: 420,
      patient: {
        name: 'Rafael (19 anos)',
        profile: 'adult_male',
        isChild: false,
        accompaniedBy: null,
        companionProfile: 'none',
        shirtColor: '#f59e0b',
        companionColor: '#94a3b8',
        chiefComplaint: `${salutation}, estou há 2 dias com muita sede, fazendo muito xixi, com náuseas, vômitos e dor na barriga inteira.`,
      },
      vitals: {
        pa: '102x64 mmHg',
        fc: '118 bpm',
        fr: '28 irpm',
        temp: '37,2 °C',
        spo2: '98%',
        hydration:
          'Mucosas secas, turgor cutâneo diminuído, taquicárdico, respiração profunda e rápida (Kussmaul) e hálito cetônico.',
      },
      anamneseTopics: [
        {
          id: 'topic_sintomas_cad',
          label: 'Investigar poliúria/polidipsia/polifagia, náuseas/vômitos/dor abdominal, consciência e histórico de DM',
          keywords: ['sede', 'urina', 'vomito', 'barriga', 'dor', 'diabetes', 'consciencia', 'sonolencia'],
          response:
            'Tenho diabetes tipo 1, fiquei com muita sede e xixi, comecei a vomitar e sentir dor abdominal difusa há dois dias.',
        },
        {
          id: 'topic_insulina_gatilho_cad',
          label: 'Investigar uso/dose/última aplicação/bomba de insulina, medicamentos (iSGLT2) e fator desencadeante',
          keywords: ['insulina', 'dose', 'aplicou', 'bomba', 'infeccao', 'febre', 'remedio', 'gatilho'],
          response:
            'Acabei interrompendo a aplicação da insulina há alguns dias e não sei se estou com alguma infecção.',
        },
      ],
      physicalExams: [
        {
          id: 'exam_cad_fisico',
          label: 'Sinais vitais, hidratação, respiração de Kussmaul, hálito cetônico, Glasgow, abdome, neurológico e focos infecciosos',
          timeCost: 20,
          result:
            'PA 102x64 mmHg, FC 118 bpm, FR 28 irpm, Temp 37,2°C, SatO2 98%. Mucosas secas, enchimento capilar lentificado, respiração de Kussmaul, hálito cetônico, Glasgow 14, abdome difusamente doloroso sem defesa franca.',
        },
      ],
      labExams: [
        {
          id: 'lab_cad_painel',
          label: 'Glicemia, gasometria arterial/venosa, cetonemia/cetonúria, eletrólitos (K+/Na+), ânion gap, função renal e ECG',
          timeCost: 20,
          result:
            'Glicemia 420 mg/dL; pH 7,12; HCO3- 10 mEq/L; ânion gap aumentado; cetonemia positiva; K+ 4,1 mEq/L; ECG sem alterações isquêmicas agudas.',
        },
      ],
      expectedDiagnosis: 'Cetoacidose Diabética (CAD)',
      diagnosisOptions: [
        'Cetoacidose Diabética (CAD)',
        'Estado Hiperglicêmico Hiperosmolar (EHH)',
        'Hipoglicemia grave por excesso de insulina',
        'Pancreatite aguda sem hiperglicemia ou acidose',
      ],
      managementOptions: [
        {
          id: 'mgmt_cad_protocolo',
          label: 'Monitorização + 2 acessos venosos + SF 0,9% 1000-1500 mL na 1ª hora + avaliar K+ antes da insulina + Insulina Regular EV 0,1 UI/kg/h + monitorização horária + SG 5% quando glicemia <= 200 mg/dL + insulina basal 2h antes de suspender EV + tratar gatilho',
        },
        {
          id: 'mgmt_insulina_k_baixo_sem_checar',
          label: 'Iniciar insulina EV em bolus imediato antes de avaliar o potássio sérico e sem reposição volêmica',
        },
      ],
      checklist: [
        { id: 'c1', block: 'Básico', label: 'Apresentou-se e higienizou as mãos', points: 2, autoKey: 'presented' },
        { id: 'c2', block: 'Anamnese', label: 'Investigou sintomas clássicos, GI, consciência, história de DM, uso de insulina/medicações e gatilho', points: 6, topicId: 'topic_sintomas_cad' },
        { id: 'c3', block: 'Exame Físico', label: 'Avaliou SV, hidratação, Kussmaul, hálito cetônico, Glasgow, abdome e pesquisa de infecção', points: 4, examId: 'exam_cad_fisico' },
        { id: 'c4', block: 'Exames', label: 'Solicitou glicemia, gasometria, cetonemia/cetonúria, eletrólitos/K+, bicarbonato/ânion gap e ECG', points: 6, labId: 'lab_cad_painel' },
        { id: 'c5', block: 'Diagnóstico', label: 'Diagnosticou Cetoacidose Diabética (CAD)', points: 2, diagMatch: 'Cetoacidose Diabética (CAD)' },
        { id: 'c6', block: 'Manejo', label: 'Conduziu hidratação com SF 0,9%, avaliação/reposição de K+, insulina EV, SG 5% <= 200 mg/dL, transição basal e gatilho', points: 10, mgmtId: 'mgmt_cad_protocolo', forbidMgmtIds: ['mgmt_insulina_k_baixo_sem_checar'] },
      ],
    },
    {
      id: 't10-choque-hem-06',
      title: 'Choque Hemorrágico (Classe III)',
      specialty: 'Clínica Médica',
      scenario: 'enfermaria',
      durationSeconds: 360,
      patient: {
        name: 'Fernando (45 anos)',
        profile: 'adult_male',
        isChild: false,
        accompaniedBy: null,
        companionProfile: 'none',
        shirtColor: '#ef4444',
        companionColor: '#94a3b8',
        chiefComplaint: `${salutation}, sofri uma batida de carro agora há pouco, estou sangrando e me sentindo muito fraco e tonto.`,
      },
      vitals: {
        pa: '80x50 mmHg',
        fc: '135 bpm',
        fr: '28 irpm',
        temp: '35,8 °C',
        spo2: '93% em ar ambiente',
        hydration:
          'Pele fria e pálida, sudorese intensa, tempo de enchimento capilar prolongado, sangramento ativo em avaliação, ansioso/sonolento.',
      },
      anamneseTopics: [
        {
          id: 'topic_sangramento_trauma',
          label: 'Investigar local e tempo do sangramento, volume estimado, anticoagulantes/AINEs e comorbidades',
          keywords: ['sangue', 'sangramento', 'tempo', 'remedio', 'anticoagulante', 'doenca', 'pressao', 'acidente'],
          response:
            'Foi há menos de uma hora no acidente, perdi bastante sangue e não tomo anticoagulante nem tenho doença grave conhecida.',
        },
        {
          id: 'topic_sintomas_choque',
          label: 'Investigar sintomas associados, sinais de perda digestiva ou gineco-obstétrica e classificar choque',
          keywords: ['tontura', 'fraqueza', 'desmaio', 'vomito', 'fezes', 'gravida', 'dor'],
          response:
            'Estou com suor frio, tontura forte e coração disparado, sem vômito com sangue.',
        },
      ],
      physicalExams: [
        {
          id: 'exam_abcde_choque',
          label: 'ABCDE do trauma, sinais vitais, perfusão periférica/TEC, diurese e estado mental',
          timeCost: 20,
          result:
            'ABCDE iniciado: via aérea pérvia, taquipneico (FR 28 irpm), SatO2 93%, FC 135 bpm, PA 80x50 mmHg, pele fria/pálida/sudoreica, TEC prolongado, agitação/sonolência leve compatível com Classe III.',
        },
      ],
      labExams: [
        {
          id: 'lab_choque_hem',
          label: 'Hemograma, eletrólitos, cálcio ionizado, lactato + gasometria, coagulograma/fibrinogênio, tipagem + prova cruzada e FAST',
          timeCost: 20,
          result:
            'Hemoglobina reduzida, lactato elevado, acidose metabólica leve; tipagem sanguínea e prova cruzada solicitadas; FAST realizado à beira-leito sem levar paciente instável para TC.',
        },
      ],
      expectedDiagnosis: 'Choque Hemorrágico Classe III',
      diagnosisOptions: [
        'Choque Hemorrágico Classe III',
        'Choque séptico sem sangramento',
        'Choque cardiogênico por tamponamento sem perda volêmica',
        'Síncope vasovagal benigna',
      ],
      managementOptions: [
        {
          id: 'mgmt_choque_hem_completo',
          label: 'ABCDE + O2 10-15 L/min máscara NRB + 2 acessos 14-16G + cristaloide aquecido 1-2 L + transfusão sanguínea (Classe III) / maciça 1:1:1 (Classe IV) + ácido tranexâmico 1 g EV + 1 g/8h + corrigir coagulopatia + controle definitivo do sangramento (metas: PAS > 90, PAM > 65, diurese > 0,5 mL/kg/h, lactato em queda)',
        },
        {
          id: 'mgmt_tc_antes_estabilizar',
          label: 'Enviar paciente instável para TC fora do setor antes de acesso venoso, oxigênio e reposição volêmica',
        },
      ],
      checklist: [
        { id: 'c1', block: 'Básico', label: 'Apresentou-se e higienizou as mãos', points: 2, autoKey: 'presented' },
        { id: 'c2', block: 'Anamnese', label: 'Investigou local/tempo/volume do sangramento, anticoagulantes/AINEs, comorbidades e sintomas associados', points: 5, topicId: 'topic_sangramento_trauma' },
        { id: 'c3', block: 'Exame Físico', label: 'Realizou ABCDE, SV, perfusão/TEC, diurese e estado mental', points: 5, examId: 'exam_abcde_choque' },
        { id: 'c4', block: 'Exames', label: 'Solicitou hemograma, lactato/gasometria, coagulograma/fibrinogênio, tipagem/prova cruzada e FAST (sem TC em instável)', points: 4, labId: 'lab_choque_hem' },
        { id: 'c5', block: 'Diagnóstico', label: 'Diagnosticou choque hemorrágico e reconheceu Classe III', points: 2, diagMatch: 'Choque Hemorrágico Classe III' },
        { id: 'c6', block: 'Manejo', label: 'Aplicou O2 NRB, 2 acessos 14-16G, cristaloide aquecido, transfusão/TXA, controle do sangramento e metas hemodinâmicas', points: 12, mgmtId: 'mgmt_choque_hem_completo', forbidMgmtIds: ['mgmt_tc_antes_estabilizar'] },
      ],
    },
  ];
}

export function buildCasesForDoctorGender(doctorGender = 'male') {
  return createInitialCases(doctorGender);
}

export const INITIAL_CASES = createInitialCases('male');