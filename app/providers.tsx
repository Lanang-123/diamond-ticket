"use client";
import { createTheme, MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { AuthProvider } from '@/context/AuthContext';
import { ReactNode } from 'react';

// 1. Definisikan Tema Kustom Anda (Tidak berubah)
const myTheme = createTheme({
  colors: {
    'brand-primary': [
      "#e0e7ff", "#c0d0ff", "#a0b9ff", "#80a2ff", "#608bff", 
      "#4074ff", "#205dff", "#0046e6", "#023573", "#002e60"
    ],
    'brand-success': [
      "#ebfbee", "#d3f5d5", "#bcf0bc", "#a5eba3", "#8ee68a", 
      "#78e171", "#62dc59", "#4bad51", "#3c9945", "#2e8638"
    ],
    'brand-danger': [
      "#ffe9e7", "#ffd1ce", "#fdb7b3", "#f99c97", "#f7817c", 
      "#f56660", "#f54336", "#e02b20", "#c9241c", "#b21d17"
    ],
    'brand-orange': [
      "#fff8e1", "#ffefcc", "#ffdfa0", "#ffcf73", "#ffbf47", 
      "#ffb52b", "#ffaf1c", "#f59e0b", "#da8c06", "#be7a00"
    ],
    'brand-accent': [
      "#e4f6f1", "#d4ede6", "#b8dfd4", "#9bd2c1", "#80c5b0",
      "#6fbda6", "#63b9a0", "#54a28d", "#4A9782", "#3e8a73"
    ]
  },
  
  primaryColor: 'brand-primary',
  defaultGradient: { from: 'brand-primary.8', to: 'brand-primary.5', deg: 45 },
  
  fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif',
  
});

// 2. Buat Komponen Provider
export function Providers({ children }: { children: ReactNode }) {
  return (
    <MantineProvider theme={myTheme} defaultColorScheme="light">
      
      <Notifications 
        position="top-center" 
        top={70} 
        zIndex={2000}
        
        // --- INI ADALAH PERBAIKANNYA ---
        // Gunakan prop 'styles' (dengan 's') untuk menargetkan 
        // bagian internal komponen.
        styles={{
          // 'root' adalah container transparan di top-center
          root: { 
            pointerEvents: 'none', // Buat tembus klik
          },
          // 'notification' adalah setiap toast yang muncul
          notification: { 
            pointerEvents: 'auto', // Buat agar bisa diklik
          },
        }}
      /> 
      
      <AuthProvider>
        {children}
      </AuthProvider>
    </MantineProvider>
  );
}