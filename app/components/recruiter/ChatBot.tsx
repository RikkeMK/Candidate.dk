import { Button } from "../ui/button";

// src/components/ChatBox.jsx
export default function ChatBox({
  title = "Recruiter assistant",
  avatar = "/",
  placeholder = "Write your message...",
  value = "",
  onChange,
}: {
  title?: string;
  avatar?: string;
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div className="">
      {/* Chat icon */}
      <div className="bg-blue fixed right-6 bottom-6 z-100 flex h-14 w-14 cursor-pointer items-center justify-center rounded-t-full rounded-l-full">
        <img
          src="logos/small-logo.svg"
          alt="candidate logo small white"
          className="w-6"
        />
      </div>

      {/* Chat interface */}
      <div className="mx-auto hidden h-[500px] w-full max-w-sm flex-col rounded-xl border border-gray-200 bg-gray-50 p-4 shadow-md">
        {/* Header */}
        <div className="mb-3 flex items-center border-b pb-2">
          <img
            src={avatar}
            alt="Avatar"
            className="mr-2 h-6 w-6 rounded-full"
          />
          <h2 className="font-medium text-gray-800 italic">{title}</h2>
        </div>

        {/* Message area */}
        <div className="flex-1 space-y-2 overflow-y-auto rounded bg-white p-2">
          {/* Messages can be rendered outside this component */}
        </div>

        {/* Input */}
        <div className="mt-3 flex">
          <input
            type="text"
            name="message"
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            className="w-full rounded border border-gray-300 bg-white px-4 py-2 focus:ring focus:ring-blue-300 focus:outline-none"
          />
          <button
            type="submit"
            className="ml-2 rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
