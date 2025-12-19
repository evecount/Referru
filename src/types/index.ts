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
    role: 'brand' | 'sales' | 'partner' | 'admin';
    email: string;
    name: string;
    quizScore?: number;
    vettingStatus: 'new' | 'pending' | 'approved' | 'denied';
    isPastCustomer?: boolean;
    tier?: 'community' | 'pro' | 'advocate';
    brandId?: string;
}

export interface PartnerApplication {
    id: string; // Firestore document ID
    userId: string;
    professionalBio: string;
    linkedinUrl: string;
    status: 'pending' | 'approved' | 'rejected';
    createdAt: number;
    // We will often join the user's name for display purposes.
    userName?: string;
}

export interface Lead {
  id: string;
  status: 'submitted' | 'claimed' | 'appt_met' | 'sold' | 'disputed' | 'rejected';
  ids: {
    partnerId: string;
    salespersonId: string | null;
    brandId: string;
    campaignId: string;
  };
  publicData: {
    interests?: string[];
    quizScore?: number;
    partnerNotes?: string;
  };
  protectedData: {
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
  };
  timeline: {
    status: string;
    timestamp: string;
  }[];
}


export interface Wallet {
    id: string; // Corresponds to user UID
    userId: string;
    availableBalance: number;
    pendingBalance: number;
    currency: 'SGD';
}

export interface Transaction {
    id: string;
    type: 'lead_fee' | 'sale_commission' | 'payout' | 'dividend_bonus';
    status: 'pending' | 'cleared' | 'failed' | 'disputed';
    amount: number;
    timestamp: any; // Firestore ServerTimestamp
    payerId: string;
    payeeId: string;
    leadId: string;
}
