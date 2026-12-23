function populateSelect(select, values) {
  select.innerHTML = values
    .map((value) => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`)
    .join("");
}


function renderTimeline(months) {
  elements.timeline.innerHTML = months
    .map((item) => {
      const tasks = item.tasks
        .map((task) => `<li>${escapeHtml(task)}</li>`)
        .join("");
      const instructions = (item.upskilling_instructions || [])
        .map((instruction) => `<li>${escapeHtml(instruction)}</li>`)
        .join("");
      const references = (item.references || [])
        .map(
          (reference) =>
            `<a href="${escapeHtml(reference.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(reference.title)}</a>`
        )
        .join("");

      return `
        <article class="month-card">
          <div class="month-index">Month ${escapeHtml(item.month)}</div>
          <div>
            <h2>${escapeHtml(item.focus)}</h2>
            <ul>${tasks}</ul>
            <h3>Upskilling instructions</h3>
            <ol class="instruction-list">${instructions}</ol>
            <h3>References</h3>
            <div class="reference-list">${references}</div>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderResult(context) {
  elements.matchType.textContent = context.matchType;
  elements.title.textContent = context.roadmap.title;
  elements.summary.textContent = context.roadmap.summary;
  elements.difficultyScore.textContent = context.difficulty.score;
  elements.difficultyLabel.textContent = `${context.difficulty.label} | ${context.difficulty.experienceCredit} point experience credit`;
  elements.metaCurrentRole.textContent = context.input.currentRole;
  elements.metaTargetRole.textContent = context.input.targetRole;
  elements.metaExperience.textContent = `${context.input.yearsOfExperience} years`;
  renderTimeline(context.roadmap.months);

  elements.emptyState.hidden = true;
  elements.result.hidden = false;
  elements.result.scrollIntoView({ behavior: "smooth", block: "start" });
}
