import { describe, expect, it } from "vitest";
import { readSupabasePublicConfig } from "./config";

describe("readSupabasePublicConfig", () => {
  it("uses the Supabase publishable key when present", () => {
    expect(
      readSupabasePublicConfig({
        NEXT_PUBLIC_SUPABASE_URL: "https://project.supabase.co",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_example",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon_example",
      }),
    ).toEqual({
      url: "https://project.supabase.co",
      key: "sb_publishable_example",
    });
  });

  it("accepts the anon key when no publishable key is set", () => {
    expect(
      readSupabasePublicConfig({
        NEXT_PUBLIC_SUPABASE_URL: "https://project.supabase.co",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon_example",
      }),
    ).toEqual({
      url: "https://project.supabase.co",
      key: "anon_example",
    });
  });

  it("reports missing configuration without a silent fallback", () => {
    expect(() => readSupabasePublicConfig({})).toThrow(
      "Set NEXT_PUBLIC_SUPABASE_URL and either NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local.",
    );
  });
});
