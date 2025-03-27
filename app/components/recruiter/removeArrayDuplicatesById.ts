export function removeArrayDuplicatesById(data) {
  const allSkills = [];
  const skillIds = new Set();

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
