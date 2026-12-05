import { createServerFn } from "@tanstack/react-start";

/**
 * Firebase web configuration. These values identify the project; Firebase
 * security is enforced by Firestore and Storage rules, not by hiding the key.
 */
export const getFirebaseConfig = createServerFn({ method: "GET" }).handler(async () => {
  return {
    apiKey: "AIzaSyAJW3-n8HxXFI4K5uvPsNjUG4UCze03jvo",
    authDomain: "inbha-b1986.firebaseapp.com",
    projectId: "inbha-b1986",
    storageBucket: "inbha-b1986.firebasestorage.app",
    messagingSenderId: "36833076033",
    appId: "1:36833076033:web:57842394b95921ef6677c0",
    measurementId: "G-LH3DYMMX9P",
  };
});
