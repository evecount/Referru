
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

    