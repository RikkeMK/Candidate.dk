import Markdown from "react-markdown";
import { LoaderCircle, OctagonAlert } from "lucide-react";

type ChatMessage = {
  type: "user" | "assistant";
  text: string;
};
export default function CandidateChatMessages({
  messages,
  errorMessage,
  isLoading,
}: {
  messages: ChatMessage[];
  errorMessage: string | null;
  isLoading: boolean;
}) {
  return (
    <>
      {messages.map((message: ChatMessage, index: number) =>
        message.type === "user" ? (
          <div
            key={`msg-user-${index}`}
            className="bg-blue mb-3 ml-auto w-fit max-w-10/12 rounded-lg p-3 text-white"
          >
            <p className="text-sm">{message.text}</p>
          </div>
        ) : (
          <div
            key={`msg-assistant-${index}`}
            className="bg-blue/10 mr-auto mb-3 w-10/12 rounded-lg p-3 [&>h1]:mt-4 [&>h1]:mb-3 [&>h1]:text-lg [&>h1]:font-bold [&>h1]:text-gray-900 [&>h1:first-child]:mt-0 [&>h2]:mt-3 [&>h2]:mb-2 [&>h2]:text-base [&>h2]:font-semibold [&>h2]:text-gray-800 [&>li]:text-sm [&>li]:leading-relaxed [&>ol]:mb-3 [&>ol]:ml-4 [&>ol]:list-decimal [&>ol]:space-y-2 [&>ol]:text-sm [&>ol]:text-gray-700 [&>p]:mb-3 [&>p]:text-sm [&>p]:leading-relaxed [&>p]:text-gray-700 [&>strong]:font-semibold [&>strong]:text-gray-900 [&>ul]:mb-3 [&>ul]:ml-4 [&>ul]:list-disc [&>ul]:space-y-1 [&>ul]:text-sm [&>ul]:text-gray-700"
          >
            <Markdown>{message.text}</Markdown>
          </div>
        ),
      )}
      {isLoading && (
        <div className="bg-blue/10 mr-auto mb-3 flex w-10/12 items-center gap-2 rounded-lg p-3">
          <LoaderCircle className="h-4 w-4 animate-spin text-gray-500" />
          <span className="text-sm text-gray-500">Thinking...</span>
        </div>
      )}
      {errorMessage && (
        <div className="text-red mb-3 w-10/12 rounded-lg border border-rose-700 bg-rose-500 p-3">
          <div className="flex items-center gap-2">
            <OctagonAlert className="h-6 w-6 text-white" />
            <p className="text-sm text-white">{errorMessage}</p>
          </div>
        </div>
      )}
    </>
  );
}
