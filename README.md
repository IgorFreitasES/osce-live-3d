# OSCE Live! 3D — Simulador Clínico

Projeto modular em **React (Vite) + Tailwind CSS + Three.js**, estruturado no padrão de avaliação OSCE (30 pontos por blocos: Básico, Anamnese, Exame Físico, Diagnóstico e Manejo).

## Estrutura de Pastas

```text
osce-live-3d/
├── index.html                        # HTML raiz e fontes (Space Grotesk, Inter, Fira Code)
├── package.json                      # Dependências (React, Three.js, Lucide, Tailwind)
├── vite.config.js                    # Configuração Vite + Tailwind
└── src/
    ├── index.css                     # Estilos globais e variáveis de tipografia
    ├── main.jsx                      # Ponto de entrada React
    ├── App.jsx                       # Orquestração da estação e cronômetro
    ├── data/
    │   └── initialCases.js           # Casos clínicos (Pediatria: GECA Plano A e PAC)
    ├── services/
    │   ├── speechService.js          # Síntese de voz PT-BR (Web Speech API)
    │   └── evaluator.js              # Motor de nota (0 a 30 pts) com critérios negativos
    ├── scene/
    │   ├── buildCharacters.js        # Personagens 3D articulados (Médico, Paciente, Mãe)
    │   └── buildRooms.js             # Cenário 1 (Consultório) e Cenário 2 (Enfermaria)
    └── components/
        ├── HeaderBar.jsx             # Barra superior, seletor de caso, relógio e áudio
        ├── SceneViewport.jsx         # Canvas Three.js encapsulado em React
        ├── ClinicalPanel.jsx         # Abas de Anamnese, Exame Físico e Fechamento
        ├── EvaluationModal.jsx       # Ficha oficial de correção por blocos
        └── CaseCreatorModal.jsx      # Painel do Professor para criar novas estações
```

## Como rodar no VS Code

```bash
npm install
npm run dev
```
