import { Card, CardContent, CardTitle } from "~/components/ui/card";
import { CirclePlus } from "lucide-react";
import EditButton from "~/components/EditButton";

interface PromptsProps {
  editable?: boolean;
}

export default function Prompts({ editable = false }: PromptsProps) {
  return (
    <>
      <Card className="p-6">
        {/* Header med redigeringsikon */}
        <div className="mb-2 flex items-center justify-between text-lg font-bold">
          <CardTitle>Get to know me even better!</CardTitle>
          {editable && <EditButton to="/edit/prompts" title="Edit prompts" />}
        </div>

        {/* Liste af spørgsmål (Eksempel) */}
        <div className="flex-col gap-4 space-y-4">
          {[
            "What role do you typically play in a group project and why?",
            "What do you do to relax?",
            "What's your hidden talent?",
            "Are you working on any personal passion projects right now?",
          ].map((question, index) => (
            <div key={index} className="mb-6 flex flex-col gap-2">
              <div className="mb-4 w-fit rounded-2xl bg-[var(--background)] px-4 py-2 text-sm text-black">
                <p>{question}</p>
              </div>

              <div className="mb-4 ml-auto w-fit rounded-2xl bg-[var(--blue)] px-4 py-2 text-sm text-white">
                <p>User Answer</p>
              </div>
            </div>
          ))}
        </div>

        {/* Knappen til at tilføje flere spørgsmål */}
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
