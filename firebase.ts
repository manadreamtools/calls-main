import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

/**
 * FIREBASE CONFIGURATION
 * Verified and Cleaned
 */
const firebaseConfig = {
  apiKey: "AIzaSyDPbbw6v8EFAqOJo3w-z_0Z0427UvmG8ok",
  authDomain: "manadream-calls.firebaseapp.com",
  databaseURL: "https://manadream-calls-default-rtdb.firebaseio.com",
  projectId: "manadream-calls",
  storageBucket: "manadream-calls.firebasestorage.app",
  messagingSenderId: "359140981832",
  appId: "1:359140981832:web:32b0be52503547da4b6c7d",
  measurementId: "G-B66F1922L2"
};

// Initialize App
const app = initializeApp(firebaseConfig);

// Initialize Services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const analytics = getAnalytics(app);

export default app;
