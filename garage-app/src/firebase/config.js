import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAuxAga6y3A30-2i47S4UoanraXq8mWDsI",
  authDomain: "garage-reccommendation.firebaseapp.com",
  projectId: "garage-reccommendation",
  storageBucket: "garage-reccommendation.firebasestorage.app",
  messagingSenderId: "963340693869",
  appId: "1:963340693869:web:567e8f95ac876565f56a64"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);