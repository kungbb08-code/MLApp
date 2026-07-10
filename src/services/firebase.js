import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, collection, doc } from 'firebase/firestore';

const customFirebaseConfig = {
  apiKey: "AIzaSyBm8N8zQOL4PjokH0qebzGhTVQBOUXZhnk",
  authDomain: "millenium-371db.firebaseapp.com",
  projectId: "millenium-371db",
  storageBucket: "millenium-371db.firebasestorage.app",
  messagingSenderId: "632659139922",
  appId: "1:632659139922:web:44bc7972c2dc8eb169ae8b"
};

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || customFirebaseConfig.apiKey,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || customFirebaseConfig.authDomain,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || customFirebaseConfig.projectId,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || customFirebaseConfig.storageBucket,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || customFirebaseConfig.messagingSenderId,
  appId: import.meta.env.VITE_FIREBASE_APP_ID || customFirebaseConfig.appId
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const API_URL = import.meta.env.VITE_API_URL || "https://script.google.com/macros/s/AKfycbwBQhA-5eDK6N_ZozhyQ_jqO7KWb04eWRXnLk-Ce1gTSb7f8HCMjkrmLzfFySRrxwKQ/exec";

export const getColRef = (colName) => {
    // using default app id for now as in the original code
    const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
    return collection(db, 'artifacts', appId, 'public', 'data', colName);
};

export const getDocRef = (colName, docId) => {
    const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
    return doc(db, 'artifacts', appId, 'public', 'data', colName, String(docId));
};
