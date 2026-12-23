function updateLivePreview() {
  const currentRole = elements.currentRole.value;
  const targetRole = elements.targetRole.value;
  const years = Number(elements.years.value);

  // Update slider display bubble
  const expVal = document.querySelector("#experience-val");
  if (expVal) {
    expVal.textContent = years;
  }

  if (!currentRole || !targetRole || state.roadmaps.length === 0) {
    return;
  }

  const match = findRoadmap(currentRole, targetRole, state.roadmaps);
  const difficulty = difficultyScore(years, match.roadmap);

  const previewDifficulty = document.querySelector("#preview-difficulty");
  const previewMeterFill = document.querySelector("#preview-meter-fill");
  const previewCredit = document.querySelector("#preview-credit");

  if (previewDifficulty) {
    previewDifficulty.textContent = `${difficulty.score}%`;
  }
  if (previewMeterFill) {
    previewMeterFill.style.width = `${difficulty.score}%`;
    
    // Smoothly color difficulty states
    if (difficulty.score >= 80) {
      previewMeterFill.style.background = 'var(--danger)';
    } else if (difficulty.score >= 55) {
      previewMeterFill.style.background = 'var(--accent-2)';
    } else {
      previewMeterFill.style.background = 'var(--accent)';
    }
  }
  if (previewCredit) {
    previewCredit.textContent = `${difficulty.experienceCredit} point experience credit (${difficulty.label})`;
  }
}
