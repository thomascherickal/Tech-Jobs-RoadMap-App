elements.form.addEventListener("submit", (event) => {
  event.preventDefault();
  const context = buildContext(
    elements.currentRole.value,
    elements.targetRole.value,
    elements.years.value
  );
  state.currentContext = context;
  renderResult(context);
});

elements.downloadPdf.addEventListener("click", () => {
  if (state.currentContext) {
    generatePdf(state.currentContext);
  }
});

elements.newRoadmap.addEventListener("click", () => {
  elements.form.scrollIntoView({ behavior: "smooth", block: "center" });
});

loadRoadmaps().catch((error) => {
  elements.emptyState.innerHTML = `
    <div>
      <span>Data load failed</span>
      <strong>${escapeHtml(error.message)}</strong>
      <p>Refresh the page and make sure the files in static/ are present next to the other site files.</p>
    </div>
  `;
});
