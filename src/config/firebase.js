// Firebase configuration
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  // Add your Firebase config here
  apiKey: "AIzaSyC5G98rxr9auQi7oOiW81oWav1H2bhVvow",
  authDomain: "leavemanagement-77ac7.firebaseapp.com",
  databaseURL: "https://leavemanagement-77ac7-default-rtdb.firebaseio.com",
  projectId: "leavemanagement-77ac7",
  storageBucket: "leavemanagement-77ac7.firebasestorage.app",
  messagingSenderId: "335767123206",
  appId: "1:335767123206:web:01ed76eeee4ace2f725a87",
  measurementId: "G-GXY499TPFV",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export default app;
