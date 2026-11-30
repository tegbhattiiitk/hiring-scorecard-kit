# Hiring Scorecard Kit

A local tool that turns one fictional job brief into competencies,
behavioral questions, and anchored scoring criteria, then lays two
independent interviewers' scorecards side by side for the debrief —
showing exactly where they agree, where they disagree, and where one of
them simply never got to a competency. No hire/no-hire button anywhere;
that decision stays with the people in the room.

## Stack

Plain HTML/CSS/JS in the browser, served by a dependency-free Node `http`
server. No model, no paid API. The classification logic
(`lib/hiring.js`) is a pure ES module imported unmodified by the UI and
the Node test suite.

## Run it

```
node server.js
```

Opens `http://localhost:5075`.

## How it works

Each competency has its own behavioral question and a shared anchored
1-4 scale. Two interviewers submit a scorecard independently — their own
evidence, their own score, per competency. A competency is **agreement**
if both scored it the same, **disagreement** if both scored it but
differently, **single_scored** if only one interviewer actually covered
it (the other's result stays explicitly unknown, not defaulted to
anything), or **unscored** if neither did. The debrief view always shows
both interviewers' evidence in their own words, side by side — never
merged, averaged, or summarized into one voice.

## Worked example (synthetic)

A fictional "Backend Engineer II" brief, five competencies, two
interviewers (Priya, Sam):

- **Debugging under ambiguity** — Priya scores 4, Sam scores 2, based on
  genuinely different accounts of the candidate's answer →
  **disagreement**, both pieces of evidence shown.
- **Handling disagreement** — same pattern, reversed (Priya 2, Sam 4) →
  **disagreement**.
- **Ownership under pressure** — Priya ran out of time and never asked →
  her result is **unknown**, not imputed from Sam's score of 3. The
  brief's own acceptance example.
- **Mentoring** — the reverse gap: Sam never covered it, Priya scored 3.
- **Code review quality** — both score 4 on independently-gathered
  evidence → **agreement**, no discussion needed.

These are synthetic demo interviewers and candidate answers.

## Tests

```
node --test
```

7/7 passing, including both acceptance checks (a skipped competency
stays unknown rather than guessed; each interviewer's evidence is
preserved verbatim and never merged) plus explicit agreement and
disagreement classification checks, an unscored-by-both case, and a
check that no hire/no-hire field exists anywhere in the debrief output.

## Scope and limits

Exactly two interviewers per debrief, one evidence string and one score
per competency per interviewer — no multi-round or panel aggregation
beyond two. The anchored scale is shared across all competencies in this
version, not customized per competency. The tool surfaces agreement,
disagreement, and gaps; it deliberately does not score, rank, or
recommend a hiring outcome.

## Project structure

```
index.html, app.js          UI: competency cards, two-column evidence, classification pill
lib/hiring.js                  competency classification, debrief builder
sample-data/job_brief.json     fictional role, scale, five competencies
sample-data/scorecards.json    two fictional independent interviewer scorecards
server.js                      zero-dependency static file server
test/hiring.test.js            node:test suite
```

## 60-second interview walkthrough

1. **Show the disagreement** — two competencies where the interviewers
   scored in opposite directions, each with their own account of what
   the candidate actually said. That's exactly what a debrief should
   surface, not paper over with an average.
2. **Show the honest gap** — two different competencies where one
   interviewer simply never got to it. That interviewer's result stays
   unknown; it's never backfilled from the other's score.
3. **Show what's missing on purpose** — there's no hire/no-hire field
   anywhere in the data model. The tool's job ends at giving the room
   accurate information; the decision is theirs.

The pitch: structured interviews improve a debrief not by producing a
single number, but by making sure every disagreement and every gap in
coverage is visible before the room has to decide.
