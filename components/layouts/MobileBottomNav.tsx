"use client";
import { Paper, Group, Anchor, Text, Box } from '@mantine/core';
import { IconTicket, IconUserCircle, IconShoppingCart } from '@tabler/icons-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

// Komponen internal untuk satu tombol nav
function NavItem({ 
  href, 
  icon: Icon, 
  label, 
  isActive 
}: { 
  href: string, 
  icon: any, 
  label: string,
  isActive: boolean
}) {
  return (
    <Box
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        position: 'relative',
        marginTop: isActive ? -20 : 0,
        transition: 'all 0.3s ease-in-out', // Transisi untuk 'pop-up'
        transform: isActive ? 'scale(1.1)' : 'scale(1)',
      }}
    >
      <Anchor
        component={Link}
        href={href}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 4,
          color: isActive ? 'var(--mantine-color-brand-primary-8)' : 'var(--mantine-color-gray-7)',
          textDecoration: 'none',
          background: isActive 
            ? 'linear-gradient(135deg, var(--mantine-color-blue-6), var(--mantine-color-cyan-6))' 
            : 'transparent',
          
          // --- PERBAIKAN UNTUK TRANSISI HALUS ---
          borderRadius: isActive ? '50%' : '12px', 
          width: isActive ? 60 : 70, // Animasi dari 70px -> 60px
          height: 60, 
          padding: isActive ? 0 : '8px 4px', 
          transition: 'all 0.3s ease-in-out',
          boxShadow: isActive ? '0 4px 12px rgba(0, 0, 0, 0.15)' : 'none',
          // --- AKHIR PERBAIKAN ---
        }}
      >
        <Icon 
          size={isActive ? 28 : 24} 
          color={isActive ? "white" : "currentColor"} 
          stroke={isActive ? 2.5 : 1.5}
          style={{ transition: 'all 0.3s ease' }} // Transisi untuk ikon
        />
        
        {/* Teks di dalam tombol (saat tidak aktif) */}
        {!isActive && (
          <Text 
            size="xs" 
            fw={500} 
            style={{ 
              transition: 'all 0.2s ease',
              opacity: isActive ? 0 : 1, 
              transform: isActive ? 'scale(0.8)' : 'scale(1)', 
            }}
          >
            {label}
          </Text>
        )}
      </Anchor>
      
      {/* Label untuk item yang aktif - diposisikan di bawah */}
      {isActive && (
        <Text 
          size="xs" 
          fw={700}
          style={{
            marginTop: 4,
            color: 'var(--mantine-color-brand-primary-8)',
            transition: 'all 0.3s ease 0.1s', 
            opacity: isActive ? 1 : 0, 
            transform: isActive ? 'scale(1)' : 'scale(0.8)', 
          }}
        >
          {label}
        </Text>
      )}
    </Box>
  );
}

// Komponen utama nav bawah
export default function MobileBottomNav() {
  const pathname = usePathname();
  const [activePath, setActivePath] = useState(pathname);

  // Update active path ketika pathname berubah
  useEffect(() => {
    setActivePath(pathname);
  }, [pathname]);

  // Daftar menu items
  const menuItems = [
    // FIX: Tambahkan properti activePaths untuk mencakup / dan /checkout
    { href: "/", icon: IconShoppingCart, label: "Beli Ticket", activePaths: ["/", "/checkout"] }, 
    { href: "/my-tickets", icon: IconTicket, label: "Tiket Saya", activePaths: ["/my-tickets"] },
    { href: "/profile", icon: IconUserCircle, label: "Profil", activePaths: ["/profile"] }
  ];
  
  // Fungsi penentu status aktif
  const isItemActive = (item: typeof menuItems[0], currentPath: string) => {
      // 1. Cek apakah path saat ini ada di daftar activePaths
      if (item.activePaths.includes(currentPath)) {
          return true;
      }
      // 2. Cek path yang dimulai dengan, misalnya /my-tickets/detail
      if (item.href !== "/" && currentPath.startsWith(item.href)) {
          return true;
      }
      return false;
  };

  return (
    <Paper
      shadow="lg"
      withBorder
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: '80px',
        zIndex: 1000,
        backgroundColor: 'var(--mantine-color-white)',
        borderTopLeftRadius: 'var(--mantine-radius-lg)',
        borderTopRightRadius: 'var(--mantine-radius-lg)',
        visibility: 'visible',
        opacity: 1,
        transform: 'translateY(0)',
      }}
      component="nav"
      role="navigation"
      aria-label="Mobile navigation"
    >
      <Group 
        justify="space-around" 
        align="flex-end" 
        style={{ 
          height: '100%',
          paddingBottom: '12px'
        }} 
        px="md"
      >
        {menuItems.map((item) => (
          <NavItem 
            key={item.href}
            href={item.href} 
            icon={item.icon} 
            label={item.label}
            // FIX: Gunakan fungsi isItemActive yang baru
            isActive={isItemActive(item, activePath)}
          />
        ))}
      </Group>
    </Paper>
  );
}