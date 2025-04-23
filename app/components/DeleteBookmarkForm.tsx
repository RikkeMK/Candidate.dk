"use client";

import type React from "react";

import { Bookmark } from "lucide-react";
import { useFetcher } from "react-router";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface DeleteBookmarkFormProps {
  itemId: string;
  location: string;
  prev?: string;
  onBookmarkRemoved?: () => void;
}

export default function DeleteBookmarkForm({
  itemId,
  location,
  prev,
  onBookmarkRemoved,
}: DeleteBookmarkFormProps) {
  const [open, setOpen] = useState(false);
  const fetcher = useFetcher();
  const busy = fetcher.state !== "idle";

  useEffect(() => {
    if (fetcher.data) {
      if (fetcher.data.success) {
        toast.success("Removed " + prev + " from bookmarks!");
        setOpen(false);

        // Call the callback to update parent component state
        if (onBookmarkRemoved) {
          onBookmarkRemoved();
        }
      } else {
        toast.error("Failed to remove " + prev + " from bookmarks", {
          duration: 5000,
        });
      }
    }
  }, [fetcher.data, prev, onBookmarkRemoved]);

  // Handle bookmark click to open dialog
  const handleBookmarkClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setOpen(true);
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const formData = new FormData();
    formData.append("_action", "toggleSave");
    formData.append("candidateId", itemId);
    fetcher.submit(formData, { method: "post" });
  };

  // Handle dialog close
  const handleDialogClose = () => {
    setOpen(false);
  };

  return (
    <>
      <Bookmark
        className="h-5 w-5 cursor-pointer"
        fill="currentColor"
        onClick={handleBookmarkClick}
      />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent onClick={(e) => e.stopPropagation()} className="z-50">
          <DialogHeader>
            <DialogTitle>
              {prev
                ? `Are you sure you want to remove ${prev} from bookmarks?`
                : "Are you sure you want to remove this candidate from bookmarks?"}
            </DialogTitle>
            <DialogDescription className="mb-4">
              You can always bookmark this candidate again later.
            </DialogDescription>
            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex w-full flex-row gap-4">
                <Button
                  type="button"
                  className="w-full"
                  variant="outline"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleDialogClose();
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="w-full"
                  variant="destructive"
                  disabled={busy}
                  onClick={(e) => {
                    e.stopPropagation();
                  }}
                >
                  Remove
                </Button>
              </div>
            </form>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </>
  );
}
