import './globals.css';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'UCL 2027 | Football Intelligence', description: 'UEFA Champions League 2026/27 fixtures, standings and player analytics.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body><CursorEffects />{children}</body></html>; }
import CursorEffects from "./components/CursorEffects";
