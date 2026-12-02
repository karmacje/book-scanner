export interface ReviewBook {
  id: string;
  title: string;
  author: string;
  publisher: string;
  rawText: string;
}

export interface BookInsert {
  title: string;
  author: string;
  publisher: string;
  raw_text: string;
}

export type BookRecord = {
  id: string;
  user_id: string;
  title: string;
  author: string;
  publisher: string;
  raw_text: string | null;
  created_at: string;
};
