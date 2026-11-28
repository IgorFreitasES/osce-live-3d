/**
 * Motor de correção automática no padrão OSCE UniRV/FAMEF (0 a 30 pontos)
 */
export function evaluateStation(caseData, sessionState) {
  let totalScore = 0;
  const maxScore = 30;
  const results = [];

  for (const item of caseData.checklist) {
    let passed = false;

    // 1. Ações básicas (apresentação, lavar mãos, postura)
    if (item.autoKey) {
      passed = Boolean(sessionState.actions[item.autoKey]);
    }

    // 2. Tópico de anamnese abordado
    if (item.topicId) {
      passed = sessionState.askedTopics.includes(item.topicId);
    }

    // 3. Exame físico solicitado
    if (item.examId) {
      passed = sessionState.doneExams.includes(item.examId);
    }

    // 4. Exame complementar solicitado
    if (item.labId) {
      passed = sessionState.doneLabs.includes(item.labId);
    }

    // 5. Critério negativo: NÃO pedir exame desnecessário
    if (item.avoidLabId) {
      passed = !sessionState.doneLabs.includes(item.avoidLabId);
    }

    // 6. Diagnóstico fechado
    if (item.diagMatch) {
      const chosen = (sessionState.selectedDiagnosis || '').toLowerCase();
      passed = chosen.includes(item.diagMatch.toLowerCase());
    }

    // 7. Manejo / Conduta (com verificação de condutas proibidas)
    if (item.mgmtId) {
      const hasRequired = sessionState.selectedManagement.includes(item.mgmtId);
      const hasForbidden = (item.forbidMgmtIds || []).some((badId) =>
        sessionState.selectedManagement.includes(badId)
      );
      passed = hasRequired && !hasForbidden;
    }

    const earned = passed ? item.points : 0;
    totalScore += earned;

    results.push({
      ...item,
      passed,
      earned,
    });
  }

  return {
    totalScore: Number(totalScore.toFixed(1)),
    maxScore,
    percentage: Math.round((totalScore / maxScore) * 100),
    results,
  };
}
