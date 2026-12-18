/** Only public, reviewed Japanese scenarios. Never send a user ID, token, notes or progress. */
export const hiragameHome = 'https://hiragame-f25ba.web.app/hiragame/';

const pairs: Record<string, [string, string]> = {
  'arch.foundations.structure': ['design-tradeoffs', 'Explain a design decision'],
  'arch.foundations.qualities': ['requirements-clarification', 'Clarify a requirement'],
  'arch.foundations.constraints': ['clarify-understanding', 'Confirm your understanding'],
  'arch.foundations.modules': ['code-review-request', 'Request a code review'],
  'arch.foundations.services': ['design-tradeoffs', 'Discuss a service boundary'],
  'arch.japan.rfc-ringi-alignment': ['design-tradeoffs', 'Discuss a proposal'],
  'design.foundations.requirements-capacity': ['requirements-clarification', 'Clarify a requirement'],
  'design.reliability.recovery-plan': ['incident-report', 'Report an incident'],
  'devops.network.request-diagnosis': ['incident-report', 'Report an incident'],
  'devops.kubernetes.graceful-rollouts': ['async-status-handover', 'Hand over a deployment'],
  'engineering.decisions.experiments': ['design-tradeoffs', 'Weigh two options'],
  'go.testing.case-design': ['bug-reproduction', 'Explain a reproducible bug'],
  'java.testing.case-design': ['bug-reproduction', 'Explain a reproducible bug'],
  'java.practice.contracts.contract': ['code-review-request', 'Request a code review'],
};

export function japaneseReading(objectiveKey: string) {
  if (!Object.hasOwn(pairs, objectiveKey)) return undefined;
  const [id, label] = pairs[objectiveKey];
  return { href: hiragameHome + 'lesson?lessonId=lesson-' + id, label };
}
