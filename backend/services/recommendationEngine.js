function normalizeConditionList(category) {
  return category.possibleConditions.map((condition) => ({
    name: condition,
    note: 'A possibility only; this check-in cannot determine the cause.',
  }))
}

export function buildRecommendation({ category, symptom, answers, severity }) {
  const red = severity.level === 'Red'
  const yellow = severity.level === 'Yellow'
  const nextStep = red
    ? 'Call your local emergency service or go to the nearest emergency department now.'
    : yellow
      ? 'Arrange an assessment with a healthcare professional within 24 hours, or sooner if symptoms worsen.'
      : 'Home care may be appropriate. Monitor symptoms and seek care if they persist or worsen.'

  return {
    summary: `Based on your answers about ${symptom.toLowerCase()}, several causes are possible. This educational guidance cannot identify the cause or diagnose a disease.`,
    possibleConditions: normalizeConditionList(category),
    severity: severity.level,
    severityReasons: severity.reasons,
    homeCare: red ? [] : category.homeCare,
    warningSigns: category.warningSigns,
    recommendedSpecialist: category.recommendedSpecialist,
    recommendedDepartment: category.recommendedDepartment,
    medicineEducation: category.medicineEducation,
    nextStep,
    educationalOnly: true,
    answersReceived: Object.keys(answers).length,
  }
}