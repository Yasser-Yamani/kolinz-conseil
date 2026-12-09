import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import DemoProvider from "@/components/DemoProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-interface",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata = {
  title: {
    default: "Kolinz Conseil — Espace cabinet",
    template: "%s | Kolinz Conseil",
  },
  description:
    "Prototype de l’espace de travail Kolinz Conseil : dossiers clients, documents et suivi des validations.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body className={`${inter.variable} ${spaceGrotesk.variable}`}>
        <a className="skip-link" href="#main-content">
          Aller au contenu
        </a>

        <DemoProvider>{children}</DemoProvider>
      </body>
    </html>
  );
}
