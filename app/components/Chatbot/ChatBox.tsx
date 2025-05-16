import {
  LoaderCircle,
  Send,
  X,
  MessageCircle,
  Settings as SettingsIconLucide,
  ArrowLeft,
  SendHorizontal,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { Input } from "../ui/input";
import { useFetcher } from "react-router";
import { Badge } from "../ui/badge";
import { cn } from "../../lib/utils";

/*===============================================
=            ChatBox component            =
===============================================*/

/*===============================================
=            Badge categories  (Pre-prompt questions)         =
===============================================*/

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
    key: "abilites",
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

/*===============================================
=          Coach Item - SVG component           =
===============================================*/

const CoachIcon = () => (
  <svg
    width="75"
    height="75"
    viewBox="0 0 75 75"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="h-[50px] w-[50px]"
  >
    <g filter="url(#filter0_d_23_518_chatbox)">
      <path
        d="M10.4218 32.7646C10.1889 18.4071 21.6391 6.57921 35.9966 6.34623L38.1254 6.31169C52.4829 6.07872 64.3108 17.5289 64.5438 31.8864L65.0002 60.0118L36.8748 60.4682C22.5173 60.7012 10.6893 49.251 10.4564 34.8935L10.4218 32.7646Z"
        fill="#242887"
      />
    </g>
    <path
      d="M43.302 42.5258L42.3161 41.5714C41.3728 42.7329 40.3965 43.7323 39.7906 44.3242C39.7295 44.3837 39.6709 44.4406 39.6179 44.4918C39.608 44.5012 39.5996 44.5092 39.5901 44.5182C39.5403 44.5661 39.4939 44.61 39.4525 44.6496C39.4384 44.663 39.4254 44.6753 39.4121 44.6877C39.3801 44.7178 39.3506 44.7454 39.3253 44.769C39.3155 44.778 39.3049 44.7882 39.2958 44.7962C39.2663 44.8238 39.2396 44.8481 39.2224 44.8641C38.9395 45.1483 38.5623 45.3084 38.158 45.315C37.7387 45.3218 37.341 45.1639 37.0381 44.8706L36.9019 44.7387C36.8236 44.663 36.7549 44.581 36.6954 44.4942L36.1825 44.9091L36.1781 44.9046C35.9134 45.1185 35.5859 45.2376 35.2382 45.2433C34.819 45.2501 34.4213 45.0921 34.118 44.7985L34.0405 44.7235C33.922 44.6088 33.8236 44.4788 33.7475 44.3377C33.6927 44.3443 33.6371 44.3484 33.5811 44.3493C33.1618 44.3562 32.7641 44.1982 32.4609 43.9046L32.3225 43.7706C31.9522 43.4122 31.7458 42.846 31.9271 42.2396C31.8262 42.1785 31.7313 42.1055 31.6443 42.021C31.3461 41.7323 31.1755 41.3464 31.1641 40.9343C31.1523 40.5158 31.3053 40.1207 31.5926 39.8239L32.6707 38.7013L33.4594 37.88C33.3769 37.8931 33.2918 37.9016 33.2051 37.903C33.0072 37.9062 32.8209 37.8711 32.6497 37.8029C32.5693 37.7707 32.4927 37.7313 32.4199 37.6847C32.3471 37.6374 32.2781 37.5832 32.2139 37.5211L32.198 37.5057C31.5842 36.9115 31.5499 35.9588 32.1193 35.3373L32.1803 35.2707L32.2561 35.2213L33.7111 34.2751L35.5988 33.0476C35.6936 32.9573 35.7994 32.8796 35.9142 32.8164C36.373 32.4495 36.8682 32.1583 37.3928 31.939C37.582 31.86 37.7752 31.7909 37.9718 31.7306C37.9857 31.7265 37.9995 31.7227 38.0134 31.7189C38.2068 31.6612 38.4032 31.6116 38.6041 31.5738C38.7921 31.5383 39.2323 31.4548 39.8167 31.4453C40.0202 31.442 40.2197 31.4513 40.4172 31.467C40.4625 31.4705 40.5076 31.4755 40.5526 31.4798C40.7358 31.4985 40.9167 31.5231 41.0934 31.558C41.1038 31.56 41.1145 31.5612 41.1249 31.5636C41.5385 31.6474 41.9339 31.7744 42.3058 31.9431C42.6216 32.0863 42.9225 32.2562 43.2007 32.4592C43.3148 32.5426 43.5024 32.6804 43.7149 32.8756L46.6257 29.8438C45.5763 28.9279 44.3671 28.2118 43 27.6962C41.6322 27.181 40.0966 26.937 38.3927 26.9646C36.7502 26.9913 35.2381 27.3 33.8583 27.8902C32.4781 28.481 31.2735 29.2816 30.2454 30.2922C29.2165 31.3028 28.4298 32.4874 27.8837 33.845C27.3376 35.2034 27.0776 36.6733 27.1033 38.2549C27.1293 39.8575 27.4425 41.3335 28.0424 42.6828C28.6424 44.0326 29.4727 45.2006 30.5336 46.1876C31.5945 47.1743 32.8291 47.941 34.2381 48.4859C35.6467 49.0308 37.1723 49.2906 38.8155 49.2639C40.6 49.235 42.1526 48.9405 43.4726 48.3817C44.7923 47.8228 45.9716 47.0683 47.0114 46.1178L43.3013 42.5262L43.302 42.5258Z"
      fill="#F8FAFC"
    />
    <path
      d="M44.0322 34.5808C43.6733 33.7575 43.0422 33.2859 42.7485 33.0714C41.0984 31.8674 39.1615 32.2344 38.7327 32.3159C37.6238 32.5262 36.8208 33.0395 36.319 33.4507C36.2234 33.4957 36.1378 33.5588 36.0663 33.6363L32.6834 35.8363C32.381 36.1664 32.4022 36.6835 32.7319 37.0024L32.7478 37.0178C33.0837 37.3429 33.5664 37.155 33.9307 37.0125L35.5457 36.3262C35.7048 36.2587 35.8421 36.458 35.7225 36.5826L31.9434 40.6755C31.8752 40.9559 31.9559 41.2673 32.1816 41.4859C32.3845 41.6823 32.6575 41.757 32.9125 41.7147C33.2387 41.381 33.5646 41.0447 33.8875 40.7061C34.7768 39.773 35.6638 38.8078 36.5239 37.8381L36.657 37.9565L36.7902 38.0749C35.9273 39.0475 35.0375 40.0155 34.1454 40.9519C33.6454 41.4764 33.1382 41.9964 32.6339 42.5049C32.5807 42.7828 32.6629 43.0369 32.8549 43.2231L32.9923 43.356C33.197 43.5542 33.4735 43.6289 33.7303 43.5844L38.0154 39.0111L38.1454 39.1331L38.2754 39.2551L34.3047 43.4927C34.2862 43.7348 34.3698 43.9849 34.5603 44.1697L34.6375 44.2444C34.9734 44.5696 35.5029 44.5671 35.8204 44.2392L35.7495 44.3123L35.7794 44.2883L39.9829 39.8026L40.2433 40.0462L37.1844 43.3105C37.0857 43.6063 37.158 43.9489 37.4018 44.185L37.537 44.3158C37.8728 44.6409 38.4024 44.6384 38.7198 44.3105C39.042 44.036 43.3673 40.0034 44.1127 37.0349C44.2376 36.5375 44.4741 35.5957 44.0315 34.5805L44.0322 34.5808Z"
      fill="#F8FAFC"
    />
    <defs>
      <filter
        id="filter0_d_23_518_chatbox"
        x="0.418457"
        y="0.308197"
        width="74.5818"
        height="74.1635"
        filterUnits="userSpaceOnUse"
        colorInterpolationFilters="sRGB"
      >
        <feFlood floodOpacity="0" result="BackgroundImageFix" />
        <feColorMatrix
          in="SourceAlpha"
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          result="hardAlpha"
        />
        <feOffset dy="4" />
        <feGaussianBlur stdDeviation="5" />
        <feComposite in2="hardAlpha" operator="out" />
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"
        />
        <feBlend
          mode="normal"
          in2="BackgroundImageFix"
          result="effect1_dropShadow_23_518_chatbox"
        />
        <feBlend
          mode="normal"
          in="SourceGraphic"
          in2="effect1_dropShadow_23_518_chatbox"
          result="shape"
        />
      </filter>
    </defs>
  </svg>
);

/*===============================================
=            ChatBox component with props         =
===============================================*/

export default function ChatBox({
  title = "Recruiter assistant",
  avatar = "logos/small-logo.svg",
  placeholder = "Write your message...",
  action,
  children,
  isCandidateMode = false,
}: {
  title?: string;
  avatar?: string;
  placeholder?: string;
  action?: string;
  children?: React.ReactNode;
  isCandidateMode?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const fetcher = useFetcher();

  const [currentView, setCurrentView] = useState<"intro" | "chat" | "settings">(
    "chat",
  );
  const [activeBadgeCategory, setActiveBadgeCategory] = useState<string>(
    badgeCategories[0].key,
  );

  const toggleChat = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      if (isCandidateMode) {
        setCurrentView("intro");
      } else {
        setCurrentView("chat");
      }
    }
  };

  useEffect(() => {
    if (fetcher.state === "idle") {
      // setInputValue(""); // Commenting out for now, as handleQuestionClick sets it.
      // If this is desired for normal chat submissions, it can be kept.
      // For now, question clicks will persist input until submitted.
    }
  }, [fetcher.state]);

  const handleChatWithCoachClick = () => setCurrentView("chat");
  const handleBadgeClick = (categoryKey: string) =>
    setActiveBadgeCategory(categoryKey);

  const handleQuestionClick = (question: string) => {
    setInputValue(question);
    setCurrentView("chat");
  };

  const handleBottomNavClick = (view: "chat" | "settings") =>
    setCurrentView(view);

  return (
    <div className="">
      {!isOpen && (
        <motion.div
          className="bg-blue fixed right-6 bottom-6 z-[var(--z-chat-icon)] flex h-14 w-14 cursor-pointer items-center justify-center rounded-t-full rounded-l-full"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          animate={isOpen ? { opacity: 0 } : { opacity: 1 }}
          onClick={toggleChat}
        >
          <img
            src="logos/small-logo.svg"
            alt="candidate logo small white"
            className="w-6"
          />
        </motion.div>
      )}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="bg-background border-blue/20 fixed right-6 bottom-6 z-100 mx-auto flex min-h-10/12 w-5/6 max-w-lg origin-bottom-right flex-col rounded-xl border p-4 shadow-md lg:p-6"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.2 }}
          >
            <div className="border-blue/20 flex items-center justify-between border-b pb-2 lg:pb-4">
              {currentView === "intro" ? (
                <div className="flex items-center gap-2">
                  <CoachIcon />
                  <div>
                    <p className="text-md text-foreground leading-tight font-medium lg:text-lg">
                      Chat with
                    </p>
                    <p className="text-md text-foreground leading-tight font-medium lg:text-lg">
                      Candidate Coach
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-1 lg:gap-2">
                  <div className="bg-blue flex h-6 w-6 items-center justify-center rounded-full lg:h-7 lg:w-7">
                    <img
                      src={avatar}
                      alt="Avatar"
                      className="h-4 w-4 rounded-full lg:h-5 lg:w-5"
                    />
                  </div>
                  <h2 className="text-foreground font-medium italic lg:text-lg">
                    {title}
                  </h2>
                </div>
              )}
              <X
                className="text-foreground hover:text-blue cursor-pointer"
                onClick={toggleChat}
              />
            </div>

            {currentView === "intro" && (
              <div className="flex flex-1 flex-col overflow-hidden">
                <div className="flex-grow overflow-y-auto py-3 pr-1">
                  <div className="mb-4 rounded-lg bg-[#242887] p-4 text-left text-white shadow-sm">
                    <p className="text-md mb-3 text-center leading-relaxed font-normal sm:text-sm">
                      As a career coach, I can optimize your profile, provide
                      personal career guidance, and create value in your job
                      search.
                    </p>
                    <button
                      onClick={handleChatWithCoachClick}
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
                          activeBadgeCategory === category.key
                            ? "default"
                            : "outline"
                        }
                        className={cn(
                          "cursor-pointer px-3 py-1 text-[11px] whitespace-nowrap shadow-sm transition-colors sm:text-xs",
                          activeBadgeCategory === category.key
                            ? "bg-[#242887] text-white hover:bg-[#1c2065]"
                            : "border-gray-300 bg-white text-gray-600 hover:bg-gray-100",
                        )}
                        onClick={() => handleBadgeClick(category.key)}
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
                          onClick={() => handleQuestionClick(item)}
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
                      onClick={() => handleBottomNavClick("chat")}
                      className="flex flex-1 flex-col items-center justify-center gap-0.5 rounded-md p-1.5 text-white transition-colors duration-150 hover:bg-white/10 sm:p-2"
                    >
                      <MessageCircle className="h-7 w-7" />
                      <span className="mt-0.5 text-[10px] font-medium sm:text-xs">
                        Chat
                      </span>
                    </button>
                    <button
                      onClick={() => handleBottomNavClick("settings")}
                      className="flex flex-1 flex-col items-center justify-center gap-0.5 rounded-md p-1.5 text-white transition-colors duration-150 hover:bg-white/10 sm:p-2"
                    >
                      <SettingsIconLucide className="h-7 w-7" />
                      <span className="mt-0.5 text-[10px] font-medium sm:text-xs">
                        Settings
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {currentView === "chat" && (
              <>
                <div className="no-scrollbar my-2 flex-1 space-y-2 overflow-y-auto lg:my-4">
                  {children}
                </div>

                <fetcher.Form action={action} method="post" className="mt-auto">
                  <div className="flex w-full items-center gap-2">
                    <div className="flex-1">
                      <Input
                        className="lg:h-10"
                        type="text"
                        name="message"
                        placeholder={placeholder}
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        required
                        autoComplete="off"
                      />
                    </div>
                    <button
                      type="submit"
                      className="bg-blue flex items-center justify-center rounded-full p-2 lg:p-3"
                    >
                      {fetcher.state === "submitting" ? (
                        <LoaderCircle className="h-4 w-4 animate-spin text-white" />
                      ) : (
                        <Send className="h-4 w-4 text-white" />
                      )}
                    </button>
                  </div>
                </fetcher.Form>
              </>
            )}

            {currentView === "settings" && (
              <div className="flex flex-1 flex-col py-3">
                <div className="mb-3 flex items-center border-b border-gray-200 pb-2">
                  <button
                    onClick={() =>
                      setCurrentView(isCandidateMode ? "intro" : "chat")
                    }
                    className="mr-2 rounded-md p-1 text-gray-600 hover:bg-gray-200"
                    aria-label="Back"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                  <p className="text-md text-foreground flex-grow text-center font-semibold lg:text-lg">
                    Settings
                  </p>
                  <div className="w-7"></div>
                </div>
                <div className="mt-2 flex-grow text-center text-sm text-gray-600">
                  Settings content will go here.
                </div>
                <div className="mt-auto w-full rounded-lg bg-[#242887] p-0.5 sm:p-1">
                  <div className="flex w-full justify-evenly">
                    <button
                      onClick={() => handleBottomNavClick("chat")}
                      className="flex flex-1 flex-col items-center justify-center gap-0.5 rounded-md p-1.5 text-white transition-colors duration-150 hover:bg-white/10 sm:p-2"
                    >
                      <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5" />
                      <span className="mt-0.5 text-[10px] font-medium sm:text-xs">
                        Chat
                      </span>
                    </button>
                    <button
                      onClick={() => {
                        /* Potentially stay on settings or go to intro */
                      }}
                      className="flex flex-1 flex-col items-center justify-center gap-0.5 rounded-md bg-white/5 p-1.5 text-white transition-colors duration-150 hover:bg-white/10 sm:p-2"
                    >
                      <SettingsIconLucide className="h-4 w-4 sm:h-5 sm:w-5" />
                      <span className="mt-0.5 text-[10px] font-medium sm:text-xs">
                        Settings
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
