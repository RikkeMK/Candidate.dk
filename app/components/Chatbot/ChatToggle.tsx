import avatarLogo from "/logos/small-logo.svg";

interface ChatToggleProps {
  onOpen: () => void;
  accentColor: string;
  avatar?: string;
}

export default function ChatToggle({
  onOpen,
  accentColor,
  avatar = avatarLogo,
}: ChatToggleProps) {
  return (
    <button
      type="button"
      className="fixed right-6 bottom-6 z-10 flex h-14 w-14 cursor-pointer items-center justify-center rounded-t-full rounded-l-full transition-transform duration-200 hover:scale-110 active:scale-90"
      style={{ backgroundColor: accentColor }}
      onClick={onOpen}
      aria-label="Open chat"
    >
      <img src={avatar} alt="candidate logo small white" className="w-6" />
    </button>
  );
}
