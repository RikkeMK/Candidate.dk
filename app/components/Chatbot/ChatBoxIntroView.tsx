import { SendHorizontal, MessageCircle, Settings } from "lucide-react";
import { Badge } from "../ui/badge";
import { cn } from "../../lib/utils";

interface BadgeCategory {
  key: string;
  label: string;
  content: string[];
}

const badgeCategories = [
  {
    key: "generelle",
    label: "Generelle",
    content: [
      "Hvad er vigtigt for dig i dit arbejdsliv?",
      "Hvad er dine styrker, og hvordan bruger du dem i dag?",
      "Hvad vil du gerne opnå i løbet af det næste år – og hvad forhindrer dig i det?",
      "Hvordan ser dit ideelle arbejdsliv ud?",
    ],
  },
  {
    key: "skills",
    label: "Skills",
    content: [
      "Hvilke 3 færdigheder er du mest stolt af?",
      "Beskriv et projekt, hvor du anvendte dine tekniske færdigheder effektivt.",
    ],
  },
  {
    key: "abilites", // Note: Original had a typo "abilites", kept for consistency unless asked to change
    label: "Abilites",
    content: [
      "Nævn en situation, hvor du demonstrerede stærke problemløsningsevner.",
      "Hvordan håndterer du typisk feedback?",
    ],
  },
  {
    key: "profileOptimization",
    label: "Profile optimization",
    content: [
      "Hvordan kan jeg gøre min LinkedIn-profil mere attraktiv for rekrutteringsfolk?",
      "Hvilke nøgleord er vigtige for min branche?",
    ],
  },
];

interface ChatBoxIntroViewProps {
  activeBadgeCategory: string;
  onChatWithCoachClick: () => void;
  onBadgeClick: (categoryKey: string) => void;
  onQuestionClick: (question: string) => void;
  onBottomNavClick: (view: "chat" | "settings") => void;
}

export default function ChatBoxIntroView({
  activeBadgeCategory,
  onChatWithCoachClick,
  onBadgeClick,
  onQuestionClick,
  onBottomNavClick,
}: ChatBoxIntroViewProps) {
  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex-grow overflow-y-auto py-3 pr-1">
        <div className="mb-4 rounded-lg bg-[#242887] p-4 text-left text-white shadow-sm">
          <p className="text-md mb-3 text-center leading-relaxed font-normal sm:text-sm">
            As a career coach, I can optimize your profile, provide personal
            career guidance, and create value in your job search.
          </p>
          <button
            onClick={onChatWithCoachClick}
            className="inline-flex w-full items-center justify-center rounded-md bg-white px-3 py-4 text-xs font-medium text-[#242887] shadow-sm transition-colors hover:bg-gray-50 sm:text-sm"
          >
            Chat with Coach
            <SendHorizontal className="ml-1.5 h-5 w-5 text-[#242887]" />
          </button>
        </div>

        <div className="mb-4 flex flex-wrap gap-1.5 sm:gap-2">
          {badgeCategories.map((category) => (
            <Badge
              key={category.key}
              variant={
                activeBadgeCategory === category.key ? "default" : "outline"
              }
              className={cn(
                "cursor-pointer px-3 py-1 text-[11px] whitespace-nowrap shadow-sm transition-colors sm:text-xs",
                activeBadgeCategory === category.key
                  ? "bg-[#242887] text-white hover:bg-[#1c2065]"
                  : "border-gray-300 bg-white text-gray-600 hover:bg-gray-100",
              )}
              onClick={() => onBadgeClick(category.key)}
            >
              {category.label}
            </Badge>
          ))}
        </div>

        <div className="space-y-1 sm:space-y-1.5">
          {badgeCategories
            .find((cat) => cat.key === activeBadgeCategory)
            ?.content.map((item, index) => (
              <p
                key={`${activeBadgeCategory}-${index}`}
                onClick={() => onQuestionClick(item)}
                className="cursor-pointer border-b border-gray-200 p-1.5 text-[11px] text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 sm:p-2 sm:text-xs"
              >
                {item}
              </p>
            ))}
        </div>
      </div>
      <div className="mt-auto w-full rounded-lg bg-[#242887] p-0.5 sm:p-1">
        <div className="flex w-full justify-evenly">
          <button
            onClick={() => onBottomNavClick("chat")}
            className="flex flex-1 flex-col items-center justify-center gap-0.5 rounded-md p-1.5 text-white transition-colors duration-150 hover:bg-white/10 sm:p-2"
          >
            <MessageCircle className="h-7 w-7" />
            <span className="mt-0.5 text-[10px] font-medium sm:text-xs">
              Chat
            </span>
          </button>
          <button
            onClick={() => onBottomNavClick("settings")}
            className="flex flex-1 flex-col items-center justify-center gap-0.5 rounded-md p-1.5 text-white transition-colors duration-150 hover:bg-white/10 sm:p-2"
          >
            <Settings className="h-7 w-7" />
            <span className="mt-0.5 text-[10px] font-medium sm:text-xs">
              Settings
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
