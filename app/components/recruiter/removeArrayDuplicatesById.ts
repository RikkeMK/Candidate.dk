interface Skill {
  title: string;
  _id: string;
  // add other properties if needed
}

interface DataItem {
  skills: Skill[];
}

export function removeArrayDuplicatesById(data: DataItem[]): Skill[] {
  const allSkills: Skill[] = [];
  const skillIds = new Set<string>();

  data.forEach((item) => {
    item.skills.forEach((skill) => {
      if (!skillIds.has(skill._id)) {
        allSkills.push(skill);
        skillIds.add(skill._id);
      }
    });
  });

  return allSkills;
}
