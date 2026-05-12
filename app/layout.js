import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Script from 'next/script' // 1. 必须导入这个组件

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: 'Bulkrush | Wholesale Electronics Jakarta  - Original Audio & Tech',
  description: 'The most reliable supplier for original JBL speakers and beauty tech in Indonesia. Same day dispatch, tiered pricing, and 6-month local warranty.',
  keywords: ['Wholesale Jakarta', 'JBL Supplier Indonesia', 'B2B Electronics Jakarta'],
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
         {children}
        {/* 2. 第一段脚本：加载外部 gtag.js */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-2HFWBYWKRY"
          strategy="afterInteractive" // 关键：在页面可交互后再加载，不阻塞渲染
        />       
        {/* 3. 第二段脚本：初始化配置 */}
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());

            gtag('config', 'G-2HFWBYWKRY');
          `}
        </Script></body>
    </html>
  );
}
