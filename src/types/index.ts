
export interface FlashcardType {
  question: string;
  answer: string;
}

export interface StoredFlashcard extends FlashcardType {
    id: string; // Document ID from Firestore
    page: number;
    createdAt: number; // Timestamp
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
    id: string; // Document ID from Firestore
    userId: string;
    title: string;
    storagePath: string; // The path in Firebase Storage
    downloadUrl: string; // The public URL to access the file
    createdAt: number; // Timestamp
}

export interface PaperSuggestion {
  title: string;
  authors: string[];
  year: number;
  summary: string;
  url?: string;
}

export interface Connection {
    bookId: string;
    title: string;
    reason: string;
}

export interface UserProfile {
    id: string;
    role: 'brand' | 'sales' | 'partner';
    email: string;
    name: string;
    quizScore?: number;
    vettingStatus: 'pending' | 'approved' | 'denied';
    isPastCustomer?: boolean;
    tier?: 'community' | 'pro' | 'advocate';
    brandId?: string;
}

export interface PartnerApplication {
    id: string;
    userId: string;
    professionalCredentials: string;
    status: 'pending' | 'approved' | 'rejected';
    createdAt: number;
}
