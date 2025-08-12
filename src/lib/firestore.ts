'use client';
import { collection, addDoc, query, where, onSnapshot, type DocumentData } from 'firebase/firestore';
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
 * Fetches all textbooks for a given user and listens for real-time updates.
 * @param userId The ID of the user whose textbooks to fetch.
 * @param callback A function to call with the updated list of textbooks.
 * @returns An unsubscribe function to stop listening for updates.
 */
export function getTextbooks(userId: string, callback: (textbooks: Textbook[]) => void): () => void {
    const q = query(collection(db, TEXTBOOKS_COLLECTION), where("userId", "==", userId));
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const textbooks: Textbook[] = [];
        querySnapshot.forEach((doc) => {
            textbooks.push({ id: doc.id, ...doc.data() } as Textbook);
        });
        // Sort by creation date, newest first
        textbooks.sort((a, b) => b.createdAt - a.createdAt);
        callback(textbooks);
    }, (error) => {
        console.error("Error fetching textbooks: ", error);
        // You could also use a toast message here to inform the user
    });

    return unsubscribe;
}
