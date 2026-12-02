"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { AuthPanel } from "@/components/auth/auth-panel";
import { CatalogPanel } from "@/components/books/catalog-panel";
import { ReviewQueue } from "@/components/books/review-queue";
import { ScanPanel } from "@/components/scanner/scan-panel";
import { saveReviewQueue } from "@/lib/books/save-review-queue";
import type { BookRecord } from "@/lib/books/types";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Database } from "@/lib/supabase/database.types";
import { transitionActiveUser } from "@/lib/supabase/session";
import { useScanQueueStore } from "@/store/scan-queue";

type AppTab = "scan" | "review" | "catalog";

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }
  return fallback;
}

export default function BookScannerApp() {
  const [client, setClient] = useState<SupabaseClient<Database> | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [initializationError, setInitializationError] = useState("");
  const [signOutError, setSignOutError] = useState("");
  const [books, setBooks] = useState<BookRecord[]>([]);
  const [booksLoading, setBooksLoading] = useState(false);
  const [booksError, setBooksError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [activeTab, setActiveTab] = useState<AppTab>("scan");
  const activeUserId = useRef<string | null>(null);
  const booksRequestId = useRef(0);
  const queueItems = useScanQueueStore((state) => state.items);
  const updateBook = useScanQueueStore((state) => state.updateBook);
  const removeBook = useScanQueueStore((state) => state.removeBook);
  const clearQueue = useScanQueueStore((state) => state.clearQueue);

  const applySession = useCallback((nextSession: Session | null) => {
    const nextUserId = nextSession?.user.id ?? null;
    const currentUserId = activeUserId.current;
    activeUserId.current = transitionActiveUser(currentUserId, nextUserId, () =>
      useScanQueueStore.getState().clearQueue(),
    );
    if (currentUserId !== nextUserId) {
      booksRequestId.current += 1;
      setBooks([]);
      setBooksError(null);
      setBooksLoading(nextUserId !== null);
      setSaveError("");
      setActiveTab("scan");
    }
    setSession(nextSession);
  }, []);

  const loadBooks = useCallback(
    async (userId: string) => {
      if (!client) {
        return;
      }

      const requestId = ++booksRequestId.current;
      setBooksLoading(true);
      setBooksError(null);

      try {
        const { data, error } = await client
          .from("books")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false });

        if (requestId !== booksRequestId.current) {
          return;
        }
        if (error) {
          throw error;
        }
        if (!data) {
          throw new Error("The catalog response did not include book records.");
        }
        setBooks(data);
      } catch (error) {
        if (requestId === booksRequestId.current) {
          setBooks([]);
          setBooksError(
            getErrorMessage(error, "Could not load your saved books."),
          );
        }
      } finally {
        if (requestId === booksRequestId.current) {
          setBooksLoading(false);
        }
      }
    },
    [client],
  );

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    void Promise.resolve()
      .then(() => {
        if (!active) {
          return;
        }

        const supabase = getSupabaseBrowserClient();
        const {
          data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, nextSession) => {
          if (active) {
            applySession(nextSession);
            setInitializationError("");
            setInitializing(false);
          }
        });
        unsubscribe = () => subscription.unsubscribe();

        return supabase.auth.getSession().then(({ data, error }) => {
          if (!active) {
            return;
          }
          setClient(supabase);
          if (error) {
            setInitializationError(error.message);
          } else {
            applySession(data.session);
          }
          setInitializing(false);
        });
      })
      .catch((error: unknown) => {
        if (active) {
          setInitializationError(
            getErrorMessage(
              error,
              "Unable to initialize authentication. Please try again.",
            ),
          );
          setInitializing(false);
        }
      });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [applySession]);

  useEffect(() => {
    if (!session?.user.id) {
      booksRequestId.current += 1;
      return;
    }

    let active = true;
    const userId = session.user.id;
    void Promise.resolve().then(() => {
      if (active) {
        return loadBooks(userId);
      }
    });

    return () => {
      active = false;
      booksRequestId.current += 1;
    };
  }, [loadBooks, session?.user.id]);

  async function handleSignOut() {
    if (!client) {
      return;
    }

    setSignOutError("");
    try {
      const { error } = await client.auth.signOut();
      if (error) {
        setSignOutError(error.message);
      }
    } catch (error) {
      setSignOutError(
        getErrorMessage(error, "Unable to sign out. Please try again."),
      );
    }
  }

  async function handleSave() {
    if (!client || !session || saving) {
      return;
    }

    const itemsToSave = useScanQueueStore.getState().items;
    if (itemsToSave.length === 0) {
      return;
    }

    setSaving(true);
    setSaveError("");
    try {
      await saveReviewQueue(
        itemsToSave,
        (rows) => client.from("books").insert(rows),
        () => useScanQueueStore.getState().clearQueue(),
      );
      await loadBooks(session.user.id);
      setActiveTab("catalog");
    } catch (error) {
      setSaveError(
        getErrorMessage(error, "Could not save this batch. Please try again."),
      );
    } finally {
      setSaving(false);
    }
  }

  if (initializationError) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-stone-100 px-5 text-stone-900">
        <section className="max-w-lg rounded-2xl border border-red-200 bg-white p-6 shadow-sm">
          <h1 className="text-xl font-semibold">Setup required</h1>
          <p className="mt-3 text-sm leading-6 text-red-800" role="alert">
            {initializationError}
          </p>
          <p className="mt-3 text-sm leading-6 text-stone-600">
            Add the Supabase URL and publishable or anon key to the root
            .env.local file, then restart the development server.
          </p>
        </section>
      </main>
    );
  }

  if (initializing || !client) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-stone-100 px-5 text-stone-700">
        <p role="status">Connecting to your private library...</p>
      </main>
    );
  }

  if (!session) {
    return <AuthPanel client={client} />;
  }

  const tabs: { id: AppTab; label: string }[] = [
    { id: "scan", label: "Scan" },
    {
      id: "review",
      label: `Review${queueItems.length ? ` ${queueItems.length}` : ""}`,
    },
    { id: "catalog", label: "Catalog" },
  ];

  return (
    <main className="flex min-h-screen flex-col bg-stone-100 text-stone-900">
      <header className="sticky top-0 z-20 border-b border-stone-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="flex min-h-[4.5rem] items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-900 text-base font-bold text-white">
                B
              </span>
              <div className="min-w-0">
                <p className="truncate font-semibold text-emerald-950">
                  Book Bulk Scanner
                </p>
                <p className="truncate text-xs text-stone-500">
                  {session.user.email ?? "Signed in"}
                </p>
              </div>
            </div>
            <button
              className="min-h-10 shrink-0 rounded-xl border border-emerald-200 bg-emerald-50 px-4 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={saving}
              onClick={handleSignOut}
              type="button"
            >
              Sign out
            </button>
          </div>
          <nav
            aria-label="Book scanner sections"
            className="-mb-px flex gap-2 overflow-x-auto pb-2 sm:gap-3"
          >
            {tabs.map((tab) => (
              <button
                aria-pressed={activeTab === tab.id}
                className={`min-h-11 shrink-0 rounded-xl px-4 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 ${
                  activeTab === tab.id
                    ? "bg-emerald-900 text-white shadow-sm"
                    : "bg-stone-50 text-stone-600 hover:bg-emerald-50 hover:text-emerald-950"
                }`}
                disabled={saving}
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                type="button"
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <section className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:py-10">
        {signOutError && (
          <p
            className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800"
            role="alert"
          >
            {signOutError}
          </p>
        )}
        {activeTab === "scan" && <ScanPanel />}
        {activeTab === "review" && (
          <>
            {saveError && (
              <p
                className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800"
                role="alert"
              >
                {saveError}
              </p>
            )}
            <ReviewQueue
              items={queueItems}
              onRemove={removeBook}
              onReset={clearQueue}
              onSave={() => void handleSave()}
              onUpdate={updateBook}
              saving={saving}
            />
          </>
        )}
        {activeTab === "catalog" && (
          <CatalogPanel
            books={books}
            error={booksError}
            loading={booksLoading}
          />
        )}
      </section>
    </main>
  );
}
