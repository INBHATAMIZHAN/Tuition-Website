import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getStorage, type FirebaseStorage } from "firebase/storage";
import { getFirebaseConfig } from "@/lib/firebase-config.functions";

type Bundle = { app: FirebaseApp; db: Firestore; storage: FirebaseStorage; auth: Auth };

let bundle: Promise<Bundle> | null = null;

/** Lazily initialises Firebase in the browser (config comes from the server). */
export function firebase(): Promise<Bundle> {
  if (!bundle) {
    bundle = (async () => {
      const config = await getFirebaseConfig();
      const app = getApps()[0] ?? initializeApp(config);
      return { app, db: getFirestore(app), storage: getStorage(app), auth: getAuth(app) };
    })();
  }
  return bundle;
}

export const COLLECTIONS = {
  students: "students",
  payments: "payments",
  admissions: "admissions",
  site: "site",
} as const;
