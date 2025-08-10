
export interface FlashcardType {
  question: string;
  answer: string;
}

export interface TableOfContentsEntry {
    title: string;
    level: number;
    // We don't get page numbers, so we'll navigate by title
}
