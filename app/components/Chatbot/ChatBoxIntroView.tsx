import { SendHorizontal, MessageCircle, Settings } from "lucide-react";
import { Badge } from "../ui/badge";
import { cn } from "../../lib/utils";
import type { ColorTheme } from "~/utils/chatThemes";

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
  theme: ColorTheme;
}

export default function ChatBoxIntroView({
  activeBadgeCategory,
  onChatWithCoachClick,
  onBadgeClick,
  onQuestionClick,
  onBottomNavClick,
  theme,
}: ChatBoxIntroViewProps) {
  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex-grow overflow-y-auto py-3 pr-1">
        <div
          className="mb-4 rounded-lg p-4 text-left text-white shadow-sm"
          style={{ backgroundColor: theme.colors.accent }}
        >
          <p className="text-md mb-3 text-center leading-relaxed font-normal sm:text-sm">
            As a career coach, I can optimize your profile, provide personal
            career guidance, and create value in your job search.
          </p>
          <button
            onClick={onChatWithCoachClick}
            className="inline-flex w-full items-center justify-center rounded-md px-3 py-4 text-xs font-medium shadow-sm transition-colors sm:text-sm"
            style={{
              backgroundColor: theme.colors.primary,
              color: theme.colors.accent,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = theme.colors.hover;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = theme.colors.primary;
            }}
          >
            Chat with Coach
            <SendHorizontal
              className="ml-1.5 h-5 w-5"
              style={{ color: theme.colors.accent }}
            />
          </button>
        </div>

        <div className="mb-4 flex flex-wrap gap-1.5 sm:gap-2">
          {badgeCategories.map((category) => (
            <Badge
              key={category.key}
              className={cn(
                "cursor-pointer px-3 py-1 text-[11px] whitespace-nowrap shadow-sm transition-colors sm:text-xs border",
                activeBadgeCategory === category.key ? "" : ""
              )}
              style={{
                backgroundColor:
                  activeBadgeCategory === category.key
                    ? theme.colors.accent
                    : theme.colors.secondary,
                color:
                  activeBadgeCategory === category.key
                    ? "white"
                    : theme.colors.text,
                borderColor: theme.colors.border,
              }}
              onMouseEnter={(e) => {
                if (activeBadgeCategory !== category.key) {
                  e.currentTarget.style.backgroundColor = theme.colors.hover;
                }
              }}
              onMouseLeave={(e) => {
                if (activeBadgeCategory !== category.key) {
                  e.currentTarget.style.backgroundColor = theme.colors.secondary;
                }
              }}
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
                className="cursor-pointer border-b p-1.5 text-[11px] transition-colors sm:p-2 sm:text-xs"
                style={{
                  color: theme.colors.muted,
                  borderColor: theme.colors.border,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = theme.colors.hover;
                  e.currentTarget.style.color = theme.colors.text;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                  e.currentTarget.style.color = theme.colors.muted;
                }}
              >
                {item}
              </p>
            ))}
        </div>
      </div>
      <div
        className="mt-auto w-full rounded-lg p-0.5 sm:p-1"
        style={{ backgroundColor: theme.colors.accent }}
      >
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
