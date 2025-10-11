import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import "./globals.css"

export const metadata: Metadata = {
  title: "Yeti PhotoBooth - Web Nepal",
  description: "Create fun photos with stickers and frames and yeti effects.",
  openGraph: {
    title: "Yeti PhotoBooth - Web Nepal",
    description: "Create fun photos with stickers and frames and yeti effects.",
    images: [
      {
        url: "https://github.com/Web-Nepal/yeti-photobooth/blob/main/public/preview.png?raw=true", 
        width: 1200,
        height: 630,
        alt: "Yeti PhotoBooth Preview",
      }
    ],
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Yeti PhotoBooth",
    description: "Create fun photos with stickers and frames and yeti effects.",
    images: ["/og-image.jpg"], // Replace with your actual image path
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-icon.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable} antialiased`}>
        <Suspense fallback={null}>
          {children}
          <Analytics />
        </Suspense>
      </body>
    </html>
  )
}
