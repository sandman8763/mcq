
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";


const firebaseConfig = {
  apiKey: "AIzaSyA8floDpwgDJUGkPTjBitPQPMr0Lp24SF0",
  authDomain: "mcq-app-ff986.firebaseapp.com",
  projectId: "mcq-app-ff986",
  storageBucket: "mcq-app-ff986.firebasestorage.app",
  messagingSenderId: "234216012665",
  appId: "1:234216012665:web:3b1d318183e47d1f330da8",
  measurementId: "G-1PT8Y3NF6E"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);