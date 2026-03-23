import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDGO-oUBAP3OvVbdxyWgH_dpcTC93XP_ZE",
  authDomain: "app-nathalia---checkout.firebaseapp.com",
  projectId: "app-nathalia---checkout",
  storageBucket: "app-nathalia---checkout.firebasestorage.app",
  messagingSenderId: "83507415151",
  appId: "1:83507415151:web:165c60cf7901be46a2a59a",
  measurementId: "G-775J3ZQBBH"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
