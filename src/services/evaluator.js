export function evaluateStation(caseData, sessionState) {
  const checklist = caseData?.checklist || [];
  const actions = sessionState?.actions || {};
  const askedTopics = sessionState?.askedTopics || [];
  const doneExams = sessionState?.doneExams || [];
  const doneLabs = sessionState?.doneLabs || [];
  const selectedDiagnosis = sessionState?.selectedDiagnosis || '';
  const selectedManagement = sessionState?.selectedManagement || [];

  let score = 0;
  let maxPoints = 0;

  const items = checklist.map((item) => {
    const pts = Number(item.points) || 0;
    maxPoints += pts;

    let earned = false;

    if (item.autoKey) {
      earned = Boolean(actions[item.autoKey]);
    } else if (item.topicId) {
      earned = askedTopics.includes(item.topicId);
    } else if (item.examId) {
      earned = doneExams.includes(item.examId);
    } else if (item.labId) {
      earned = doneLabs.includes(item.labId);
    } else if (item.diagMatch) {
      earned = selectedDiagnosis === item.diagMatch;
    } else if (item.mgmtId) {
      const hasRequiredMgmt = selectedManagement.includes(item.mgmtId);
      const hasForbiddenMgmt = Array.isArray(item.forbidMgmtIds)
        ? item.forbidMgmtIds.some((forbiddenId) =>
            selectedManagement.includes(forbiddenId)
          )
        : false;
      earned = hasRequiredMgmt && !hasForbiddenMgmt;
    }

    if (earned) {
      score += pts;
    }

    return {
      id: item.id,
      block: item.block || 'Avaliação',
      label: item.label,
      points: pts,
      earned,
    };
  });

  return {
    score,
    maxPoints,
    items,
  };
}