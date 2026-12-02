import type { BookRecord } from "@/lib/books/types";

export type Database = {
  public: {
    Tables: {
      books: {
        Row: BookRecord;
        Insert: {
          id?: string;
          user_id?: string;
          title: string;
          author: string;
          publisher: string;
          raw_text?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          author?: string;
          publisher?: string;
          raw_text?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
