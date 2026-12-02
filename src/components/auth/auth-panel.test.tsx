// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthPanel } from "./auth-panel";

afterEach(cleanup);

interface AuthResult {
  error: { message: string } | null;
}

interface SignUpResult extends AuthResult {
  data: { session: object | null };
}

function renderAuthPanel(
  signInResult: AuthResult = { error: null },
  signUpResult: SignUpResult = { data: { session: null }, error: null },
) {
  const signInWithPassword = vi.fn().mockResolvedValue(signInResult);
  const signUp = vi.fn().mockResolvedValue(signUpResult);
  const client = {
    auth: {
      signInWithPassword,
      signUp,
    },
  };

  render(<AuthPanel client={client} />);
  return { signInWithPassword, signUp };
}

describe("AuthPanel", () => {
  it("uses the warm paper auth surface", () => {
    renderAuthPanel();

    expect(screen.getByRole("main").getAttribute("class")).toContain(
      "bg-[var(--paper)]",
    );
  });

  it("submits trimmed email and password for sign-in", async () => {
    const { signInWithPassword } = renderAuthPanel();
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "  reader@example.com " },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "correct-horse" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => {
      expect(signInWithPassword).toHaveBeenCalledWith({
        email: "reader@example.com",
        password: "correct-horse",
      });
    });
  });

  it("explains email confirmation after signup without a session", async () => {
    const { signUp } = renderAuthPanel();
    fireEvent.click(screen.getByRole("button", { name: "Create an account" }));
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "reader@example.com" },
    });
    const passwordInput = screen.getByLabelText("Password");
    expect(passwordInput.getAttribute("aria-describedby")).toBe(
      "auth-password-hint",
    );
    expect(screen.getByText("Use at least 6 characters.")).toBeTruthy();
    fireEvent.change(passwordInput, {
      target: { value: "correct-horse" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() => {
      expect(signUp).toHaveBeenCalledWith({
        email: "reader@example.com",
        password: "correct-horse",
      });
      expect(screen.getByRole("status").textContent).toContain(
        "Check your email to confirm before signing in.",
      );
    });

    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("shows a ready message when signup returns a session", async () => {
    const { signUp } = renderAuthPanel(undefined, {
      data: { session: {} },
      error: null,
    });
    fireEvent.click(screen.getByRole("button", { name: "Create an account" }));
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "reader@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "correct-horse" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect((await screen.findByRole("status")).textContent).toContain(
      "Your account is ready.",
    );
    expect(signUp).toHaveBeenCalledWith({
      email: "reader@example.com",
      password: "correct-horse",
    });
  });

  it("disables the submit button while sign-in is pending", async () => {
    const { signInWithPassword } = renderAuthPanel();
    let resolveSignIn!: (result: AuthResult) => void;
    signInWithPassword.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveSignIn = resolve;
        }),
    );
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "reader@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "correct-horse" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    const busyButton = screen.getByRole("button", { name: "Please wait..." });
    expect(busyButton.hasAttribute("disabled")).toBe(true);

    resolveSignIn({ error: null });
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Sign in" }).hasAttribute("disabled"),
      ).toBe(false);
    });
  });

  it("prevents mode changes while a request is pending", async () => {
    const { signInWithPassword } = renderAuthPanel();
    let resolveSignIn!: (result: AuthResult) => void;
    signInWithPassword.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveSignIn = resolve;
        }),
    );
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "reader@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "correct-horse" },
    });

    const form = screen.getByRole("button", { name: "Sign in" }).closest("form");
    const toggle = screen.getByRole("button", { name: "Create an account" });
    expect(form).not.toBeNull();
    act(() => {
      form?.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
      fireEvent.click(toggle);
    });

    expect(
      screen.getByRole("heading", { name: "Welcome back" }),
    ).toBeTruthy();
    expect(toggle.hasAttribute("disabled")).toBe(true);

    resolveSignIn({ error: new Error("Invalid login credentials") });
    await waitFor(() => {
      expect(screen.getByRole("alert").textContent).toContain(
        "Invalid login credentials",
      );
      expect(
        screen.getByRole("button", { name: "Sign in" }).hasAttribute("disabled"),
      ).toBe(false);
    });
  });

  it("announces the pending state politely", () => {
    const { signInWithPassword } = renderAuthPanel();
    signInWithPassword.mockImplementationOnce(
      () => new Promise(() => {}),
    );
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "reader@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "correct-horse" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(
      screen
        .getByRole("button", { name: "Please wait..." })
        .getAttribute("aria-live"),
    ).toBe("polite");
  });

  it("uses dark text on the oxblood submit button", () => {
    renderAuthPanel();

    expect(
      screen.getByRole("button", { name: "Sign in" }).getAttribute("class"),
    ).toContain("text-[var(--charcoal)]");
  });

  it("clears sign-in errors when switching modes", async () => {
    renderAuthPanel({ error: new Error("Invalid login credentials") });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "reader@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "incorrect-password" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("alert")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Create an account" }));

    expect(screen.queryByRole("alert")).toBeNull();
    expect(
      screen.getByRole("heading", { name: "Create your account" }),
    ).toBeTruthy();
  });

  it("shows sign-in errors returned by Supabase", async () => {
    renderAuthPanel({ error: new Error("Invalid login credentials") });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "reader@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "incorrect-password" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect((await screen.findByRole("alert")).textContent).toContain(
      "Invalid login credentials",
    );
  });
});
