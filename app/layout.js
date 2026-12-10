import "./globals.css";

export const metadata = {
  title: "AskVault — Grounded AI Knowledge Assistant",
  description:
    "AskVault is a Gemini-powered RAG knowledge vault assistant strictly grounded in NovaTech Systems internal policies and engineering docs.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-white text-[#1F1F1F] antialiased selection:bg-[#6366F1]/15 selection:text-[#1F1F1F]">
        {children}
      </body>
    </html>
  );
}
