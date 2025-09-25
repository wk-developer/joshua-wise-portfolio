import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCa3atjMp-omgx0XOT1_AGLj8OM27TB53Q",
  authDomain: "wisekingbrand.firebaseapp.com",
  projectId: "wisekingbrand",
  storageBucket: "wisekingbrand.firebasestorage.app",
  messagingSenderId: "626527415647",
  appId: "1:626527415647:web:f2efebcbe87700f7dd9aea",
  measurementId: "G-GW66QP9CRX"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };