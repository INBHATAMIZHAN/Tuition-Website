import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAnalytics, isSupported, type Analytics } from "firebase/analytics";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getStorage, type FirebaseStorage } from "firebase/storage";
import { getFirebaseConfig } from "@/lib/firebase-config.functions";

type Bundle = {
  app: FirebaseApp;
  db: Firestore;
  storage: FirebaseStorage;
  auth: Auth;
  analytics?: Analytics;
};

let bundle: Promise<Bundle> | null = null;

/** Lazily initialises Firebase in the browser (config comes from the server). */
export function firebase(): Promise<Bundle> {
  if (!bundle) {
    bundle = (async () => {
      const config = await getFirebaseConfig();
      const app = getApps()[0] ?? initializeApp(config);
      const analytics =
        typeof window !== "undefined" && (await isSupported()) ? getAnalytics(app) : undefined;
      return {
        app,
        db: getFirestore(app),
        storage: getStorage(app),
        auth: getAuth(app),
        analytics,
      };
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
