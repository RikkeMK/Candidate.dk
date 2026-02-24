import { SendHorizontal } from "lucide-react";

type ChatMode = "candidate" | "recruiter";

interface BaseChatIntroProps {
  onSendPrompt: (prompt: string) => void;
}

interface ExplicitChatIntroProps extends BaseChatIntroProps {
  introText: string;
  prompts: string[];
  footerText: string;
  subText?: string;
}

interface ModeChatIntroProps extends BaseChatIntroProps {
  mode: ChatMode;
  messagesCount: number;
}

type ChatIntroProps = ExplicitChatIntroProps | ModeChatIntroProps;

type IntroConfig = {
  introText: string;
  prompts: string[];
  footerText: string;
  subText?: string;
  introBehavior: "always" | "empty";
};

const INTRO_CONFIG: Record<ChatMode, IntroConfig> = {
  candidate: {
    introText:
      "👋 Hi! I can help you improve your profile and prepare for internships or jobs. Try one of these to get started:",
    prompts: [
      "Review my profile and suggest improvements",
      "Help me prepare for an interview",
      "Suggest a strong headline for my profile",
    ],
    footerText: "Ask about your profile, skills, or career direction.",
    introBehavior: "empty",
  },
  recruiter: {
    introText:
      "👋 Hello! I'm your recruitment assistant. How can I help you find candidates today? I can reply in both English and Danish.",
    prompts: [
      "Find candidates based on my profile description",
      "Find a web developer with passion for coding",
      "What is candidate.dk about?",
    ],
    footerText: "Ask about candidates, roles, or hiring advice.",
    subText: "Try one of these prompts to get started:",
    introBehavior: "always",
  },
};

function hasModeProps(props: ChatIntroProps): props is ModeChatIntroProps {
  return "mode" in props && "messagesCount" in props;
}

export default function ChatIntro(props: ChatIntroProps) {
  const { onSendPrompt } = props;
  let introText: string;
  let prompts: string[];
  let footerText: string;
  let subText: string | undefined;

  if (hasModeProps(props)) {
    const { mode, messagesCount } = props;
    const config = INTRO_CONFIG[mode];
    const shouldShow = config.introBehavior === "always" || messagesCount === 0;

    if (!shouldShow) {
      return null;
    }

    introText = config.introText;
    prompts = config.prompts;
    footerText = config.footerText;
    subText = config.subText;
  } else {
    const explicitProps = props;
    introText = explicitProps.introText;
    prompts = explicitProps.prompts;
    footerText = explicitProps.footerText;
    subText = explicitProps.subText;
  }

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
