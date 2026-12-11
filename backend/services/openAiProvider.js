export function createOpenAIProvider({ apiKey = process.env.OPENAI_API_KEY, model = process.env.OPENAI_MODEL || 'gpt-4.1-mini' } = {}) {
  if (!apiKey) return null

  return {
    async generateEducationalCopy({ symptom, ruleBasedSummary }) {
      const response = await fetch('https://api.openai.com/v1/responses', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          input: [
            {
              role: 'system',
              content: 'Rewrite the supplied health information in plain language. Do not diagnose, add medical claims, recommend a medicine or dosage, or change the provided severity. Return one short educational paragraph.',
            },
            {
              role: 'user',
              content: JSON.stringify({ symptom, ruleBasedSummary }),
            },
          ],
        }),
        signal: AbortSignal.timeout(10000),
      })
      if (!response.ok) throw new Error('The configured OpenAI provider request failed.')
      const payload = await response.json()
      return payload.output_text || null
    },
  }
}