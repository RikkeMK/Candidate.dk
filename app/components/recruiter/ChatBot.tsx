import { LoaderCircle, Send, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useEffect, useState } from "react";
import { Input } from "../ui/input";
import { useFetcher } from "react-router";

export default function ChatBox({
  title = "Recruiter assistant",
  avatar = "/",
  placeholder = "Write your message...",
  action = "",
}: {
  title?: string;
  avatar?: string;
  placeholder?: string;
  action?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const fetcher = useFetcher();
  const toggleChat = () => setIsOpen(!isOpen);

  useEffect(() => {
    if (fetcher.state === "idle") {
      setInputValue("");
    }
  }, [fetcher.state]);

  return (
    <div className="">
      {/* Chat icon */}
      {!isOpen && (
        <motion.div
          className="bg-blue fixed right-6 bottom-6 z-100 flex h-14 w-14 cursor-pointer items-center justify-center rounded-t-full rounded-l-full"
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

      {/* Chat interface */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed right-6 bottom-6 z-100 mx-auto flex h-[600px] w-5/6 max-w-sm origin-bottom-right flex-col rounded-xl border border-gray-200 bg-gray-50 p-4 shadow-md"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.2 }}
          >
            {/* Header */}
            <div className="mb-3 flex items-center border-b pb-2">
              <div className="flex gap-1">
                <div className="bg-blue flex h-6 w-6 items-center justify-center rounded-full">
                  <img
                    src={avatar}
                    alt="Avatar"
                    className="h-4 w-4 rounded-full"
                  />
                </div>
                <h2 className="font-medium text-gray-800 italic">{title}</h2>
              </div>
              <X
                className="ml-auto cursor-pointer text-gray-500 hover:text-gray-700"
                onClick={toggleChat}
              />
            </div>

            {/* Message area */}
            <div className="flex-1 space-y-2 overflow-y-auto rounded p-2">
              {/* Messages can be rendered outside this component */}
            </div>

            {/* Input */}
            <fetcher.Form action={action} method="post">
              <div className="flex w-full items-center gap-2">
                <div className="flex-1">
                  <Input
                    type="text"
                    name="message"
                    placeholder={placeholder}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    className="w-full"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-blue flex-shrink-0 rounded-full p-2"
                >
                  {fetcher.state === "submitting" ? (
                    <LoaderCircle className="h-4 w-4 animate-spin text-white" />
                  ) : (
                    <Send className="h-4 w-4 text-white" />
                  )}
                </button>
              </div>
            </fetcher.Form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
