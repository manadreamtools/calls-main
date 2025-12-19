
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

/**
 * PASTE YOUR FIREBASE CONFIGURATION HERE
 * Get this from Project Settings > General > Your Apps > Web App
 */
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase only if config is valid to avoid crashes
let app;
let auth;
let db;

try {
  // Basic check to see if config is still default placeholders
  if (firebaseConfig.apiKey === "YOUR_API_KEY") {
    console.warn("Firebase config is missing. App should run in Demo Mode.");
    // Create a dummy app object or let it fail gracefully if called
    // We will just not initialize services to avoid SDK errors
    app = null;
    auth = null;
    db = null;
  } else {
    app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    db = getFirestore(app);
  }
} catch (error) {
  console.warn("Firebase initialization failed:", error);
  app = null;
  auth = null;
  db = null;
}

export { auth, db };
export default app;
