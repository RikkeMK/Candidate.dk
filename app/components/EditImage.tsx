import { useNavigate, Form, useActionData } from "react-router";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogFooter,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { useRef, useState } from "react";
import { ImageIcon, UserIcon, Trash } from "lucide-react";

interface EditImageProps {
  currentImage?: string | null;
  redirectPath: string;
  imageType: "avatar" | "cover";
}

export default function EditImage({
  currentImage,
  redirectPath,
  imageType,
}: EditImageProps) {
  const navigate = useNavigate();
  const [fileName, setFileName] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const deleteFormRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewRequestIdRef = useRef(0);
  const actionData = useActionData<{ errors?: { message?: string } }>();
  const displayedImage = previewUrl ?? currentImage ?? null;
  const deleteIntent = previewUrl
    ? "clear-preview"
    : currentImage
      ? "delete-current-image"
      : "none";

  const clearSelectedPreview = () => {
    previewRequestIdRef.current += 1;
    setPreviewUrl(null);
    setFileName(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) {
      const file = e.target.files[0];
      const requestId = ++previewRequestIdRef.current;
      setFileName(file.name);

      const fileReader = new FileReader();
      fileReader.onload = () => {
        if (previewRequestIdRef.current !== requestId) {
          return;
        }

        setPreviewUrl(
          typeof fileReader.result === "string" ? fileReader.result : null,
        );
      };
      fileReader.onerror = () => {
        if (previewRequestIdRef.current !== requestId) {
          return;
        }

        setPreviewUrl(null);
      };
      fileReader.readAsDataURL(file);
      return;
    }

    clearSelectedPreview();
  };

  const isAvatar = imageType === "avatar";
  const title = isAvatar ? "Profile picture" : "Cover image";
  const inputId = isAvatar ? "avatar-upload" : "cover-upload";
  const inputName = isAvatar ? "avatar" : "cover";
  const uploadButtonText = isAvatar
    ? "Upload profile picture"
    : "Upload cover image";
  const updateButtonText = isAvatar
    ? "Update profile picture"
    : "Update cover image";

  return (
    <Dialog open onOpenChange={(open) => !open && navigate(redirectPath)}>
      <DialogContent
        className={isAvatar ? "sm:max-w-[600px]" : "sm:max-w-[500px]"}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        <div className={isAvatar ? "mb-6 flex justify-center" : "mb-6"}>
          <div className="relative">
            <div
              className={
                isAvatar
                  ? "relative h-48 w-48 overflow-hidden rounded-full border-2 border-dashed border-gray-300 bg-gray-50"
                  : "relative h-40 w-full overflow-hidden rounded-lg border-2 border-dashed border-gray-300 bg-gray-50"
              }
            >
              {displayedImage ? (
                <img
                  src={displayedImage}
                  alt={isAvatar ? "Current avatar" : "Current cover"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  {isAvatar ? (
                    <UserIcon className="h-16 w-16 text-gray-400" />
                  ) : (
                    <ImageIcon className="h-16 w-16 text-gray-400" />
                  )}
                </div>
              )}
            </div>
            {displayedImage && (
              <div className="absolute top-2 right-2">
                {deleteIntent === "clear-preview" ? (
                  <button
                    type="button"
                    onClick={clearSelectedPreview}
                    className="cursor-pointer rounded-full bg-white p-2 shadow-md hover:bg-gray-100"
                    title="Remove selected image"
                  >
                    <Trash className="h-5 w-5 text-red-500" />
                  </button>
                ) : deleteIntent === "delete-current-image" ? (
                  <>
                    <Form ref={deleteFormRef} method="post" className="hidden">
                      <input type="hidden" name="action" value="remove" />
                    </Form>
                    <Dialog
                      open={showDeleteConfirm}
                      onOpenChange={setShowDeleteConfirm}
                    >
                      <DialogTrigger asChild>
                        <button
                          type="button"
                          className="cursor-pointer rounded-full bg-white p-2 shadow-md hover:bg-gray-100"
                          title="Delete image"
                        >
                          <Trash className="h-5 w-5 text-red-500" />
                        </button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Delete image</DialogTitle>
                        </DialogHeader>
                        <p>
                          Are you sure you want to delete this{" "}
                          {isAvatar ? "profile picture" : "cover image"}?
                        </p>
                        <DialogFooter>
                          <DialogClose asChild>
                            <Button variant="outline">Cancel</Button>
                          </DialogClose>
                          <Button
                            variant="destructive"
                            onClick={() => deleteFormRef.current?.submit()}
                          >
                            Delete
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </>
                ) : null}
              </div>
            )}
          </div>
        </div>

        {currentImage ? (
          <div>
            <Form method="post" encType="multipart/form-data">
              <div className="space-y-4">
                <p className="mb-2 font-medium">Choose a new image file</p>
                <div className="rounded-md border border-gray-200 p-0">
                  <label
                    htmlFor={inputId}
                    className="flex w-full cursor-pointer items-center overflow-hidden"
                  >
                    <div className="border-r border-gray-200 px-4 py-2">
                      <span className="text-sm font-medium">Choose file</span>
                    </div>
                    <div className="overflow-hidden px-4 py-2 text-sm text-ellipsis whitespace-nowrap text-gray-500">
                      {fileName || "No file chosen"}
                    </div>
                    <Input
                      ref={fileInputRef}
                      type="file"
                      id={inputId}
                      name={inputName}
                      accept=".jpg, .jpeg, .png, .webp"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                  </label>
                </div>

                {actionData?.errors?.message && (
                  <div className="text-sm text-red-500">
                    {actionData.errors.message}
                  </div>
                )}

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate(redirectPath)}
                  >
                    Cancel
                  </Button>

                  <Button type="submit">{updateButtonText}</Button>
                </div>
              </div>
            </Form>
          </div>
        ) : (
          <Form method="post" encType="multipart/form-data">
            <div className="space-y-6">
              <div className="mb-4">
                <p className="mb-2 font-medium">Choose an image file</p>
                <div className="rounded-md border border-gray-200 p-0">
                  <label
                    htmlFor={inputId}
                    className="flex w-full cursor-pointer items-center overflow-hidden"
                  >
                    <div className="border-r border-gray-200 px-4 py-2">
                      <span className="text-sm font-medium">Choose file</span>
                    </div>
                    <div className="overflow-hidden px-4 py-2 text-sm text-ellipsis whitespace-nowrap text-gray-500">
                      {fileName || "No file chosen"}
                    </div>
                    <Input
                      ref={fileInputRef}
                      type="file"
                      id={inputId}
                      name={inputName}
                      accept=".jpg, .jpeg, .png, .webp"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                  </label>

                  <label></label>
                </div>
              </div>

              {actionData?.errors?.message && (
                <div className="text-sm text-red-500">
                  {actionData.errors.message}
                </div>
              )}

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(redirectPath)}
                >
                  Cancel
                </Button>
                <Button type="submit">{uploadButtonText}</Button>
              </div>
            </div>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}
