import { transformImage } from "../../utils/transformImage";

export const CompanyImage = ({ companyImage }: { companyImage: string }) => {
  return (
    <img
      className="h-full w-full object-cover rounded-full border-2 border-primary-500"
      src={
        transformImage({
          imageUrl: companyImage as string,
        }) ?? "/assets/images/placeholder-user.png"
      }
      alt="Candidate companyImage"
    />
  );
};
