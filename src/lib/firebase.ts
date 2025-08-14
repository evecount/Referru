// Import the functions you need from the SDKs you need
import { initializeApp, getApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "textbook-ace",
  "appId": "1:965724232569:web:6e0b5c678704c0c2d6eda8",
  "storageBucket": "textbook-ace.firebasestorage.app",
  "apiKey": "AIzaSyDqQCMlP9xPUsc_s4bf7OJ1N5smW4tlfNk",
  "authDomain": "textbook-ace.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "965724232569"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const storage = getStorage(app);
const auth = getAuth(app);

export { app, db, storage, auth };
