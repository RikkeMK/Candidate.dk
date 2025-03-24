import { ChangeCover } from "./ChangeCover";
import { transformImage } from "../../utils/transformImage";
interface CoverProps {
  imageUrl?: string;
  edit?: boolean;
}

export const Cover = ({ imageUrl, edit = false }: CoverProps) => {
  if (edit == true)
    return (
      <>
        {!imageUrl ? (
          <div className="group relative flex h-[176px] items-center justify-center gap-3 bg-zinc-200 dark:bg-zinc-900">
            <div className="absolute inset-0 flex items-center justify-center opacity-100 transition-all hover:opacity-100">
              <ChangeCover to="edit/cover" title="Edit Cover" withBackground />
            </div>
          </div>
        ) : (
          <div className="group relative flex h-[176px] items-center justify-center">
            <div className="absolute inset-0 flex items-center justify-center opacity-100 transition-all hover:opacity-100">
              <ChangeCover to="edit/cover" title="Edit Cover" withBackground />
            </div>
            <img
              className="block h-[176px] w-full object-cover"
              src={transformImage({
                imageUrl,
                transformString: "f_auto,q_auto,c_crop,w_iw,h_352",
              })}
              alt="Cover"
            />
          </div>
        )}
      </>
    );

  return (
    <div>
      {!imageUrl ? (
        <div className="relative flex h-[176px] items-center justify-center bg-zinc-200 dark:bg-zinc-900" />
      ) : (
        <img
          className="block h-[176px] w-full object-cover"
          src={transformImage({
            imageUrl,
            transformString: "f_auto,q_auto,c_crop,w_iw,h_352",
          })}
          alt="Cover"
        />
      )}
    </div>
  );
};
