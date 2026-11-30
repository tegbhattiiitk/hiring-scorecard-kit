import { buildDebrief } from './lib/hiring.js';

const el = (id) => document.getElementById(id);

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

async function load() {
  const [jobBrief, scorecards] = await Promise.all([
    fetch('sample-data/job_brief.json').then((r) => r.json()),
    fetch('sample-data/scorecards.json').then((r) => r.json()),
  ]);
  el('roleTitle').textContent = jobBrief.role;
  el('scaleText').textContent = Object.entries(jobBrief.scale).map(([n, label]) => `${n} = ${label}`).join(' · ');

  const debrief = buildDebrief(jobBrief, scorecards);
  el('compList').innerHTML = debrief
    .map((c) => {
      const status = c.classification.status;
      const cols = c.byInterviewer
        .map((e) => {
          const skipped = e.score == null;
          return `<div class="interviewer-col ${skipped ? 'skipped' : ''}">
            <div class="name">${escapeHtml(e.interviewer)} ${skipped ? '' : `<span class="score">— ${e.score}/4</span>`}</div>
            <div class="evidence">${skipped ? 'Did not cover this competency.' : escapeHtml(e.evidence)}</div>
          </div>`;
        })
        .join('');

      return `<div class="comp-card ${status}">
        <div class="comp-head">
          <b>${escapeHtml(c.name)}</b>
          <span class="pill pill-${status}">${escapeHtml(status.replace('_', ' '))}</span>
        </div>
        <div class="question">"${escapeHtml(c.question)}"</div>
        <div class="two-col">${cols}</div>
        <div class="classification-note">${escapeHtml(c.classification.reason || '')}</div>
      </div>`;
    })
    .join('');
}

load().catch((err) => {
  el('compList').innerHTML = 'Failed to load: ' + escapeHtml(err.message);
});
