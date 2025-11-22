// file: components/AppShell.tsx (FILE BARU)

"use client"; // Ini adalah Klien Komponen

import { usePathname } from 'next/navigation';
import { Box } from '@mantine/core'; 
import { ReactNode } from 'react';

// Impor semua layout Anda
import Navbar from './layouts/Navbar';// Layout Desktop
import MobileTopNav from '@/components/layouts/MobileTopNav'; // Layout Mobile Atas
import MobileBottomNav from '@/components/layouts/MobileBottomNav'; // Layout Mobile Bawah

// Halaman-halaman yang TIDAK boleh punya layout/navbar
const NO_LAYOUT_PAGES = ['/login', '/register'];

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  // Cek apakah halaman saat ini adalah halaman auth (login/register)
  const isAuthPage = NO_LAYOUT_PAGES.includes(pathname);

  // -----------------------------------------------------
  // JIKA INI HALAMAN AUTH (LOGIN/REGISTER)
  // -----------------------------------------------------
  if (isAuthPage) {
    // Render halaman saja, tanpa Navbar, tanpa layout mobile
    return (
      <>
        {children} 
      </>
    );
  }

  // -----------------------------------------------------
  // JIKA BUKAN HALAMAN AUTH (HALAMAN APLIKASI BIASA)
  // -----------------------------------------------------
  // Render layout aplikasi lengkap (desktop/mobile)
  return (
    <Box 
      style={{ 
        minHeight: '100vh', 
        position: 'relative',
        overflowX: 'hidden'
      }}
    >
      {/* --- Navbar Atas (Desktop) --- */}
      <Box display={{ base: 'none', xs: 'block' }}>
        <Navbar />
      </Box>

      {/* --- Navbar Atas (Mobile) --- */}
      <Box display={{ base: 'block', xs: 'none' }}>
        <MobileTopNav />
      </Box>
      
      {/* --- Area Konten Utama --- */}
      <Box 
        pt={{ base: 60, xs: 0 }} // Padding atas HANYA untuk fixed nav mobile
        pb={{ base: 80, xs: 0 }} // Padding bawah HANYA untuk fixed nav mobile
      >
        {children}
      </Box>

      {/* --- Nav Bawah (Mobile) --- */}
      <Box display={{ base: 'block', xs: 'none' }}>
        <MobileBottomNav />
      </Box>
    </Box>
  );
}