const state = {
  roadmaps: [],
  currentContext: null,
};

const elements = {
  form: document.querySelector("#roadmap-form"),
  currentRole: document.querySelector("#current-role"),
  targetRole: document.querySelector("#target-ai-role"),
  years: document.querySelector("#years-of-experience"),
  emptyState: document.querySelector("#empty-state"),
  result: document.querySelector("#result"),
  matchType: document.querySelector("#match-type"),
  title: document.querySelector("#roadmap-title"),
  summary: document.querySelector("#roadmap-summary"),
  difficultyScore: document.querySelector("#difficulty-score"),
  difficultyLabel: document.querySelector("#difficulty-label"),
  metaCurrentRole: document.querySelector("#meta-current-role"),
  metaTargetRole: document.querySelector("#meta-target-role"),
  metaExperience: document.querySelector("#meta-experience"),
  timeline: document.querySelector("#timeline"),
  downloadPdf: document.querySelector("#download-pdf"),
  newRoadmap: document.querySelector("#new-roadmap"),
};
