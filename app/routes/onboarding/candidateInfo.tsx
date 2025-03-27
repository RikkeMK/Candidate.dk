import { getUserFromSession } from "~/services/auth.server";
import type { Route } from "./+types/candidateInfo";
import User from "~/db/models/User";
import { data, Form, redirect } from "react-router";
import Candidate from "~/db/models/Candidate";
import Education from "~/db/models/Education";
import Skill from "~/db/models/Skill";
import Program from "~/db/models/Program";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { useState } from "react";
import { Button } from "~/components/ui/button";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await getUserFromSession(request);
  const userId = await User.findById(user._id);
  if (!userId) {
    return redirect("/signin");
  }

  // Redirect the user if they are not a candidate
  if (userId.role !== "candidate") {
    return redirect("/onboarding/role");
  }

  // Find education, skills, and programs in the database
  const [educations, skills, programs] = await Promise.all([
    Education.find(),
    Skill.find(),
    Program.find(),
  ]);

  return {
    educations: educations.map((education) => ({
      title: education.title,
      id: education._id.toString(),
    })),
    skills: skills.map((skill) => ({
      title: skill.title,
      id: skill._id.toString(),
    })),
    programs: programs.map((program) => ({
      title: program.title,
      id: program._id.toString(),
    })),
  };
}

export default function CandidateInfo({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { educations, skills, programs } = loaderData;

  // State to store the selected skills and programs
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [selectedPrograms, setSelectedPrograms] = useState<string[]>([]);

  // State to store the search query for skills and programs
  const [searchQuerySkills, setSearchQuerySkills] = useState("");
  const [searchQueryPrograms, setSearchQueryPrograms] = useState("");

  // Function to toggle the selected skills
  const toggleSkill = (skillId: string) => {
    setSelectedSkills((prevSkills) =>
      prevSkills.includes(skillId)
        ? prevSkills.filter((skill) => skill !== skillId)
        : [...prevSkills, skillId],
    );
  };

  // Function to toggle the selected programs
  const toggleProgram = (programId: string) => {
    setSelectedPrograms((prevPrograms) =>
      prevPrograms.includes(programId)
        ? prevPrograms.filter((program) => program !== programId)
        : [...prevPrograms, programId],
    );
  };

  // Filter the skills based on the search query
  const filteredSkills = skills.filter((skill) =>
    skill.title.toLowerCase().includes(searchQuerySkills.toLowerCase()),
  );

  // Filter the programs based on the search query
  const filteredPrograms = programs.filter((program) =>
    program.title.toLowerCase().includes(searchQueryPrograms.toLowerCase()),
  );

  return (
    <>
      <div className="w-11/12 mx-auto py-20">
        <div className="">
          <h1 className="text-2xl font-bold text-center">
            Choose your profile info
          </h1>
          <p className="text-center mt-4 font-light italic">
            Choose what fits you best. The only required field is your
            <span className="font-medium"> education.</span>
          </p>
          <p className="text-center font-light italic">
            Otherwise you don't have to choose anything anything else yet.
          </p>
        </div>

        {/* Form to choose profile info */}
        <Form method="post" className="max-w-xl mx-auto mt-8">
          {/* Choose Education */}
          <label htmlFor="education" className="mb-1 block">
            Education
          </label>
          <Select name="education">
            <SelectTrigger className="w-full">
              <SelectValue
                className="w-full"
                placeholder="Choose your education"
              />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {educations.map((education) => (
                  <SelectItem key={education.id} value={education.id}>
                    {education.title}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>

          {/* Choose Skills */}
          <div className="">
            <label className="mb-1 block mt-4">Skills (up to 5)</label>
            <div className="mb-2">
              <input
                type="text"
                placeholder="Search skills..."
                value={searchQuerySkills}
                onChange={(e) => setSearchQuerySkills(e.target.value)}
                className="border-brown w-full rounded-md border p-2 dark:border-white/50"
              />
            </div>
            <div className="mb-8 grid h-44 auto-rows-min grid-cols-2 md:grid-cols-3 gap-3 overflow-y-scroll px-2 pb-2 no-scrollbar">
              {filteredSkills.map((skill) => (
                <label
                  key={skill.id}
                  className={`cursor-pointer ${selectedSkills.length >= 5 && !selectedSkills.includes(skill.id) ? "opacity-50 pointer-events-none" : ""}`}
                >
                  <input
                    type="checkbox"
                    name="skill"
                    value={skill.id}
                    checked={selectedSkills.includes(skill.id)}
                    onChange={() => toggleSkill(skill.id)}
                    disabled={
                      selectedSkills.length >= 5 &&
                      !selectedSkills.includes(skill.id)
                    }
                    className="peer hidden"
                  />
                  <span className="peer-checked:bg-blue bg-gray rounded-md p-2 transition-colors peer-checked:text-white flex items-center flex-col gap-2 drop-shadow-md text-xs">
                    {skill.title}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Choose Programs */}
          <div className="">
            <label className="mb-1 block mt-4">Tools & Programs</label>
            <div className="mb-2">
              <input
                type="text"
                placeholder="Search programs..."
                value={searchQueryPrograms}
                onChange={(e) => setSearchQueryPrograms(e.target.value)}
                className="border-brown w-full rounded-md border p-2 dark:border-white/50"
              />
            </div>
            <div className="mb-8 grid h-44 auto-rows-min grid-cols-2 md:grid-cols-3 gap-3 overflow-y-scroll px-2 pb-2 no-scrollbar">
              {filteredPrograms.map((program) => (
                <label key={program.id} className="cursor-pointer">
                  <input
                    type="checkbox"
                    name="program"
                    value={program.id}
                    checked={selectedPrograms.includes(program.id)}
                    onChange={() => toggleProgram(program.id)}
                    className="peer hidden"
                  />
                  <span className="peer-checked:bg-blue bg-gray rounded-md p-2 transition-colors peer-checked:text-white flex items-center flex-col gap-2 drop-shadow-md text-xs">
                    {program.title}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Submit button */}
          <div className=" mt-4 flex items-center gap-4 ">
            <Button type="submit" className="">
              Continue
            </Button>
            {/* Show error message if there is one */}
            {actionData?.error ? (
              <div className="text-red-600">
                <p>{actionData?.error}</p>
              </div>
            ) : null}
          </div>
        </Form>
      </div>
    </>
  );
}

export async function action({ request }: Route.ActionArgs) {
  const user = await getUserFromSession(request);
  const userId = await User.findById(user._id);
  if (!userId) {
    return redirect("/signin");
  }

  try {
    // Get the form data
    const formData = await request.formData();
    const education = formData.get("education");
    const skills = formData.getAll("skill");
    const programs = formData.getAll("program");

    // Validate that the user has chosen an education
    if (!education) {
      return data({ error: "Please choose an education." });
    }

    // Find the candidate profile for the user
    const candidate = await Candidate.findOne({ userId: userId._id });
    // If the candidate profile doesn't exist, create a new one
    if (!candidate) {
      await Candidate.create({
        userId: userId._id,
        educationId: education,
        skills,
        programs,
      });
    }

    // If the candidate profile exists, update it
    if (candidate) {
      await Candidate.findByIdAndUpdate(candidate._id, {
        educationId: education,
        skills,
        programs,
      });
    }

    // Update the user's onboarded status
    await User.findByIdAndUpdate(userId._id, { onboarded: true });

    // Redirect the user to the home page
    return redirect("/");
  } catch (error) {
    console.error(error);
    return data({ error: "An error occurred. Please try again." });
  }
}
