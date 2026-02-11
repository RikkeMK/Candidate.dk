import { Send, SlidersHorizontal, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useEffect, useRef, useState } from "react";
import avatarLogo from "/logos/small-logo.svg";
import { objectIdToString } from "~/lib/objectId";
import type { ChatMessage } from "~/layouts/appLayout";
import { getTheme } from "~/utils/chatThemes";
import { Input } from "../ui/input";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../ui/accordion";
import ChatIntro from "~/components/Chatbot/ChatIntro";
import ChatNotification from "~/components/Chatbot/ChatNotification";

/*===============================================
=            ChatBox component            =
===============================================*/

type ChatBoxUser = {
  _id: any;
  firstName: string;
  lastName: string;
};

type Filters = {
  seekingJob: string[];
  education: string[];
};

type RecruiterCandidate = {
  _id: string;
  firstName: string;
  lastName: string;
  education: string;
  avatar?: string;
  isBookmarked?: boolean;
  portfolioLink?: string;
  linkedinLink?: string;
  seeking?: string;
  description?: string;
  city?: string;
  fullTime?: { searching: boolean };
  partTime?: { searching: boolean };
  internship?: { searching: boolean; start?: Date; end?: Date };
  score: number;
};

type ChatMode = "candidate" | "recruiter";

type ChatFetcherData = {
  message?: {
    error?: string;
    response?: string;
  };
  similarCandidates?: RecruiterCandidate[];
};

type ChatModeConfig = {
  title: string;
  placeholder: string;
  action: string;
  prompts: string[];
  footerText: string;
  subText?: string;
  showFilters: boolean;
  introBehavior: "always" | "empty";
  introText: (user?: ChatBoxUser) => string;
};

const CHAT_MODE_CONFIG: Record<ChatMode, ChatModeConfig> = {
  candidate: {
    title: "Candidate Coach",
    placeholder: "Type your message...",
    action: "/chat-candidate",
    prompts: [
      "Review my profile and suggest improvements",
      "Help me prepare for an interview",
      "Suggest a strong headline for my profile",
    ],
    footerText: "Ask about your profile, skills, or career direction.",
    showFilters: false,
    introBehavior: "empty",
    introText: () =>
      "👋 Hi! I can help you improve your profile and prepare for internships or jobs. Try one of these to get started:",
  },
  recruiter: {
    title: "Recruiter assistant",
    placeholder: "Write your message...",
    action: "/chat-recruiter",
    prompts: [
      "Find candidates based on my profile description",
      "Find a web developer with passion for coding",
      "What is candidate.dk about?",
    ],
    footerText: "Ask about candidates, roles, or hiring advice.",
    subText: "Try one of these prompts to get started:",
    showFilters: true,
    introBehavior: "always",
    introText: (user) =>
      `👋 Hello ${user?.firstName ?? "there"}! I'm your recruitment assistant. How can I help you find candidates today? I can reply in both English and Danish.`,
  },
};

/*===============================================
=            ChatBox component with props         =
===============================================*/

export default function ChatBox({
  avatar = avatarLogo,
  children,
  mode = "recruiter",
  setMessages,
  bookmarkedCandidateIds = [],
  setErrorMessage,
  messages = [],
  fetcher,
  user,
  filters = { seekingJob: [], education: [] },
  setFilters = () => {},
}: {
  avatar?: string;
  children?: React.ReactNode;
  mode?: ChatMode;
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  bookmarkedCandidateIds?: string[];
  setErrorMessage?: React.Dispatch<React.SetStateAction<string | null>>;
  messages?: ChatMessage[];
  fetcher: ReturnType<typeof import("react-router").useFetcher>;
  user?: ChatBoxUser;
  filters?: Filters;
  setFilters?: React.Dispatch<React.SetStateAction<Filters>>;
}) {
  const lastResponseKeyRef = useRef<string | null>(null);
  const isCandidateMode = mode === "candidate";
  const modeConfig = CHAT_MODE_CONFIG[mode];
  const shouldShowIntro =
    modeConfig.introBehavior === "always" || messages.length === 0;
  const chatFetcher = fetcher as ReturnType<
    typeof import("react-router").useFetcher<ChatFetcherData>
  >;
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const [showNotification, setShowNotification] = useState(true);
  const [isClient, setIsClient] = useState(false);
  const messagesHistoryRef = useRef<
    Array<{ type: "user" | "assistant"; text: string }>
  >([]);

  const currentTheme = getTheme("default-blue");

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    const nextHistory = messages.map((msg) => ({
      type: msg.type,
      text: msg.text,
    }));
    messagesHistoryRef.current = nextHistory;
  }, [messages]);

  const toggleChat = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      // Hide notification when chat is opened
      setShowNotification(false);
    }
  };

  const handleNotificationChatClick = () => {
    setIsOpen(true);
  };

  // Function to scroll to the bottom of the chat container
  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  };

  const submitMessage = (messageText: string) => {
    const trimmedMessage = messageText.trim();
    if (!trimmedMessage) {
      return;
    }

    setInputValue(trimmedMessage);
    setTimeout(() => {
      formRef.current?.requestSubmit();
    }, 0);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedMessage = inputValue.trim();
    if (trimmedMessage === "") {
      return;
    }

    const nextHistory: Array<{ type: "user" | "assistant"; text: string }> = [
      ...messagesHistoryRef.current,
      { type: "user", text: trimmedMessage },
    ];
    messagesHistoryRef.current = nextHistory;

    const formData = new FormData(event.currentTarget);
    formData.set("messagesHistory", JSON.stringify(nextHistory));
    chatFetcher.submit(formData, {
      method: "post",
      action: modeConfig.action,
    });

    setMessages((prevMessages) => [
      ...prevMessages,
      { type: "user", text: trimmedMessage },
    ]);
    setInputValue("");
  };

  useEffect(() => {
    const messageData = chatFetcher.data?.message;
    if (!messageData) {
      return;
    }

    if (messageData.error) {
      const errorKey = `error:${messageData.error}`;
      if (lastResponseKeyRef.current === errorKey) {
        return;
      }
      lastResponseKeyRef.current = errorKey;

      if (isCandidateMode) {
        setMessages((prevMessages) => [
          ...prevMessages,
          {
            type: "assistant",
            text: `Error: ${messageData.error}`,
          },
        ]);
        return;
      }

      if (setErrorMessage && mode === "recruiter") {
        setErrorMessage(messageData.error);
        setTimeout(() => {
          setErrorMessage(null);
        }, 5000);
      }
      return;
    }

    const responseText = messageData.response;
    if (responseText) {
      const candidateIds = (chatFetcher.data?.similarCandidates || [])
        .map((candidate) => objectIdToString(candidate._id))
        .join(",");
      const responseKey = `response:${responseText}:${candidateIds}`;
      if (lastResponseKeyRef.current === responseKey) {
        return;
      }
      lastResponseKeyRef.current = responseKey;

      if (isCandidateMode) {
        setMessages((prevMessages) => [
          ...prevMessages,
          {
            type: "assistant",
            text: responseText,
          },
        ]);
        return;
      }

      setMessages((prevMessages) => [
        ...prevMessages,
        {
          type: "assistant",
          text: responseText,
          candidates: (chatFetcher.data?.similarCandidates || []).map(
            (candidate) => ({
              ...candidate,
              isBookmarked: bookmarkedCandidateIds.includes(
                objectIdToString(candidate._id),
              ),
            }),
          ),
        },
      ]);
    }
  }, [
    chatFetcher.data,
    bookmarkedCandidateIds,
    isCandidateMode,
    mode,
    setErrorMessage,
    setMessages,
  ]);

  useEffect(() => {
    if (mode !== "recruiter" || bookmarkedCandidateIds.length === 0) {
      return;
    }

    setMessages((prevMessages) =>
      prevMessages.map((message) => ({
        ...message,
        candidates: message.candidates?.map(
          (candidate: RecruiterCandidate) => ({
            ...candidate,
            isBookmarked: bookmarkedCandidateIds.includes(
              objectIdToString(candidate._id),
            ),
          }),
        ),
      })),
    );
  }, [bookmarkedCandidateIds, mode, setMessages]);

  // Scroll to the bottom when new messages are added
  useEffect(() => {
    setTimeout(scrollToBottom, 100);
  }, [children]);

  return (
    <div className="">
      {/* Chat Notification */}
      {!isOpen && (
        <ChatNotification
          isVisible={showNotification}
          onDismiss={() => setShowNotification(false)}
          onChatClick={handleNotificationChatClick}
          isCandidateMode={isCandidateMode}
        />
      )}

      {!isOpen && (
        <motion.div
          className="fixed right-6 bottom-6 z-(--z-chat-icon) flex h-14 w-14 cursor-pointer items-center justify-center rounded-t-full rounded-l-full"
          style={{ backgroundColor: currentTheme.colors.accent }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          animate={isOpen ? { opacity: 0 } : { opacity: 1 }}
          onClick={toggleChat}
        >
          <img src={avatar} alt="candidate logo small white" className="w-6" />
        </motion.div>
      )}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed right-6 bottom-6 z-100 mx-auto flex max-h-11/12 min-h-10/12 w-5/6 max-w-lg origin-bottom-right flex-col rounded-xl border p-4 shadow-md lg:p-6"
            style={{
              backgroundColor: currentTheme.colors.primary,
              borderColor: currentTheme.colors.border,
            }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.2 }}
          >
            <div
              className="flex items-center justify-between border-b pb-2 lg:pb-4"
              style={{ borderColor: currentTheme.colors.border }}
            >
              <div className="flex flex-1 items-center gap-1 lg:gap-2">
                <div
                  className="flex h-6 w-6 items-center justify-center rounded-full lg:h-7 lg:w-7"
                  style={{ backgroundColor: currentTheme.colors.accent }}
                >
                  <img
                    src={avatar}
                    alt="Avatar"
                    className="h-4 w-4 rounded-full lg:h-5 lg:w-5"
                  />
                </div>
                <h2
                  className="font-medium italic lg:text-lg"
                  style={{ color: currentTheme.colors.text }}
                >
                  {modeConfig.title}
                </h2>
              </div>
              <X
                className="cursor-pointer"
                style={{ color: currentTheme.colors.text }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = currentTheme.colors.accent;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = currentTheme.colors.text;
                }}
                onClick={toggleChat}
              />
            </div>
            <div
              ref={chatContainerRef}
              className="no-scrollbar my-2 flex-1 space-y-2 overflow-y-auto lg:my-4"
            >
              {modeConfig.showFilters && isClient && (
                <>
                  <div className="sticky top-0 z-10 bg-white pb-px">
                    <RecruiterFilters
                      filters={filters}
                      setFilters={setFilters}
                    />
                  </div>
                  <ChatIntro
                    introText={modeConfig.introText(user)}
                    subText={modeConfig.subText}
                    prompts={modeConfig.prompts}
                    footerText={modeConfig.footerText}
                    onSendPrompt={(prompt) => {
                      submitMessage(prompt);
                    }}
                  />
                </>
              )}
              {isCandidateMode && shouldShowIntro && (
                <ChatIntro
                  introText={modeConfig.introText(user)}
                  prompts={modeConfig.prompts}
                  footerText={modeConfig.footerText}
                  onSendPrompt={(prompt) => {
                    submitMessage(prompt);
                  }}
                />
              )}
              {children}
            </div>
            <chatFetcher.Form
              ref={formRef}
              method="post"
              action={modeConfig.action}
              className="mt-auto"
              onSubmit={handleSubmit}
            >
              <input
                type="hidden"
                name="messagesHistory"
                value={JSON.stringify(
                  messages.map((msg) => ({
                    type: msg.type,
                    text: msg.text,
                  })),
                )}
                readOnly
              />
              <input
                type="hidden"
                name="filters"
                value={JSON.stringify(filters)}
              />
              <input type="hidden" name="language" value="auto" />
              <div className="flex w-full items-center gap-2">
                <div className="flex-1">
                  <Input
                    name="message"
                    className="lg:text-base"
                    placeholder={modeConfig.placeholder}
                    value={inputValue}
                    onChange={(event) => setInputValue(event.target.value)}
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="bg-accent flex items-center justify-center rounded-full p-2 lg:p-3"
                  style={{ backgroundColor: currentTheme.colors.accent }}
                >
                  <Send className="h-4 w-4 text-white" />
                </button>
              </div>
            </chatFetcher.Form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function RecruiterFilters({
  filters,
  setFilters,
}: {
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
}) {
  const toggleSeekingFilter = (jobType: string) => {
    setFilters((prev) => ({
      ...prev,
      seekingJob: prev.seekingJob.includes(jobType)
        ? prev.seekingJob.filter((item) => item !== jobType) // Remove if already selected
        : [...prev.seekingJob, jobType], // Add if not selected
    }));
  };

  const toggleEducationFilter = (education: string) => {
    setFilters((prev) => ({
      ...prev,
      education: prev.education.includes(education)
        ? prev.education.filter((item) => item !== education)
        : [...prev.education, education],
    }));
  };

  const totalFilters = filters.seekingJob.length + filters.education.length;

  return (
    <Accordion
      type="single"
      collapsible
      className="bg-blue/10 mr-auto mb-2 w-10/12 rounded-lg"
    >
      <AccordionItem value="filters">
        <AccordionTrigger className="flex cursor-pointer items-center px-3 py-2 hover:no-underline">
          <div className="flex items-center">
            <SlidersHorizontal className="text-blue mr-2 h-4 w-4" />
            <p>Filters</p>
            {totalFilters > 0 && (
              <p className="bg-blue ml-2 rounded-full px-2 py-1 text-[8px] text-white">
                {totalFilters}
              </p>
            )}
          </div>
        </AccordionTrigger>
        <AccordionContent className="flex flex-col gap-4 px-3">
          <p className="text-muted-foreground text-xs italic">
            Use the filters to narrow down your search for candidates. You can
            filter by jobtype and education.
          </p>
          <div className="">
            <p className="mb-1">Jobtype:</p>
            <div className="flex flex-wrap gap-2">
              <Filterbadge
                title="Full-time"
                isSelected={filters.seekingJob.includes("fullTime")}
                onChange={() => toggleSeekingFilter("fullTime")}
              />
              <Filterbadge
                title="Part-time"
                isSelected={filters.seekingJob.includes("partTime")}
                onChange={() => toggleSeekingFilter("partTime")}
              />
              <Filterbadge
                title="Internship"
                isSelected={filters.seekingJob.includes("internship")}
                onChange={() => toggleSeekingFilter("internship")}
              />
            </div>
          </div>
          <div>
            <p className="mb-1">Education:</p>
            <div className="flex flex-wrap gap-2">
              <Filterbadge
                title="Web Development"
                isSelected={filters.education.includes("Web Development")}
                onChange={() => toggleEducationFilter("Web Development")}
              />
              <Filterbadge
                title="Digital Concept Development"
                isSelected={filters.education.includes(
                  "Digital Concept Development",
                )}
                onChange={() =>
                  toggleEducationFilter("Digital Concept Development")
                }
              />
              <Filterbadge
                title="Multimedia Design"
                isSelected={filters.education.includes("Multimedia Design")}
                onChange={() => toggleEducationFilter("Multimedia Design")}
              />
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

export function Filterbadge({
  title,
  isSelected,
  onChange,
}: {
  title: string;
  isSelected: boolean;
  onChange: () => void;
}) {
  return (
    <label className="cursor-pointer">
      <input
        type="checkbox"
        className="peer hidden"
        checked={isSelected}
        onChange={onChange}
      />
      <span className="peer-checked:bg-blue peer-checked:border-blue border-blue/20 block rounded-full border px-2 py-1 text-xs transition-colors peer-checked:text-white">
        {title}
      </span>
    </label>
  );
}
