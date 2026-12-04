// ===================== WENA — FIREBASE CONFIGURATION (EDIT HERE) =====================
// Firebase web config values are public identifiers (safe in frontend code);
// access is enforced by the Security Rules, not by hiding these.
export const firebaseConfig = {
  apiKey: "AIzaSyAadc_XoLzmQtnoV0Aa1NRD2NYsvs7SiWc",
  authDomain: "wena-5946c.firebaseapp.com",
  projectId: "wena-5946c",
  storageBucket: "wena-5946c.firebasestorage.app",
  messagingSenderId: "369103476255",
  appId: "1:369103476255:web:2860519e773b4e4acfe72a",
  measurementId: "G-RH7VZ3258M"
  // databaseURL: "https://<YOUR-DB>.firebaseio.com"   // only if your Realtime Database is NOT the default us-central1 instance
};
// imgbb key (used only by the admin dashboard). WARNING: any key in frontend code is visible to anyone
// who opens the page source. See DEPLOY.md > "imgbb key" for how to rotate it or move it server-side.
export const IMGBB_API_KEY = "60bb27ad22013a3d8f531d2d7cb110e7";
export const API = { track: "/api/track" };
