
export interface FlashcardType {
  question: string;
  answer: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: string;
}

export interface QuizType {
  title: string;
  questions: QuizQuestion[];
}

export interface TableOfContentsEntry {
    title: string;
    page: number;
}

export interface Textbook {
    id: string;
    userId: string;
    title: string;
    storagePath: string; // The path in Firebase Storage
    downloadUrl: string; // The public URL to access the file
    createdAt: number; // Timestamp
}
