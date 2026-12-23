async function fetchJson(path) {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Could not load ${path} (${response.status}).`);
  }
  return response.json();
}

function enrichRoadmaps(roadmaps, extras) {
  return roadmaps.map((roadmap) => ({
    ...roadmap,
    months: roadmap.months.map((month) => ({
      ...month,
      references: [...(month.references || []), ...(extras[month.month] || [])],
    })),
  }));
}

async function loadRoadmaps() {
  const [data, extras] = await Promise.all([
    fetchJson("static/roadmaps-data.json"),
    fetchJson("static/references.json"),
  ]);
  if (!data?.roadmaps) {
    throw new Error("Roadmap data was not loaded.");
  }

  state.roadmaps = enrichRoadmaps(data.roadmaps, extras);
  const { currentRoles, targetRoles } = availableOptions(state.roadmaps);
  populateSelect(elements.currentRole, currentRoles);
  populateSelect(elements.targetRole, targetRoles);

  updateLivePreview();
  elements.currentRole.addEventListener("change", updateLivePreview);
  elements.targetRole.addEventListener("change", updateLivePreview);
  elements.years.addEventListener("input", updateLivePreview);
}
