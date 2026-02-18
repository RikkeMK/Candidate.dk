import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useFetcher } from "react-router";
import RecruiterChatMessages, {
  type Candidate,
  type RecruiterChatMessage,
} from "~/components/Chatbot/RecruiterChatMessages";

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  candidates?: Candidate[];
};

interface ChatSectionProps {
  mode: "recruiter" | "candidate";
}

interface ChatResponseData {
  ok?: boolean;
  message?: string | { response?: string; error?: string };
  similarCandidates?: Candidate[];
  errorMessage?: string;
}

export default function ChatSection({ mode }: ChatSectionProps) {
  void mode;
  const fetcher = useFetcher<ChatResponseData>();
  const [inputValue, setInputValue] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const isSubmitting = fetcher.state !== "idle";

  const chatAction =
    mode === "recruiter" ? "/chat-recruiter" : "/chat-candidate";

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
      const assistantText = responseText;
      const candidates = fetcher.data?.similarCandidates || [];
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: assistantText,
          candidates: mode === "recruiter" ? candidates : [],
        },
      ]);
    }
  }, [fetcher.data, mode]);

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

  return (
    <section className="mx-auto my-8 w-full max-w-xl rounded-xl border bg-white p-4 shadow-sm">
      <header className="mb-4">
        <h2 className="text-lg font-semibold">Chat</h2>
        <p className="text-muted-foreground text-sm">
          Ask a question and get a quick response.
        </p>
      </header>

      <div className="mb-4 flex max-h-80 flex-col gap-3 overflow-y-auto">
        {messages.length === 0 && (
          <div className="text-muted-foreground text-sm">
            Start the conversation below.
          </div>
        )}
        {mode === "recruiter" ? (
          <RecruiterChatMessages
            messages={messages.map(
              (message): RecruiterChatMessage => ({
                type: message.role,
                text: message.content,
                candidates: message.candidates,
              }),
            )}
            bookmarkedCandidateIds={[]}
            errorMessage={errorMessage}
            isSubmitting={isSubmitting}
          />
        ) : (
          messages.map((message, index) => (
            <div
              key={`${message.role}-${index}`}
              className={`rounded-lg px-3 py-2 text-sm ${
                message.role === "user"
                  ? "ml-auto bg-blue-100 text-blue-900"
                  : "mr-auto bg-slate-100 text-slate-900"
              }`}
            >
              <p className="text-xs font-semibold tracking-wide uppercase">
                {message.role}
              </p>
              <p>{message.content}</p>
            </div>
          ))
        )}
      </div>

      {errorMessage && mode !== "recruiter" && (
        <div className="mb-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      <fetcher.Form
        className="flex items-center gap-2"
        action={chatAction}
        method="post"
        onSubmit={handleSubmit}
      >
        <input type="hidden" name="history" value={JSON.stringify(messages)} />
        <input
          type="text"
          name="message"
          value={inputValue}
          onChange={(event) => setInputValue(event.target.value)}
          className="flex-1 rounded-md border px-3 py-2 text-sm"
          placeholder="Type your message..."
          disabled={isSubmitting}
          required
        />
        <button
          type="submit"
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Sending..." : "Send"}
        </button>
      </fetcher.Form>
    </section>
  );
}
