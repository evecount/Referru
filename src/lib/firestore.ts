
import { db } from '@/lib/firebase';
import { collection, addDoc, getDocs, query, orderBy, where } from 'firebase/firestore';
import type { StoredFlashcard, Textbook } from '@/types';

/**
 * Saves an array of flashcards to Firestore for a specific user and book.
 * @param userId - The ID of the user.
 * @param bookId - The identifier for the book.
 * @param flashcards - An array of flashcard objects to save.
 */
export async function saveFlashcardsForUser(
  userId: string,
  bookId: string,
  flashcards: Omit<StoredFlashcard, 'id' | 'createdAt'>[]
): Promise<void> {
  try {
    const flashcardsCollection = collection(db, 'users', userId, 'books', bookId, 'flashcards');
    // Add a createdAt timestamp to each card before saving
    const promises = flashcards.map(card => addDoc(flashcardsCollection, { ...card, createdAt: Date.now() }));
    await Promise.all(promises);
  } catch (error) {
    console.error("Error saving flashcards to Firestore:", error);
    throw new Error("Could not save your flashcards. Please try again.");
  }
}

/**
 * Retrieves all flashcards for a specific user and book from Firestore, sorted by creation time.
 * @param userId - The ID of the user.
 * @param bookId - The identifier for the book.
 * @returns A promise that resolves to an array of stored flashcards.
 */
export async function getFlashcardsForUser(
  userId: string,
  bookId: string
): Promise<StoredFlashcard[]> {
  try {
    const flashcardsCollection = collection(db, 'users', userId, 'books', bookId, 'flashcards');
    // Query the collection and order the results by the 'createdAt' field
    const q = query(flashcardsCollection, orderBy('createdAt', 'asc'));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as StoredFlashcard));

  } catch (error) {
    console.error("Error fetching flashcards from Firestore:", error);
    // Return an empty array in case of error so the app doesn't crash.
    return [];
  }
}


/**
 * Adds a new textbook record to Firestore for a specific user.
 * @param userId - The ID of the user.
 * @param bookData - The textbook data to save.
 */
export async function addBookForUser(userId: string, bookData: Omit<Textbook, 'id' | 'userId' | 'createdAt'>): Promise<void> {
    try {
        const booksCollection = collection(db, 'users', userId, 'books');
        await addDoc(booksCollection, {
            ...bookData,
            userId,
            createdAt: Date.now(),
        });
    } catch (error) {
        console.error("Error adding book to Firestore:", error);
        throw new Error("Could not save the book record.");
    }
}

/**
 * Retrieves all textbooks for a specific user from Firestore.
 * @param userId - The ID of the user.
 * @returns A promise that resolves to an array of textbook objects.
 */
export async function getBooksForUser(userId: string): Promise<Textbook[]> {
    try {
        const booksCollection = collection(db, 'users', userId, 'books');
        const q = query(booksCollection, orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
        } as Textbook));

    } catch (error) {
        console.error("Error fetching books from Firestore:", error);
        return [];
    }
}

