// Firebase v10+ modular SDK (tree-shakable). No v8 `firebase.auth()` namespace.
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const firebaseReady = Boolean(config.apiKey);
export const auth = firebaseReady ? getAuth(initializeApp(config)) : null;
export const googleProvider = new GoogleAuthProvider();
export const signInWithGoogle = () => signInWithPopup(auth, googleProvider);

export async function getIdToken() {
  if (!auth?.currentUser) throw new Error("Sign in with Google first");
  return auth.currentUser.getIdToken();
}
