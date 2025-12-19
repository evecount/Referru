'use client';
import {
  Auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, getFirestore } from 'firebase/firestore';
import { errorEmitter } from './error-emitter';
import { FirestorePermissionError } from './errors';

/** Initiate email/password sign-up (non-blocking). */
export function initiateEmailSignUp(authInstance: Auth, email: string, password: string, name: string): void {
  createUserWithEmailAndPassword(authInstance, email, password)
    .then(userCredential => {
      // After user is created in Auth, update their profile and create their Firestore doc.
      const user = userCredential.user;
      return updateProfile(user, { displayName: name }).then(() => {
        const userDocRef = doc(getFirestore(authInstance.app), 'users', user.uid);
        
        // Determine role based on email for testing purposes
        const role = email === 'admin@example.com' ? 'admin' : 'partner';
        
        const userData = {
          id: user.uid,
          name: name,
          email: user.email,
          role: role,
          vettingStatus: 'new', // New users have not applied yet.
          createdAt: Date.now(),
        };
        // This is a critical write, but we follow the non-blocking pattern
        setDoc(userDocRef, userData).catch(error => {
          // If creating the user doc fails, we need to handle it.
          // This is a critical failure, so we'll emit a specific error.
          errorEmitter.emit(
            'permission-error',
            new FirestorePermissionError({
              path: userDocRef.path,
              operation: 'create',
              requestResourceData: userData,
            })
          );
        });
      });
    })
    .catch(authError => {
      // Handle Auth errors (e.g., email-already-in-use)
      // This could be bubbled up to the UI via a different event or state management
      console.error("Auth sign-up error:", authError);
    });
}

/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string): void {
  signInWithEmailAndPassword(authInstance, email, password)
    .catch(authError => {
        // Handle Auth errors (e.g., invalid-credential)
        console.error("Auth sign-in error:", authError);
    });
}
