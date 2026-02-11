import { SendHorizontal } from "lucide-react";

interface ChatIntroProps {
  introText: string;
  prompts: string[];
  footerText: string;
  onSendPrompt: (prompt: string) => void;
  subText?: string;
}

export default function ChatIntro({
  introText,
  prompts,
  footerText,
  onSendPrompt,
  subText,
}: ChatIntroProps) {
  return (
    <div className="bg-blue/10 mr-auto mb-3 w-10/12 rounded-lg p-3 text-sm">
      <p className="mb-2">{introText}</p>
      {subText && <p className="mb-2">{subText}</p>}
      {prompts.map((prompt) => (
        <button
          key={prompt}
          className="border-blue/20 mb-2 w-full cursor-pointer rounded border bg-white p-2 text-left text-sm"
          onClick={() => onSendPrompt(prompt)}
        >
          {prompt}
        </button>
      ))}
      <div className="mt-3 flex items-center gap-2 text-xs text-black/60">
        <SendHorizontal className="h-4 w-4" />
        <span>{footerText}</span>
      </div>
    </div>
  );
}
