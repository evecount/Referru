'use client';
import { initializeApp } from 'firebase/app';
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  projectId: "textbook-ace",
  appId: "1:965724232569:web:6e0b5c678704c0c2d6eda8",
  storageBucket: "textbook-ace.firebasestorage.app",
  apiKey: "AIzaSyDqQCMlP9xPUsc_s4bf7OJ1N5smW4tlfNk",
  authDomain: "textbook-ace.firebaseapp.com",
  messagingSenderId: "965724232569",
  measurementId: "G-XXXXXXXXXX"
};


// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
