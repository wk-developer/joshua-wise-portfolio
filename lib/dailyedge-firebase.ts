import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app"
import { getAuth, Auth } from "firebase/auth"
import { getFirestore, Firestore } from "firebase/firestore"

export const dailyedgeFirebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_DAILYEDGE_FIREBASE_API_KEY || "",
  authDomain: "dailyedge-8cb55.firebaseapp.com",
  projectId: "dailyedge-8cb55",
  storageBucket: "dailyedge-8cb55.firebasestorage.app",
  messagingSenderId: "917862410400",
  appId: "1:917862410400:web:a562f5278c664a88b041c5",
  measurementId: "G-96TH6EQX3K"
}

let dailyedgeApp: FirebaseApp
let dailyedgeAuth: Auth | undefined
let dailyedgeDb: Firestore

if (typeof window !== "undefined") {
  const existingApp = getApps().find((app) => app.name === "dailyedge")
  dailyedgeApp = existingApp || initializeApp(dailyedgeFirebaseConfig, "dailyedge")
  dailyedgeDb = getFirestore(dailyedgeApp)
  if (dailyedgeFirebaseConfig.apiKey) {
    try {
      dailyedgeAuth = getAuth(dailyedgeApp)
    } catch (err) {
      console.warn("[DailyEdge Firebase] Could not initialize Auth:", err)
    }
  }
}

export { dailyedgeApp, dailyedgeAuth, dailyedgeDb }
