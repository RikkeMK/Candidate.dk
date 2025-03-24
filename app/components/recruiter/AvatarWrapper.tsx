/**
 * AvatarWrapper component for wrapping the user's avatar image.
 *
 * @component
 * @param {Object} props - The component's props.
 * @param {ReactNode} props.children - Child components to render within the AvatarWrapper.
 * @param {boolean} [props.edit] - Whether the avatar is in edit mode (optional).
 * @returns {JSX.Element} The AvatarWrapper component for displaying the avatar.
 */

export const AvatarWrapper = ({ children, edit = false }) => {
  return (
    <div className="group absolute -top-20 left-1/2 -translate-x-1/2 transform">
      <div className="relative flex h-40 w-40 items-center justify-center rounded-full bg-secondary">
        {children}
      </div>
    </div>
  );
};
