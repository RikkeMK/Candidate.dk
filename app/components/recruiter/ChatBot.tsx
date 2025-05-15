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
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  }) {
    return (
      <div className="w-full max-w-sm mx-auto p-4 rounded-xl shadow-md bg-gray-50 border border-gray-200 flex flex-col h-[500px]">
        {/* Header */}
        <div className="flex items-center mb-3 border-b pb-2">
          <img src={avatar} alt="Avatar" className="w-6 h-6 rounded-full mr-2" />
          <h2 className="italic text-gray-800 font-medium">{title}</h2>
        </div>
  
        {/* Message area */}
        <div className="flex-1 overflow-y-auto bg-white rounded p-2 space-y-2">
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
            className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring focus:ring-blue-300 bg-white"
          />
          <button
            type="submit"
            className="ml-2 px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
          >
            Send
          </button>
        </div>
      </div>
    );
  }
  