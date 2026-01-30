import { X, MessageCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useState, useEffect } from "react";
import { Button } from "../ui/button";

const NOTIFICATION_KEY = "chat-notification-seen"; // unused variable
const NOTIFICATION_DELAY_MS = 1000;

export default function ChatNotification({
  isVisible = true,
  onDismiss,
  onChatClick,
  isCandidateMode = false,
}: { // typescript usage
  isVisible?: boolean;
  onDismiss?: () => void;
  onChatClick?: () => void;
  isCandidateMode?: boolean;
}) {
  const [isShown, setIsShown] = useState(false);

  useEffect(() => {
    // Check if user has already seen this notification in current session
    const hasSeenNotification = sessionStorage.getItem(
      "chat-notification-seen",
    );

    // Only show for recruiters (not candidate mode)
    if (!hasSeenNotification && isVisible && !isCandidateMode) {
      const timer = setTimeout(() => {
        setIsShown(true);
      }, NOTIFICATION_DELAY_MS);

      return () => clearTimeout(timer);
    }
  }, [isVisible, isCandidateMode]);

  const handleDismiss = () => {
    setIsShown(false);
    sessionStorage.setItem("chat-notification-seen", "true");
    onDismiss?.();
  };

  const handleChatClick = () => {
    handleDismiss();
    onChatClick?.();
  };

  // Don't render anything in candidate mode
  if (isCandidateMode) {
    return null;
  }

  return (
    <AnimatePresence>
      {isShown && (
        <motion.div
          className="fixed right-6 bottom-24 z-[90] max-w-sm"
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 20 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          <div className="relative rounded-lg border bg-white p-4 shadow-lg dark:border-gray-700 dark:bg-gray-800">
            {/* Close button */}
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss notification"
              className="absolute top-2 right-2 rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Content */}
            <div className="pr-6">
              <div className="mb-2 flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-blue-500" />
                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Need help finding candidates?
                </h3>
              </div>

              <p className="mb-3 text-xs leading-relaxed text-gray-600 dark:text-gray-300">
                Chat with our AI assistant to get personalized help finding the
                best candidates for your company. Get instant recommendations
                based on your specific requirements!
              </p>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={handleChatClick}
                  className="flex-1 text-xs"
                >
                  Start Chat
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleDismiss}
                  className="text-xs"
                >
                  Maybe Later
                </Button>
              </div>
            </div>

            {/* Speech bubble arrow pointing down to chat icon */}
            <div className="absolute right-8 -bottom-2 h-4 w-4 rotate-45 transform border-r border-b bg-white dark:border-gray-700 dark:bg-gray-800"></div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
