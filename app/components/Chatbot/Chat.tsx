import { Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useFetcher } from "react-router";
import CandidateChatMessages from "~/components/Chatbot/CandidateChatMessages";
import ChatIntro from "~/components/Chatbot/ChatIntro";
import RecruiterChatMessages, {
  type Candidate,
  type RecruiterChatMessage,
} from "~/components/Chatbot/RecruiterChatMessages";
import ChatShell from "~/components/Chatbot/ChatShell";
import ChatToggle from "~/components/Chatbot/ChatToggle";
import { Input } from "../ui/input";

type ChatMode = "recruiter" | "candidate";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  candidates?: Candidate[];
};

type ChatResponseData = {
  ok?: boolean;
  message?: string | { response?: string; error?: string };
  similarCandidates?: Candidate[];
  errorMessage?: string;
};

type ChatModeConfig = {
  title: string;
  placeholder: string;
  action: string;
};

const CHAT_MODE_CONFIG: Record<ChatMode, ChatModeConfig> = {
  candidate: {
    title: "Candidate Coach",
    placeholder: "Type your message...",
    action: "/chat-candidate",
  },
  recruiter: {
    title: "Recruiter assistant",
    placeholder: "Write your message...",
    action: "/chat-recruiter",
  },
};

interface ChatProps {
  mode: ChatMode;
}

export default function Chat({ mode }: ChatProps) {
  const fetcher = useFetcher<ChatResponseData>();
  const [inputValue, setInputValue] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const modeConfig = CHAT_MODE_CONFIG[mode];
  const isSubmitting = fetcher.state !== "idle";
  const currentTheme = {
    colors: {
      primary: "#ffffff",
      secondary: "#f8fafc",
      accent: "#242887",
      text: "#1e293b",
      muted: "#64748b",
      border: "#e2e8f0",
      hover: "#f1f5f9",
    },
  };

  useEffect(() => {
    if (!fetcher.data) {
      return;
    }

    if (fetcher.data.errorMessage) {
      setErrorMessage(fetcher.data.errorMessage);
      return;
    }

    const messagePayload = fetcher.data.message;
    const responseText =
      typeof messagePayload === "string"
        ? messagePayload
        : messagePayload?.response;
    const responseError =
      typeof messagePayload === "string" ? undefined : messagePayload?.error;

    if (responseError) {
      setErrorMessage(responseError);
      return;
    }

    if (responseText) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: responseText,
          candidates:
            mode === "recruiter" ? (fetcher.data?.similarCandidates ?? []) : [],
        },
      ]);
    }
  }, [fetcher.data, mode]);

  useEffect(() => {
    if (!chatContainerRef.current) {
      return;
    }

    chatContainerRef.current.scrollTo({
      top: chatContainerRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isSubmitting]);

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

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    const nextMessage = inputValue.trim();
    if (!nextMessage) {
      event.preventDefault();
      return;
    }

    setErrorMessage(null);
    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: nextMessage,
      },
    ]);
    setInputValue("");
  };

  const recruiterMessages: RecruiterChatMessage[] = messages.map((message) => ({
    type: message.role,
    text: message.content,
    candidates: message.candidates,
  }));

  return (
    <div>
      {!isOpen && (
        <ChatToggle
          onOpen={() => setIsOpen(true)}
          accentColor={currentTheme.colors.accent}
        />
      )}

      {isOpen && (
        <ChatShell
          title={modeConfig.title}
          theme={currentTheme}
          onClose={() => setIsOpen(false)}
          chatContainerRef={chatContainerRef}
          footer={
            <fetcher.Form
              ref={formRef}
              className="mt-auto"
              action={modeConfig.action}
              method="post"
              onSubmit={handleSubmit}
            >
              <input
                type="hidden"
                name="history"
                value={JSON.stringify(messages)}
              />
              <div className="flex w-full items-center gap-2">
                <div className="flex-1">
                  <Input
                    type="text"
                    name="message"
                    value={inputValue}
                    onChange={(event) => setInputValue(event.target.value)}
                    className="lg:text-base"
                    placeholder={modeConfig.placeholder}
                    disabled={isSubmitting}
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="bg-accent flex items-center justify-center rounded-full p-2 lg:p-3"
                  style={{ backgroundColor: currentTheme.colors.accent }}
                  disabled={isSubmitting}
                >
                  <Send className="h-4 w-4 text-white" />
                </button>
              </div>
            </fetcher.Form>
          }
        >
          <ChatIntro
            mode={mode}
            messagesCount={messages.length}
            onSendPrompt={submitMessage}
          />

          {mode === "recruiter" ? (
            <RecruiterChatMessages
              messages={recruiterMessages}
              bookmarkedCandidateIds={[]}
              errorMessage={errorMessage}
              isSubmitting={isSubmitting}
            />
          ) : (
            <>
              <CandidateChatMessages
                messages={messages.map((message) => ({
                  type: message.role,
                  text: message.content,
                  candidates: message.candidates,
                }))}
                isLoading={isSubmitting}
              />
              {errorMessage && (
                <div className="mb-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {errorMessage}
                </div>
              )}
            </>
          )}
        </ChatShell>
      )}
    </div>
  );
}
