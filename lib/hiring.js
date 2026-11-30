// Builds a debrief view from a job brief and two independent interviewer
// scorecards: each competency is classified by how many interviewers
// actually covered it and whether their scores agree - never merging or
// averaging the two interviewers' evidence into one voice.

export function classifyCompetency(competencyId, scorecards) {
  const covered = scorecards
    .map((sc) => ({ interviewer: sc.interviewer, entry: sc.entries[competencyId] }))
    .filter((x) => x.entry && x.entry.score != null);

  if (covered.length === 0) {
    return { status: 'unscored', reason: 'Neither interviewer asked about or scored this competency.' };
  }
  if (covered.length === 1) {
    const skipped = scorecards.map((sc) => sc.interviewer).find((name) => name !== covered[0].interviewer);
    return {
      status: 'single_scored',
      reason: `${skipped} did not cover this competency - it stays unknown for that interviewer rather than being guessed.`,
      scoredBy: covered[0].interviewer,
      score: covered[0].entry.score,
    };
  }
  const [a, b] = covered;
  return a.entry.score === b.entry.score
    ? { status: 'agreement', score: a.entry.score }
    : { status: 'disagreement', scores: covered.map((c) => ({ interviewer: c.interviewer, score: c.entry.score })) };
}

export function buildDebrief(jobBrief, scorecards) {
  return jobBrief.competencies.map((c) => ({
    id: c.id,
    name: c.name,
    question: c.question,
    byInterviewer: scorecards.map((sc) => ({
      interviewer: sc.interviewer,
      evidence: sc.entries[c.id]?.evidence || '',
      score: sc.entries[c.id]?.score ?? null,
    })),
    classification: classifyCompetency(c.id, scorecards),
  }));
}
