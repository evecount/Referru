'use client';
import { collection, addDoc, query, where, getDocs, type DocumentData } from 'firebase/firestore';
import { db } from './firebase';
import type { Textbook } from '@/types';

const TEXTBOOKS_COLLECTION = 'textbooks';

/**
 * Adds a new textbook entry to the Firestore database.
 * @param textbookData The data for the new textbook.
 * @returns The ID of the newly created document.
 */
export async function addTextbook(textbookData: Omit<Textbook, 'id'>): Promise<string> {
    try {
        const docRef = await addDoc(collection(db, TEXTBOOKS_COLLECTION), textbookData);
        return docRef.id;
    } catch (e) {
        console.error("Error adding document: ", e);
        throw new Error("Could not add textbook to the database.");
    }
}

/**
 * Fetches all textbooks for a given user.
 * @param userId The ID of the user whose textbooks to fetch.
 * @returns A promise that resolves to an array of textbook objects.
 */
export async function getTextbooks(userId: string): Promise<Textbook[]> {
    const q = query(collection(db, TEXTBOOKS_COLLECTION), where("userId", "==", userId));
    const querySnapshot = await getDocs(q);
    const textbooks: Textbook[] = [];
    querySnapshot.forEach((doc) => {
        textbooks.push({ id: doc.id, ...doc.data() } as Textbook);
    });
    return textbooks;
}
