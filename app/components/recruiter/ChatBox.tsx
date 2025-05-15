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
  children,
}: {
  title?: string;
  avatar?: string;
  placeholder?: string;
  action?: string;
  children?: React.ReactNode;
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
            className="bg-background border-blue/20 fixed right-6 bottom-6 z-100 mx-auto flex min-h-10/12 w-5/6 max-w-lg origin-bottom-right flex-col rounded-xl border p-4 shadow-md lg:p-6"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.2 }}
          >
            {/* Header */}
            <div className="border-blue/20 flex items-center justify-between border-b pb-2 lg:pb-4">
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
              <X
                className="text-foreground hover:text-blue cursor-pointer"
                onClick={toggleChat}
              />
            </div>

            {/* Message area */}
            <div className="no-scrollbar my-2 flex-1 space-y-2 overflow-y-auto lg:my-4">
              {children}
            </div>

            {/* Input Form */}
            <fetcher.Form action={action} method="post">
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
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
