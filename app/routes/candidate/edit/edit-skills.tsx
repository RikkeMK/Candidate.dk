import { useNavigate, Form, redirect } from "react-router";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import Skill from "~/db/models/Skill";
import type { Route } from "./+types/edit-skills";
import SelectComboBox from "~/components/SelectComboBox";
import Program from "~/db/models/Program";
import PersonalCompetences from "~/db/models/PersonalCompetences";
import { getUserFromSession } from "~/services/auth.server";
import Candidate from "~/db/models/Candidate";

export async function loader({ request }: Route.LoaderArgs) {
  const skills = await Skill.find().lean();
  const programs = await Program.find().lean();
  const competences = await PersonalCompetences.find().lean();
  const user = await getUserFromSession(request);
  if (!user) {
    return redirect("/signin");
  }

  const candidate = await Candidate.findOne({ userId: user._id }).lean();

  if (!candidate) {
    return redirect("/my-profile");
  }

  const candidateSkills = candidate.skills || [];
  const candidatePrograms = candidate.programs || [];
  const candidateCompetences = candidate.personalCompetences || [];
  const candidateSkillIds = candidateSkills.map((id) => id.toString());
  const candidateProgramIds = candidatePrograms.map((id) => id.toString());
  const candidateCompetenceIds = candidateCompetences.map((id) =>
    id.toString(),
  );

  return {
    skills: skills.map((skill) => ({
      title: skill.title,
      id: skill._id.toString(),
    })),

    programs: programs.map((program) => ({
      title: program.title,
      id: program._id.toString(),
    })),

    competences: competences.map((competence) => ({
      title: competence.title,
      id: competence._id.toString(),
    })),
    candidate: {
      skills: candidateSkillIds,
      programs: candidateProgramIds,
      competences: candidateCompetenceIds,
    },
  };
}

export default function EditSkillsModal({ loaderData }: Route.ComponentProps) {
  const { skills, programs, competences, candidate } = loaderData;
  const navigate = useNavigate();

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) navigate("/my-profile/edit-skills");
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            Edit skills, tools & programs and personal competences.
          </DialogTitle>
        </DialogHeader>

        <Form method="post">
          {/* --- Skills --- */}
          <section className="mb-6">
            <h3 className="mb-1 font-semibold">
              Skills <span className="text-xs text-gray-500">(Max 5)</span>
            </h3>
            <SelectComboBox
              items={skills}
              placeholder="Select skills..."
              name="skills"
              label="skills"
              emptyText="No skills found"
              defaultSelected={candidate.skills}
            />
          </section>

          {/* --- Tools & Programs --- */}
          <section className="mb-6">
            <h3 className="mb-1 font-semibold">Tools & programs</h3>
            <SelectComboBox
              items={programs}
              placeholder="Select programs..."
              name="programs"
              label="programs"
              emptyText="No programs found"
              defaultSelected={candidate.programs}
            />
          </section>

          {/* --- Personal Competences --- */}
          <section className="mb-6">
            <h3 className="mb-1 font-semibold">Personal competences</h3>
            <SelectComboBox
              items={competences}
              placeholder="Select competences..."
              name="competences"
              label="competences"
              emptyText="No compentences found"
              defaultSelected={candidate.competences}
            />
          </section>

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="secondary" type="button">
                Close
              </Button>
            </DialogClose>
            <Button type="submit">Save</Button>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();

  // Extract selected data from the form
  const skills = formData.getAll("skills");
  const programs = formData.getAll("programs");
  const competences = formData.getAll("competences");

  // Get the authenticated user from the session
  const user = await getUserFromSession(request);

  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    // Find the candidate associated with the user
    const candidate = await Candidate.findOne({ userId: user._id });

    if (!candidate) {
      return new Response("Candidate not found", { status: 404 });
    }

    // Update the candidate's skills, programs, and competences
    await Candidate.findByIdAndUpdate(candidate._id, {
      $set: {
        skills,
        programs,
        personalCompetences: competences,
      },
    });

    // Redirect back to the profile page after successful update
    return new Response(null, {
      status: 302,
      headers: {
        Location: "/my-profile/edit-skills",
      },
    });
  } catch (error) {
    console.error("Error updating candidate data:", error);

    return new Response("Internal Server Error", { status: 500 });
  }
}
