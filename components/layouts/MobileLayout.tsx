// file: components/layouts/MobileLayout.tsx

"use client"; // 1. HARUS jadi "use client" untuk membaca URL
import { Box } from '@mantine/core'; 
import { ReactNode } from 'react';
import { usePathname } from 'next/navigation'; // 2. Impor 'usePathname'

// 3. Impor SEMUA komponen layout Anda
import MobileBottomNav from './MobileBottomNav'; // Nav Bawah Mobile
import MobileTopNav from './MobileTopNav';     // Nav Atas Mobile
import Navbar from './Navbar';          // Nav Atas Desktop

// 4. Tentukan halaman yang TIDAK boleh punya navbar
const NO_LAYOUT_PAGES = ['/login', '/register'];

export default function MobileLayout({ children }: { children: ReactNode }) {
  
  // 5. Dapatkan URL saat ini
  const pathname = usePathname();

  // 6. Cek apakah ini halaman login/register
  const isAuthPage = NO_LAYOUT_PAGES.includes(pathname);

  // 7. JIKA INI HALAMAN LOGIN/REGISTER:
  // Langsung render halamannya saja, tanpa layout apapun.
  if (isAuthPage) {
    return <>{children}</>;
  }

  // 8. JIKA BUKAN HALAMAN LOGIN/REGISTER:
  // Render layout lengkap (Desktop atau Mobile)
  return (
    <Box 
      style={{ 
        minHeight: '100vh', 
        position: 'relative',
        overflowX: 'hidden'
      }}
    >
      {/* --- Navbar Atas (Desktop) --- */}
      {/* Tampil di 'xs' (tablet) ke atas */}
      <Box display={{ base: 'none', xs: 'block' }}>
        <Navbar />
      </Box>

      {/* --- Navbar Atas (Mobile) --- */}
      {/* Tampil HANYA di 'base' (mobile) */}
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