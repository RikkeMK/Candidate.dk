import { describe, expect, test, vi } from "vitest";
import { render, type RenderResult } from "vitest-browser-react";
import CoverImage from "./candidate-profile/CoverImage";
import { createRoutesStub } from "react-router";
import path from "node:path";
import EditImage from "./EditImage";

describe("CoverImage rendering tests", () => {
  test("CoverImage renders without error", async () => {
    // Arrange
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => <CoverImage src="" alt="" />,
      },
    ]);

    // Act
    const rendered = await render(<Stub />);

    // Assert
    const component = rendered.container;
    expect(component).toBeTruthy();
  });

  test("CoverImage renders with correct src attribute", async () => {
    // Arrange
    const testSrc = "https://picsum.photos/id/1/200/300";

    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => <CoverImage src={testSrc} alt="" />,
      },
    ]);
    // Act
    const rendered = await render(<Stub />);

    // Assert
    const imgElement = rendered.getByRole("img");
    await expect.element(imgElement).toHaveAttribute("src", testSrc);
  });

  test("CoverImage uses default alt text when alt prop is not provided", async () => {
    // Arrange
    const testSrc = "https://example.com/test-image.jpg";

    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => <CoverImage src={testSrc} />,
      },
    ]);

    // Act
    const rendered = await render(<Stub />);

    // Assert
    const imgElement = rendered.getByRole("img");
    await expect.element(imgElement).toBeInTheDocument();
  });

  test("CoverImage uses provided alt text when alt prop is provided", async () => {
    // Arrange
    const testSrc = "https://example.com/test-image.jpg";
    const testAlt = "Custom Alt Text";

    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => <CoverImage src={testSrc} alt={testAlt} />,
      },
    ]);
    // Act
    const rendered = await render(<Stub />);

    // Assert
    const imgElement = rendered.getByRole("img");
    await expect.element(imgElement).toHaveAttribute("alt", testAlt);
  });

  test("CoverImage shows edit button when isOwner is true", async () => {
    // Arrange
    const testSrc = "https://picsum.photos/id/1/200/300";
    const testAlt = "Test Image";

    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => (
          <CoverImage src={testSrc} alt={testAlt} isOwner={true} />
        ),
      },
    ]);

    // Act
    const rendered = await render(<Stub />);

    // Assert
    const editButton = rendered.getByTitle("Edit cover image");
    await expect.element(editButton).toBeInTheDocument();
  });

  test("CoverImage does not show edit button when isOwner is false", async () => {
    // Arrange
    const testSrc = "https://picsum.photos/id/1/200/300";
    const testAlt = "Test Image";

    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => (
          <CoverImage src={testSrc} alt={testAlt} isOwner={false} />
        ),
      },
    ]);

    // Act
    const rendered = await render(<Stub />);

    // Assert
    const editButton = rendered.getByTitle("Edit cover image");
    await expect.element(editButton).not.toBeInTheDocument();
  });

  test("Edit button in CoverImage opens EditImage dialog for candidate", async () => {
    // Arrange
    const testSrc = "https://picsum.photos/id/1/200/300";
    const testAlt = "Test Image";
    const testEditPath = "/my-profile/edit-coverimage";

    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => (
          <CoverImage
            src={testSrc}
            alt={testAlt}
            isOwner={true}
            editPath={testEditPath}
          />
        ),
      },
      {
        path: "/my-profile/edit-coverimage",
        Component: () => (
          <EditImage
            currentImage={testSrc}
            redirectPath="/"
            imageType="cover"
          />
        ),
      },
    ]);
    // Act
    const rendered = await render(<Stub />);

    // Assert
    const editButton = rendered.getByTitle("Edit cover image");
    await expect.element(editButton).toBeInTheDocument();

    // Simulate click on the edit button
    await editButton.click();

    // Check that the EditImage component is rendered
    const editImageComponent = rendered.getByRole("heading", {
      name: "Cover Image",
    });
    await expect.element(editImageComponent).toBeInTheDocument();
  });

  test("Edit button in CoverImage opens EditImage dialog for recruiter", async () => {
    // Arrange
    const testSrc = "https://picsum.photos/id/2/200/300";
    const testAlt = "Test Image";
    const testEditPath = "/recruiter/edit-cover";

    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => (
          <CoverImage
            src={testSrc}
            alt={testAlt}
            isOwner={true}
            editPath={testEditPath}
          />
        ),
      },
      {
        path: "/recruiter/edit-cover",
        Component: () => (
          <EditImage
            currentImage={testSrc}
            redirectPath="/"
            imageType="cover"
          />
        ),
      },
    ]);
    // Act
    const rendered = await render(<Stub />);

    // Assert
    const editButton = rendered.getByTitle("Edit cover image");
    await expect.element(editButton).toBeInTheDocument();

    // Simulate click on the edit button
    await editButton.click();

    // Check that the EditImage component is rendered
    const editImageComponent = rendered.getByRole("heading", {
      name: "Cover Image",
    });
    await expect.element(editImageComponent).toBeInTheDocument();
  });
});
