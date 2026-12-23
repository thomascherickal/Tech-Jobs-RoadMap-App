function availableOptions(roadmaps) {
  return {
    currentRoles: uniqueSorted(
      roadmaps
        .filter((item) => item.current_role !== "Any Role")
        .map((item) => item.current_role)
    ),
    targetRoles: uniqueSorted(
      roadmaps
        .filter((item) => item.target_ai_role !== "AI Generalist")
        .map((item) => item.target_ai_role)
    ),
  };
}

function findRoadmap(currentRole, targetRole, roadmaps) {
  const current = normalize(currentRole);
  const target = normalize(targetRole);

  const exact = roadmaps.find(
    (item) => normalize(item.current_role) === current && normalize(item.target_ai_role) === target
  );
  if (exact) {
    return { roadmap: exact, matchType: "Exact match" };
  }

  const targetDefault = roadmaps.find(
    (item) => normalize(item.current_role) === "any role" && normalize(item.target_ai_role) === target
  );
  if (targetDefault) {
    return { roadmap: targetDefault, matchType: "Closest default for target role" };
  }

  const currentDefault = roadmaps.find(
    (item) => normalize(item.current_role) === current && normalize(item.target_ai_role) === "ai generalist"
  );
  if (currentDefault) {
    return { roadmap: currentDefault, matchType: "Closest default for current role" };
  }

  const generic = roadmaps.find(
    (item) => normalize(item.current_role) === "any role" && normalize(item.target_ai_role) === "ai generalist"
  );
  return { roadmap: generic, matchType: "General default" };
}

function difficultyScore(yearsOfExperience, roadmap) {
  const base = Number(roadmap.base_difficulty || 72);
  const experience = Math.max(0, Number(yearsOfExperience) || 0);
  const experienceCredit = Math.min(30, Math.floor(experience * 4));
  const score = Math.max(20, Math.min(95, base - experienceCredit));

  let label = "Manageable";
  if (score >= 80) {
    label = "High";
  } else if (score >= 55) {
    label = "Moderate";
  }

  return {
    score,
    label,
    base,
    experienceCredit,
  };
}

function buildContext(currentRole, targetRole, yearsOfExperience) {
  const match = findRoadmap(currentRole, targetRole, state.roadmaps);
  const difficulty = difficultyScore(yearsOfExperience, match.roadmap);
  return {
    input: {
      currentRole,
      targetRole,
      yearsOfExperience: Number(yearsOfExperience),
    },
    roadmap: match.roadmap,
    matchType: match.matchType,
    difficulty,
  };
}
