import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import { ColorSchemeScript } from '@mantine/core';
import { Providers } from './providers';
import MobileLayout from "@/components/layouts/MobileLayout"; 
import Script from "next/script"; // <-- IMPORT SCRIPT DARI NEXT.JS
import React from "react"; // Tambahkan import React

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "MyTicket App",
  description: "Beli tiket online",
};

// Ambil Client Key Midtrans dari environment variable (Wajib dimulai dengan NEXT_PUBLIC_)
// GANTI placeholder ini dengan Client Key Sandbox Midtrans Anda
const MIDTRANS_CLIENT_KEY = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY 

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode; 
}>) {
  // Tentukan URL Snap Midtrans (Gunakan Sandbox)
  const snapUrl = `https://app.sandbox.midtrans.com/snap/snap.js`;

  return (
    <html lang="en" suppressHydrationWarning> 
      <head>
        <ColorSchemeScript />
        
        {/* --- MIDTRANS SNAP SCRIPT INTEGRATION --- */}
        {/* Menggunakan komponen Next/script: 
          - strategy="afterInteractive" memastikan script dimuat setelah browser menjadi idle, 
            memberi prioritas pada konten utama. 
          - data-client-key diperlukan oleh Midtrans Snap.
        */}
        <Script
          src={snapUrl}
          data-client-key={MIDTRANS_CLIENT_KEY}
          strategy="afterInteractive" 
          id="midtrans-snap-script"
        />
        {/* -------------------------------------- */}
        
      </head>
      <body className={inter.className}>
        <Providers> 
          <MobileLayout>
            {children}
          </MobileLayout>
        </Providers>
      </body>
    </html>
  );
}