import { describe, expect, test, vi } from "vitest";
import { render, type RenderResult } from "vitest-browser-react";
import { createRoutesStub } from "react-router";
import Hero from "./Hero";

describe("Hero", () => {
  test("image renders", async () => {
    //Arrange
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => <Hero />,
      },
    ]);

    //Act
    const rendered = await render(<Stub />);

    //Assert

    const component = rendered.getByAltText(
      "People walking around at company day",
    );
    await expect.element(component).toBeInTheDocument();
    await expect.element(component).toHaveAttribute("src");
  });

  test("text renders without error", async () => {
    //Arrange
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => <Hero />,
      },
    ]);

    //Act
    const rendered = await render(<Stub />);

    //Assert
    const component = rendered.getByText("Welcome to");
    await expect.element(component).toBeInTheDocument();
  });

  test("button is interactable", async () => {
    //Arrange
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => <Hero />,
      },
      {
        path: "/signup",
        Component: () => <div>Sign Up Page</div>,
      },
    ]);

    //Act
    const rendered = await render(<Stub />);
    const signUpBtn = rendered.getByRole("button", { name: /sign up/i });
    await signUpBtn.click();

    //Assert
  });

  test("link is interactable", async () => {
    //Arrange
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => <Hero />,
      },
      {
        path: "/signin",
        Component: () => <div>Log in</div>,
      },
    ]);

    //Act
    const rendered = await render(<Stub />);
    const signInLink = rendered.getByText("Already have an account? Sign in");
    await signInLink.click();
  });
});
