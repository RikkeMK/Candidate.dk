import { Card, CardContent, CardTitle } from "~/components/ui/card";
import { CirclePlus } from "lucide-react";
import EditButton from "~/components/EditButton";
import type { PromptType } from "~/db/models/Prompt";
import { objectIdToString } from "~/lib/objectId";
import type { CandidateType } from "~/db/models/Candidate";

export default function Prompts({
  editable = false,
  candidate,
}: {
  editable?: boolean;
  candidate?: CandidateType;
}) {
  return (
    <>
      <Card className="p-6">
        {/* Header with edit icon */}
        <div className="mb-2 flex items-center justify-between text-lg font-bold">
          <CardTitle>Get to know me even better!</CardTitle>
          {editable && (
            <EditButton to="edit-get-to-know-me" title="Edit prompts" />
          )}
        </div>

        {/* List of questions and answers */}
        <div className="flex-col gap-4 space-y-4">
          {candidate?.prompts?.map((prompt) => (
            <div
              key={objectIdToString(prompt._id)}
              className="mb-6 flex flex-col gap-2"
            >
              <div className="mb-4 w-fit rounded-2xl bg-[var(--background)] px-4 py-2 text-sm text-black">
                {candidate?.prompts?.find(
                  (answer) =>
                    objectIdToString(answer.question) ===
                    objectIdToString(prompt._id),
                )?.question?.title || "No question provided"}
              </div>

              <div className="mb-4 ml-auto w-fit rounded-2xl bg-[var(--blue)] px-4 py-2 text-sm text-white">
                {candidate?.prompts?.find(
                  (answer) =>
                    objectIdToString(answer.question) ===
                    objectIdToString(prompt._id),
                )?.answer || "No answer provided"}
              </div>
            </div>
          )) || <p>No prompts available</p>}
        </div>

        {/* Button to add more questions */}
        {editable && (
          <button className="flex cursor-pointer gap-1 p-1 text-gray-400 hover:text-black">
            <CirclePlus />
            <p>Answer more get to know me questions</p>
          </button>
        )}
      </Card>
    </>
  );
}
