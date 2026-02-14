export function extractCandidateName(data: any): string {
  const firstName = (data?.firstName || "").trim();
  const lastName = (data?.lastName || "").trim();
  const fullName = `${firstName} ${lastName}`.trim();
  return fullName || "Anonymous";
}

export function extractCandidateEducation(candidate: any): string {
  if (candidate?.educationId == null) {
    return "";
  }
  return candidate.educationId?.title ?? "N/A";
}

export function extractCandidateSkills(candidate: any): string[] {
  if (!candidate?.skills || !Array.isArray(candidate.skills)) {
    return [];
  }
  return candidate.skills
    .map((skill: any) => skill?.title)
    .filter(Boolean) as string[];
}

export function extractCandidatePrograms(candidate: any): string[] {
  if (!candidate?.programs || !Array.isArray(candidate.programs)) {
    return [];
  }
  return candidate.programs
    .map((program: any) => program?.title)
    .filter(Boolean) as string[];
}

export function extractCandidatePersonalCompetences(candidate: any): string[] {
  if (
    !candidate?.personalCompetences ||
    !Array.isArray(candidate.personalCompetences)
  ) {
    return [];
  }
  return candidate.personalCompetences
    .map((competence: any) => competence?.title)
    .filter(Boolean) as string[];
}

// --- Formatting functions ---

export function formatTitleList(items: string[]): string {
  return items.join(", ");
}

export function formatTimelineEntry(event: any, index: number): string {
  const start = event?.start
    ? new Date(event.start).toLocaleDateString("en-GB", {
        month: "short",
        year: "numeric",
      })
    : "";
  const end = event?.end
    ? new Date(event.end).toLocaleDateString("en-GB", {
        month: "short",
        year: "numeric",
      })
    : "Present";
  return `  ${index + 1}. [${event?.eventtype || "experience"}] ${event?.title || "Untitled"} at ${event?.place || "Unknown"} (${start} - ${end})${event?.description ? `: ${event.description}` : ""}\n`;
}

// --- Composite builder functions ---

export function buildUserInfo(userData: any): string {
  const firstName = userData?.firstName ?? "";
  const lastName = userData?.lastName ?? "";
  const name = `${firstName} ${lastName}`.trim();
  const role = userData?.role ?? "";
  return `User profile:\n- Name: ${name}\n- Role: ${role}\n`;
}

export function buildCandidateContext(candidate: any): string {
  if (!candidate) {
    return "";
  }

  let context = `Candidate profile:\n`;

  const education = extractCandidateEducation(candidate);
  if (education) {
    context += `- Education: ${education}\n`;
  }

  const skills = extractCandidateSkills(candidate);
  if (skills.length) {
    context += `- Skills: ${formatTitleList(skills)}\n`;
  }

  const programs = extractCandidatePrograms(candidate);
  if (programs.length) {
    context += `- Programs: ${formatTitleList(programs)}\n`;
  }

  const competences = extractCandidatePersonalCompetences(candidate);
  if (competences.length) {
    context += `- Personal Competences: ${formatTitleList(competences)}\n`;
  }

  if (candidate.description) {
    context += `- Description: ${candidate.description}\n`;
  }

  if (candidate.seeking) {
    context += `- Seeking: ${candidate.seeking}\n`;
  }

  if (candidate.city) {
    context += `- City: ${candidate.city}\n`;
  }

  if (candidate.age) {
    context += `- Age: ${candidate.age}\n`;
  }

  if (candidate.timeline && candidate.timeline.length > 0) {
    context += `- Experience Timeline:\n`;
    candidate.timeline.forEach((event: any, idx: number) => {
      context += formatTimelineEntry(event, idx);
    });
  }

  return context;
}
