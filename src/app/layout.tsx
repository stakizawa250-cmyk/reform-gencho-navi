import type { Metadata } from "next";
import "./globals.css";
import { ProjectProvider } from "@/contexts/ProjectContext";
import AppLayout from "@/components/layout/AppLayout";

export const metadata: Metadata = {
  title: "リフォーム現調ナビ | Reform Survey Navigator",
  description: "リフォーム現地調査の情報収集・管理を効率化するアプリケーション",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+JP:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans">
        <ProjectProvider>
          <AppLayout>
            {children}
          </AppLayout>
        </ProjectProvider>
      </body>
    </html>
  );
}
