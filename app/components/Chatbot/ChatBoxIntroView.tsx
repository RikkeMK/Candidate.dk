import { SendHorizontal, MessageCircle, Settings } from "lucide-react";
import { Badge } from "../ui/badge";
import { cn } from "../../lib/utils";
import type { ColorTheme } from "~/utils/chatThemes";

// typescript usage
interface BadgeCategory {
  key: string;
  label: string;
  content: string[];
}

// Define questions in multiple languages
const getBadgeCategories = (language: string): BadgeCategory[] => { // typescript usage
  const questionsMap: Record<string, BadgeCategory[]> = {
    english: [
      {
        key: "general",
        label: "General",
        content: [
          "How can I make my profile more attractive to recruiters?",
          "What should I highlight in my profile summary?",
          "How do I showcase my achievements effectively?",
          "What profile photo works best for professional purposes?",
        ],
      },
      {
        key: "skills",
        label: "Skills",
        content: [
          "Which skills should I add to stand out in my field?",
          "How do I demonstrate my technical skills on my profile?",
          "What soft skills are most valued by recruiters?",
          "How can I prove my skills without work experience?",
        ],
      },
      {
        key: "abilities",
        label: "Abilities",
        content: [
          "How do I describe my internships to sound more impressive?",
          "What if I don't have relevant work experience?",
          "How should I present my part-time jobs?",
          "How do I highlight transferable skills from different experiences?",
        ],
      },
      {
        key: "profileOptimization",
        label: "Profile Optimization",
        content: [
          "What keywords should I use for my industry?",
          "How often should I update my profile?",
          "What sections are most important to complete?",
          "How do I make my profile searchable by recruiters?",
        ],
      },
    ],
    danish: [
      {
        key: "general",
        label: "Generelle",
        content: [
          "Hvordan kan jeg gøre min profil mere attraktiv for rekrutteringsfolk?",
          "Hvad skal jeg fremhæve i mit profilresumé?",
          "Hvordan viser jeg mine præstationer effektivt?",
          "Hvilket profilbillede fungerer bedst til professionelle formål?",
        ],
      },
      {
        key: "skills",
        label: "Færdigheder",
        content: [
          "Hvilke færdigheder skal jeg tilføje for at skille mig ud i mit felt?",
          "Hvordan demonstrerer jeg mine tekniske færdigheder på min profil?",
          "Hvilke bløde færdigheder værdsættes mest af rekrutteringsfolk?",
          "Hvordan kan jeg bevise mine færdigheder uden arbejdserfaring?",
        ],
      },
      {
        key: "abilities",
        label: "Evner",
        content: [
          "Hvordan beskriver jeg mine praktikophold for at lyde mere imponerende?",
          "Hvad hvis jeg ikke har relevant arbejdserfaring?",
          "Hvordan skal jeg præsentere mine deltidsjob?",
          "Hvordan fremhæver jeg overførbare færdigheder fra forskellige erfaringer?",
        ],
      },
      {
        key: "profileOptimization",
        label: "Profil Optimering",
        content: [
          "Hvilke nøgleord skal jeg bruge til min branche?",
          "Hvor ofte skal jeg opdatere min profil?",
          "Hvilke sektioner er vigtigst at udfylde?",
          "Hvordan gør jeg min profil søgbar for rekrutteringsfolk?",
        ],
      },
    ],
    spanish: [
      {
        key: "general",
        label: "General",
        content: [
          "¿Cómo puedo hacer mi perfil más atractivo para los reclutadores?",
          "¿Qué debo destacar en mi resumen de perfil?",
          "¿Cómo muestro mis logros de manera efectiva?",
          "¿Qué foto de perfil funciona mejor para propósitos profesionales?",
        ],
      },
      {
        key: "skills",
        label: "Habilidades",
        content: [
          "¿Qué habilidades debo agregar para destacar en mi campo?",
          "¿Cómo demuestro mis habilidades técnicas en mi perfil?",
          "¿Qué habilidades blandas son más valoradas por los reclutadores?",
          "¿Cómo puedo probar mis habilidades sin experiencia laboral?",
        ],
      },
      {
        key: "abilities",
        label: "Capacidades",
        content: [
          "¿Cómo describo mis pasantías para sonar más impresionante?",
          "¿Qué pasa si no tengo experiencia laboral relevante?",
          "¿Cómo debo presentar mis trabajos de medio tiempo?",
          "¿Cómo destaco las habilidades transferibles de diferentes experiencias?",
        ],
      },
      {
        key: "profileOptimization",
        label: "Optimización de Perfil",
        content: [
          "¿Qué palabras clave debo usar para mi industria?",
          "¿Con qué frecuencia debo actualizar mi perfil?",
          "¿Qué secciones son más importantes de completar?",
          "¿Cómo hago que mi perfil sea encontrable por reclutadores?",
        ],
      },
    ],
    french: [
      {
        key: "general",
        label: "Général",
        content: [
          "Comment puis-je rendre mon profil plus attrayant pour les recruteurs?",
          "Que dois-je mettre en avant dans mon résumé de profil?",
          "Comment montrer mes réalisations de manière efficace?",
          "Quelle photo de profil fonctionne le mieux à des fins professionnelles?",
        ],
      },
      {
        key: "skills",
        label: "Compétences",
        content: [
          "Quelles compétences dois-je ajouter pour me démarquer dans mon domaine?",
          "Comment démontrer mes compétences techniques sur mon profil?",
          "Quelles compétences douces sont les plus valorisées par les recruteurs?",
          "Comment puis-je prouver mes compétences sans expérience professionnelle?",
        ],
      },
      {
        key: "abilities",
        label: "Capacités",
        content: [
          "Comment décrire mes stages pour paraître plus impressionnant?",
          "Que faire si je n'ai pas d'expérience professionnelle pertinente?",
          "Comment présenter mes emplois à temps partiel?",
          "Comment mettre en avant les compétences transférables d'expériences différentes?",
        ],
      },
      {
        key: "profileOptimization",
        label: "Optimisation de Profil",
        content: [
          "Quels mots-clés dois-je utiliser pour mon secteur?",
          "À quelle fréquence dois-je mettre à jour mon profil?",
          "Quelles sections sont les plus importantes à compléter?",
          "Comment rendre mon profil trouvable par les recruteurs?",
        ],
      },
    ],
    german: [
      {
        key: "general",
        label: "Allgemein",
        content: [
          "Wie kann ich mein Profil für Recruiter attraktiver gestalten?",
          "Was sollte ich in meiner Profilzusammenfassung hervorheben?",
          "Wie zeige ich meine Erfolge effektiv?",
          "Welches Profilbild funktioniert am besten für berufliche Zwecke?",
        ],
      },
      {
        key: "skills",
        label: "Fähigkeiten",
        content: [
          "Welche Fähigkeiten sollte ich hinzufügen, um in meinem Bereich hervorzustechen?",
          "Wie demonstriere ich meine technischen Fähigkeiten in meinem Profil?",
          "Welche Soft Skills werden von Recruitern am meisten geschätzt?",
          "Wie kann ich meine Fähigkeiten ohne Berufserfahrung beweisen?",
        ],
      },
      {
        key: "abilities",
        label: "Fähigkeiten",
        content: [
          "Wie beschreibe ich meine Praktika, um beeindruckender zu klingen?",
          "Was ist, wenn ich keine relevante Berufserfahrung habe?",
          "Wie sollte ich meine Teilzeitjobs präsentieren?",
          "Wie hebe ich übertragbare Fähigkeiten aus verschiedenen Erfahrungen hervor?",
        ],
      },
      {
        key: "profileOptimization",
        label: "Optimierung",
        content: [
          "Welche Schlüsselwörter sollte ich für meine Branche verwenden?",
          "Wie oft sollte ich mein Profil aktualisieren?",
          "Welche Abschnitte sind am wichtigsten auszufüllen?",
          "Wie mache ich mein Profil für Recruiter auffindbar?",
        ],
      },
    ],
  };

  // Return the questions for the specified language, fallback to English if language not found
  return questionsMap[language] || questionsMap.english;
};

// Define intro text in multiple languages
const getIntroText = (language: string): string => { // typescript usage
  const introTextMap: Record<string, string> = { // typescript usage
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
const getButtonText = (language: string): string => { // typescript usage
  const buttonTextMap: Record<string, string> = { // typescript usage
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
): { chat: string; settings: string } => { // typescript usage
  const navTextMap: Record<string, { chat: string; settings: string }> = { // typescript usage
    english: { chat: "Chat", settings: "Settings" },
    danish: { chat: "Chat", settings: "Indstillinger" },
    spanish: { chat: "Chat", settings: "Configuración" },
    french: { chat: "Chat", settings: "Paramètres" },
    german: { chat: "Chat", settings: "Einstellungen" },
  };

  return navTextMap[language] || navTextMap.english;
};

// typescript usage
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
}: ChatBoxIntroViewProps) { // typescript usage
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
