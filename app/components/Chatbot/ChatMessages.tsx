// ChatMessages.tsx
import { useState, useEffect, useRef } from "react";
import { useFetcher } from "react-router";
import { LoaderCircle } from "lucide-react";

export function ChatMessages() {
  const [messages, setMessages] = useState<
    Array<{ role: string; content: string }>
  >([
    {
      role: "assistant",
      content:
        "Hello! I'm your Candidate Coach. How can I help with your profile today?",
    },
  ]);
  const fetcher = useFetcher();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Handle form submission to add user message
  useEffect(() => {
    if (fetcher.formData) {
      const userMessage = fetcher.formData.get("message") as string;
      if (userMessage) {
        setMessages((prevMessages) => [
          ...prevMessages,
          { role: "user", content: userMessage },
        ]);
      }
    }
  }, [fetcher.formData]);

  // Handle fetcher responses
  useEffect(() => {
    if (fetcher.data && fetcher.state === "idle") {
      if (fetcher.data.response) {
        // Add assistant's response to messages
        setMessages((prevMessages) => [
          ...prevMessages,
          { role: "assistant", content: fetcher.data.response },
        ]);
      }
    }
  }, [fetcher.data, fetcher.state]);

  return (
    <>
      {messages.map((message, index) => (
        <div
          key={index}
          className={`flex ${message.role === "user" ? "justify-end" : "justify-start"} mb-2`}
        >
          <div
            className={`max-w-[75%] rounded-lg p-3 break-words ${
              message.role === "user"
                ? "bg-blue text-white"
                : "bg-gray-100 text-gray-800"
            }`}
          >
            {message.content}
          </div>
        </div>
      ))}

      {/* Show loading indicator when fetching */}
      {fetcher.state === "submitting" && (
        <div className="mb-2 flex justify-start">
          <div className="rounded-lg bg-gray-100 p-3">
            <LoaderCircle className="h-5 w-5 animate-spin text-gray-400" />
          </div>
        </div>
      )}

      {/* Element for auto-scrolling */}
      <div ref={messagesEndRef} />
    </>
  );
}
