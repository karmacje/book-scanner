import { describe, expect, it, vi } from "vitest";
import { transitionActiveUser } from "./session";

describe("transitionActiveUser", () => {
  it("clears the queue when moving between authenticated users", () => {
    const clearQueue = vi.fn();

    expect(transitionActiveUser("user-a", "user-b", clearQueue)).toBe("user-b");
    expect(clearQueue).toHaveBeenCalledOnce();
  });

  it("preserves the queue when a session refresh keeps the same user", () => {
    const clearQueue = vi.fn();

    expect(transitionActiveUser("user-a", "user-a", clearQueue)).toBe("user-a");
    expect(clearQueue).not.toHaveBeenCalled();
  });

  it("clears the queue when the active user signs out", () => {
    const clearQueue = vi.fn();

    expect(transitionActiveUser("user-a", null, clearQueue)).toBeNull();
    expect(clearQueue).toHaveBeenCalledOnce();
  });
});
