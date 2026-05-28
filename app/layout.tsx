import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MyLink",
  description: "개발자의 정체성, 프로젝트, 활동 링크를 모아 보여주는 프로필 허브",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
