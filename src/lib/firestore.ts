
import { db } from '@/lib/firebase';
import { collection, addDoc, getDocs, query, where, orderBy } from 'firebase/firestore';
import type { StoredFlashcard } from '@/types';

/**
 * Saves an array of flashcards to Firestore for a specific user and book.
 * @param userId - The ID of the user.
 * @param bookId - The identifier for the book.
 * @param flashcards - An array of flashcard objects to save.
 */
export async function saveFlashcardsForUser(
  userId: string,
  bookId: string,
  flashcards: Omit<StoredFlashcard, 'id'>[]
): Promise<void> {
  try {
    const flashcardsCollection = collection(db, 'users', userId, 'books', bookId, 'flashcards');
    const promises = flashcards.map(card => addDoc(flashcardsCollection, { ...card, createdAt: Date.now() }));
    await Promise.all(promises);
  } catch (error) {
    console.error("Error saving flashcards to Firestore:", error);
    throw new Error("Could not save your flashcards. Please try again.");
  }
}

/**
 * Retrieves all flashcards for a specific user and book from Firestore.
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
