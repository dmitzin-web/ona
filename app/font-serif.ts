import { Young_Serif } from "next/font/google";

// The homepage's headings. Kept out of app/fonts.ts so that only pages that
// use it preload it; next/font serves it from this site (CSP font-src 'self').
export const youngSerif = Young_Serif({ weight: "400", subsets: ["latin"], display: "swap" });
