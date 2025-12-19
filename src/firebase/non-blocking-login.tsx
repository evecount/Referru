'use client';
import {
  Auth, // Import Auth type for type hinting
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  // Assume getAuth and app are initialized elsewhere
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { getSdks } from '.';
import { addDocumentNonBlocking } from './non-blocking-updates';

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth): void {
  // CRITICAL: Call signInAnonymously directly. Do NOT use 'await signInAnonymously(...)'.
  signInAnonymously(authInstance);
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate email/password sign-up (non-blocking). */
export function initiateEmailSignUp(authInstance: Auth, email: string, name: string): void {
  // CRITICAL: Call createUserWithEmailAndPassword directly. Do NOT use 'await createUserWithEmailAndPassword(...)'.
  createUserWithEmailAndPassword(authInstance, email, 'password').then(async (userCredential) => {
    if (userCredential.user) {
      // Set the user's display name
      await updateProfile(userCredential.user, { displayName: name });
      
      const { firestore } = getSdks(authInstance.app);
      const userDocRef = doc(firestore, 'users', userCredential.user.uid);
      
      // Determine the role based on the email address for testing purposes
      let role = 'partner';
      if (email.endsWith('@admin.com')) {
          role = 'admin';
      } else if (email.endsWith('@brand.com')) {
          role = 'brand';
      } else if (email.endsWith('@sales.com')) {
          role = 'sales';
      }

      // This is a critical setup operation, so we can await it.
      await setDoc(userDocRef, {
        id: userCredential.user.uid,
        name: name,
        email: email,
        role: role,
        vettingStatus: 'new', // Default status for all new sign-ups
      });

      // Initialize the user's wallet
      const walletRef = doc(firestore, 'wallets', userCredential.user.uid);
      await setDoc(walletRef, {
          id: userCredential.user.uid, // Explicitly set wallet ID
          userId: userCredential.user.uid,
          availableBalance: 0,
          pendingBalance: 0,
          currency: 'SGD',
      });
    }
  }).catch(error => {
    // Error handling for sign-up is managed by the onAuthStateChanged listener's error callback
    // and global error handlers. We can log here for debugging if needed, but UI feedback
    // should be handled centrally.
    console.error("Sign-up process error:", error);
  });
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string): void {
  // CRITICAL: Call signInWithEmailAndPassword directly. Do NOT use 'await signInWithEmailAndPassword(...)'.
  signInWithEmailAndPassword(authInstance, email, password).catch(error => {
    // Error handling for sign-in is managed by the onAuthStateChanged listener's error callback
    // and global error handlers. We can log here for debugging if needed, but UI feedback
    // should be handled centrally.
    console.error("Sign-in process error:", error);
  });
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}
