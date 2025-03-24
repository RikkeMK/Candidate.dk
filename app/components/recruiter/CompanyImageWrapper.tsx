/**
 * CompanyImage Wrapper component for wrapping the user's companyImage image.
 *
 * @component
 * @param {Object} props - The component's props.
 * @param {ReactNode} props.children - Child components to render within the CompanyImageWrapper.
 * @param {boolean} [props.edit] - Whether the companyImage is in edit mode (optional).
 * @returns {JSX.Element} The CompanyImageWrapper component for displaying the companyImage.
 */

export const CompanyImageWrapper = ({ children, edit = false }) => {
  return (
    <div className="h-14 w-14 flex justify-center items-center object-contain">
      <div className="relative flex aspect-square items-center justify-center">
        {children}
      </div>
    </div>
  );
};
