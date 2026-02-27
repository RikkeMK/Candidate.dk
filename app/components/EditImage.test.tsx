import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import { createRoutesStub } from "react-router";
import EditImage from "./EditImage";

const MOCK_PREVIEW_PREFIX = "data:image/png;base64";
const CURRENT_AVATAR = "https://cdn.example.com/current-avatar.png";
let nextFileReadError = false;
let lastFileReadEvent: "load" | "error" | null = null;

class MockFileReader {
  public result: string | ArrayBuffer | null = null;
  public onload: ((event: ProgressEvent<FileReader>) => void) | null = null;
  public onerror: ((event: ProgressEvent<FileReader>) => void) | null = null;

  readAsDataURL(file: Blob) {
    this.result = `${MOCK_PREVIEW_PREFIX},${(file as File).name}`;
    queueMicrotask(() => {
      if (nextFileReadError) {
        lastFileReadEvent = "error";
        const errorEvent = new ProgressEvent(
          "error",
        ) as ProgressEvent<FileReader>;
        this.onerror?.call(this as unknown as FileReader, errorEvent);
        return;
      }

      lastFileReadEvent = "load";
      const loadEvent = new ProgressEvent("load") as ProgressEvent<FileReader>;
      this.onload?.call(this as unknown as FileReader, loadEvent);
    });
  }
}

async function renderEditImage({
  currentImage = null,
  redirectPath = "/my-profile",
  imageType = "avatar",
}: {
  currentImage?: string | null;
  redirectPath?: string;
  imageType?: "avatar" | "cover";
} = {}) {
  const Stub = createRoutesStub([
    {
      path: "/",
      Component: () => (
        <EditImage
          currentImage={currentImage}
          redirectPath={redirectPath}
          imageType={imageType}
        />
      ),
    },
  ]);

  return render(<Stub />);
}

async function selectFile(file: File) {
  await vi.waitFor(() => {
    expect(document.querySelector('input[type="file"]')).not.toBeNull();
  });
  const fileInput = document.querySelector(
    'input[type="file"]',
  ) as HTMLInputElement;

  Object.defineProperty(fileInput, "files", {
    configurable: true,
    value: [file],
  });

  fileInput.dispatchEvent(new Event("change", { bubbles: true }));
}

function getImagePreview() {
  return document.querySelector("img") as HTMLImageElement | null;
}

describe("EditImage (user behavior)", () => {
  beforeEach(() => {
    vi.stubGlobal("FileReader", MockFileReader);
    nextFileReadError = false;
    lastFileReadEvent = null;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  test("if I select a new image, the trash button removes only that preview", async () => {
    // Arrange
    await renderEditImage({
      currentImage: CURRENT_AVATAR,
      imageType: "avatar",
    });
    const file = new File(["avatar-bytes"], "new-avatar.png", {
      type: "image/png",
    });

    // Act
    await selectFile(file);

    // Assert
    await vi.waitFor(() => {
      expect(getImagePreview()?.getAttribute("src")).toBe(
        `${MOCK_PREVIEW_PREFIX},new-avatar.png`,
      );
    });

    const removePreviewButton = document.querySelector(
      'button[title="Remove selected image"]',
    ) as HTMLButtonElement | null;
    expect(removePreviewButton).not.toBeNull();
    removePreviewButton!.click();

    await vi.waitFor(() => {
      expect(getImagePreview()?.getAttribute("src")).toBe(CURRENT_AVATAR);
    });
    expect(
      document.querySelector('button[title="Remove selected image"]'),
    ).toBeNull();
    expect(
      document.querySelector('button[title="Delete image"]'),
    ).not.toBeNull();
  });

  test("if reading the file fails, keep the existing image", async () => {
    // Arrange
    nextFileReadError = true;
    await renderEditImage({
      currentImage: CURRENT_AVATAR,
      imageType: "avatar",
    });
    const file = new File(["avatar-bytes"], "new-avatar.png", {
      type: "image/png",
    });

    // Act
    await selectFile(file);

    // Assert
    await vi.waitFor(() => {
      expect(lastFileReadEvent).toBe("error");
    });
    expect(getImagePreview()?.getAttribute("src")).toBe(CURRENT_AVATAR);
    expect(
      document.querySelector('button[title="Remove selected image"]'),
    ).toBeNull();
    expect(
      document.querySelector('button[title="Delete image"]'),
    ).not.toBeNull();
  });

  test("if no new image is selected, trash opens confirmation for deleting saved image", async () => {
    // Arrange
    const submitSpy = vi
      .spyOn(HTMLFormElement.prototype, "submit")
      .mockImplementation(() => {});
    const rendered = await renderEditImage({
      currentImage: CURRENT_AVATAR,
      imageType: "avatar",
    });

    // Act
    const deleteButton = document.querySelector(
      'button[title="Delete image"]',
    ) as HTMLButtonElement | null;
    expect(deleteButton).not.toBeNull();
    deleteButton!.click();

    await vi.waitFor(() => {
      expect(document.querySelectorAll('[role="dialog"]').length).toBe(2);
    });

    const dialogContents = document.querySelectorAll(
      '[data-slot="dialog-content"]',
    );
    const confirmDialog = dialogContents[
      dialogContents.length - 1
    ] as HTMLElement | null;
    const confirmButton = confirmDialog?.querySelector(
      '[data-slot="dialog-footer"] button[data-slot="button"]:last-of-type',
    ) as HTMLButtonElement | null;
    expect(confirmButton).not.toBeNull();
    await confirmButton!.click();
    expect(submitSpy).toHaveBeenCalledTimes(1);
  });

  test("if there is no saved image, removing preview goes back to placeholder", async () => {
    // Arrange
    await renderEditImage({
      currentImage: null,
      imageType: "cover",
    });

    expect(getImagePreview()).toBeNull();

    const file = new File(["cover-bytes"], "new-cover.png", {
      type: "image/png",
    });

    // Act
    await selectFile(file);

    // Assert
    await vi.waitFor(() => {
      expect(getImagePreview()?.getAttribute("src")).toBe(
        `${MOCK_PREVIEW_PREFIX},new-cover.png`,
      );
    });

    const removePreviewButton = document.querySelector(
      'button[title="Remove selected image"]',
    ) as HTMLButtonElement | null;
    expect(removePreviewButton).not.toBeNull();
    removePreviewButton!.click();

    await vi.waitFor(() => {
      expect(getImagePreview()).toBeNull();
    });
  });
});
