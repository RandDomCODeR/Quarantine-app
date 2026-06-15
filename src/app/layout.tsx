import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Quarantine Treatment Facility",
  description: "Patient temperature tracking and administration system",
};

const navItems = [
  { label: "Dashboard", href: "/", emoji: "📊" },
  { label: "Patients", href: "/patients", emoji: "👥" },
  { label: "Nurse - Record Temp", href: "/nurse", emoji: "🌡️" },
  { label: "Doctor - Visit", href: "/doctor", emoji: "🩺" },
  { label: "Admit Patient", href: "/admit", emoji: "➕" },
  { label: "Discharge Queue", href: "/discharge", emoji: "✅" },
];

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-screen flex font-sans antialiased">
        <aside className="w-64 bg-slate-800 text-white flex flex-col shrink-0">
          <div className="p-5 border-b border-slate-700">
            <h1 className="text-lg font-bold leading-tight">Quarantine</h1>
            <p className="text-xs text-slate-400 mt-1">Treatment Facility</p>
          </div>
          <nav className="flex-1 p-3 space-y-1">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
              >
                <span className="text-lg">{item.emoji}</span>
                <span>{item.label}</span>
              </a>
            ))}
          </nav>
          <div className="p-4 border-t border-slate-700 text-xs text-slate-500">
            v1.0 · Prototype
          </div>
        </aside>
        <main className="flex-1 overflow-auto">{children}</main>
      </body>
    </html>
  );
}
