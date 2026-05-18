// firebaseConfig.ts
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCeEUGTMPQcr5uSmEYKNCj9idR1dGlphqc",
  authDomain: "auth-1a82c.firebaseapp.com",
  projectId: "auth-1a82c",
  storageBucket: "auth-1a82c.firebasestorage.app",
  messagingSenderId: "979034192362",
  appId: "1:979034192362:web:bbaaa6c80d9448689d1a93",
  measurementId: "G-9CR9DX1MV5",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
