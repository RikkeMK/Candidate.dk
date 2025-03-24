import { transformImage } from "../../../../utils/transformImage";

/**
 * CompanyImage Image component for rendering the company's image.
 *
 * @component
 * @param {Object} props - The component's props.
 * @param {string} props.companyImage - The URL of the company's companyImage .
 * @returns {JSX.Element} The CompanyImageImage component for displaying the company's companyImage.
 */

export const CompanyImage = ({ companyImage }) => {
  return (
    <img
      className="h-full w-full object-cover rounded-full border-2 border-primary-500"
      src={
        transformImage({
          imageUrl: companyImage,
        }) ?? "/assets/images/placeholder-user.png"
      }
      alt="Candidate companyImage"
    />
  );
};
