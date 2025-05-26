import { SendHorizontal, MessageCircle, Settings } from "lucide-react";
import { Badge } from "../ui/badge";
import { cn } from "../../lib/utils";
import type { ColorTheme } from "~/utils/chatThemes";

interface BadgeCategory {
  key: string;
  label: string;
  content: string[];
}

// Define questions in multiple languages
const getBadgeCategories = (language: string): BadgeCategory[] => {
  const questionsMap: Record<string, BadgeCategory[]> = {
    english: [
      {
        key: "general",
        label: "General",
        content: [
          "What is important to you in your work life?",
          "What are your strengths, and how do you use them today?",
          "What do you want to achieve in the next year – and what prevents you from doing so?",
          "What does your ideal work life look like?",
        ],
      },
      {
        key: "skills",
        label: "Skills",
        content: [
          "Which 3 skills are you most proud of?",
          "Describe a project where you applied your technical skills effectively.",
        ],
      },
      {
        key: "abilities",
        label: "Abilities",
        content: [
          "Name a situation where you demonstrated strong problem-solving skills.",
          "How do you typically handle feedback?",
        ],
      },
      {
        key: "profileOptimization",
        label: "Profile Optimization",
        content: [
          "How can I make my LinkedIn profile more attractive to recruiters?",
          "What keywords are important for my industry?",
        ],
      },
    ],
    danish: [
      {
        key: "general",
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
        label: "Færdigheder",
        content: [
          "Hvilke 3 færdigheder er du mest stolt af?",
          "Beskriv et projekt, hvor du anvendte dine tekniske færdigheder effektivt.",
        ],
      },
      {
        key: "abilities",
        label: "Evner",
        content: [
          "Nævn en situation, hvor du demonstrerede stærke problemløsningsevner.",
          "Hvordan håndterer du typisk feedback?",
        ],
      },
      {
        key: "profileOptimization",
        label: "Profil Optimering",
        content: [
          "Hvordan kan jeg gøre min LinkedIn-profil mere attraktiv for rekrutteringsfolk?",
          "Hvilke nøgleord er vigtige for min branche?",
        ],
      },
    ],
    spanish: [
      {
        key: "general",
        label: "General",
        content: [
          "¿Qué es importante para ti en tu vida laboral?",
          "¿Cuáles son tus fortalezas y cómo las usas hoy?",
          "¿Qué quieres lograr en el próximo año y qué te impide hacerlo?",
          "¿Cómo se ve tu vida laboral ideal?",
        ],
      },
      {
        key: "skills",
        label: "Habilidades",
        content: [
          "¿De qué 3 habilidades te sientes más orgulloso?",
          "Describe un proyecto donde aplicaste tus habilidades técnicas de manera efectiva.",
        ],
      },
      {
        key: "abilities",
        label: "Capacidades",
        content: [
          "Menciona una situación donde demostraste fuertes habilidades de resolución de problemas.",
          "¿Cómo manejas típicamente la retroalimentación?",
        ],
      },
      {
        key: "profileOptimization",
        label: "Optimización de Perfil",
        content: [
          "¿Cómo puedo hacer mi perfil de LinkedIn más atractivo para los reclutadores?",
          "¿Qué palabras clave son importantes para mi industria?",
        ],
      },
    ],
    french: [
      {
        key: "general",
        label: "Général",
        content: [
          "Qu'est-ce qui est important pour vous dans votre vie professionnelle?",
          "Quelles sont vos forces et comment les utilisez-vous aujourd'hui?",
          "Que voulez-vous accomplir au cours de la prochaine année et qu'est-ce qui vous en empêche?",
          "À quoi ressemble votre vie professionnelle idéale?",
        ],
      },
      {
        key: "skills",
        label: "Compétences",
        content: [
          "De quelles 3 compétences êtes-vous le plus fier?",
          "Décrivez un projet où vous avez appliqué efficacement vos compétences techniques.",
        ],
      },
      {
        key: "abilities",
        label: "Capacités",
        content: [
          "Citez une situation où vous avez démontré de solides compétences en résolution de problèmes.",
          "Comment gérez-vous généralement les commentaires?",
        ],
      },
      {
        key: "profileOptimization",
        label: "Optimisation de Profil",
        content: [
          "Comment puis-je rendre mon profil LinkedIn plus attrayant pour les recruteurs?",
          "Quels mots-clés sont importants pour mon secteur?",
        ],
      },
    ],
    german: [
      {
        key: "general",
        label: "Allgemein",
        content: [
          "Was ist Ihnen in Ihrem Berufsleben wichtig?",
          "Was sind Ihre Stärken und wie nutzen Sie sie heute?",
          "Was möchten Sie im nächsten Jahr erreichen und was hindert Sie daran?",
          "Wie sieht Ihr ideales Berufsleben aus?",
        ],
      },
      {
        key: "skills",
        label: "Fähigkeiten",
        content: [
          "Auf welche 3 Fähigkeiten sind Sie am stolzesten?",
          "Beschreiben Sie ein Projekt, in dem Sie Ihre technischen Fähigkeiten effektiv eingesetzt haben.",
        ],
      },
      {
        key: "abilities",
        label: "Fähigkeiten",
        content: [
          "Nennen Sie eine Situation, in der Sie starke Problemlösungsfähigkeiten gezeigt haben.",
          "Wie gehen Sie normalerweise mit Feedback um?",
        ],
      },
      {
        key: "profileOptimization",
        label: "Profil-Optimierung",
        content: [
          "Wie kann ich mein LinkedIn-Profil für Recruiter attraktiver gestalten?",
          "Welche Schlüsselwörter sind für meine Branche wichtig?",
        ],
      },
    ],
  };

  // Return the questions for the specified language, fallback to English if language not found
  return questionsMap[language] || questionsMap.english;
};

// Define intro text in multiple languages
const getIntroText = (language: string): string => {
  const introTextMap: Record<string, string> = {
    english:
      "As a career coach, I can optimize your profile, provide personal career guidance, and create value in your job search.",
    danish:
      "Som karriererådgiver kan jeg optimere din profil, give personlig karrierevejledning og skabe værdi i din jobsøgning.",
    spanish:
      "Como coach de carrera, puedo optimizar tu perfil, brindar orientación profesional personalizada og crear valor en tu búsqueda de empleo.",
    french:
      "En tant que coach de carrière, je peux optimiser votre profil, fournir des conseils personnalisés et créer de la valeur dans votre recherche d'emploi.",
    german:
      "Als Karriere-Coach kann ich Ihr Profil optimieren, persönliche Karriereberatung anbieten und Mehrwert bei Ihrer Jobsuche schaffen.",
  };

  return introTextMap[language] || introTextMap.english;
};

// Define button text in multiple languages
const getButtonText = (language: string): string => {
  const buttonTextMap: Record<string, string> = {
    english: "Chat with Coach",
    danish: "Chat med Coach",
    spanish: "Chatear con Coach",
    french: "Discuter avec le Coach",
    german: "Mit Coach chatten",
  };

  return buttonTextMap[language] || buttonTextMap.english;
};

// Define navigation text in multiple languages
const getNavigationText = (
  language: string,
): { chat: string; settings: string } => {
  const navTextMap: Record<string, { chat: string; settings: string }> = {
    english: { chat: "Chat", settings: "Settings" },
    danish: { chat: "Chat", settings: "Indstillinger" },
    spanish: { chat: "Chat", settings: "Configuración" },
    french: { chat: "Chat", settings: "Paramètres" },
    german: { chat: "Chat", settings: "Einstellungen" },
  };

  return navTextMap[language] || navTextMap.english;
};

interface ChatBoxIntroViewProps {
  activeBadgeCategory: string;
  onChatWithCoachClick: () => void;
  onBadgeClick: (categoryKey: string) => void;
  onQuestionClick: (question: string) => void;
  onBottomNavClick: (view: "chat" | "settings") => void;
  theme: ColorTheme;
  language: string;
}

export default function ChatBoxIntroView({
  activeBadgeCategory,
  onChatWithCoachClick,
  onBadgeClick,
  onQuestionClick,
  onBottomNavClick,
  theme,
  language,
}: ChatBoxIntroViewProps) {
  // Get localized content
  const badgeCategories = getBadgeCategories(language);
  const introText = getIntroText(language);
  const buttonText = getButtonText(language);
  const navText = getNavigationText(language);

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex-grow overflow-y-auto py-3 pr-1">
        <div
          className="mb-4 rounded-lg p-4 text-left text-white shadow-sm"
          style={{ backgroundColor: theme.colors.accent }}
        >
          <p className="text-md mb-3 text-center leading-relaxed font-normal sm:text-sm">
            {introText}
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
            {buttonText}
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
                "cursor-pointer border px-3 py-1 text-[11px] whitespace-nowrap shadow-sm transition-colors sm:text-xs",
                activeBadgeCategory === category.key ? "" : "",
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
                  e.currentTarget.style.backgroundColor =
                    theme.colors.secondary;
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
              {navText.chat}
            </span>
          </button>
          <button
            onClick={() => onBottomNavClick("settings")}
            className="flex flex-1 flex-col items-center justify-center gap-0.5 rounded-md p-1.5 text-white transition-colors duration-150 hover:bg-white/10 sm:p-2"
          >
            <Settings className="h-7 w-7" />
            <span className="mt-0.5 text-[10px] font-medium sm:text-xs">
              {navText.settings}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
