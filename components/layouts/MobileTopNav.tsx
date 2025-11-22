"use client";
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { 
  Button, 
  Group, 
  Container, 
  Box, 
  Modal, 
  Text 
} from '@mantine/core';
import { useRouter } from 'next/navigation';
import { IconTicket } from '@tabler/icons-react';
import { useDisclosure } from '@mantine/hooks';

export default function MobileTopNav() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [opened, { open, close }] = useDisclosure(false);

  // Fungsi untuk konfirmasi logout
  const handleConfirmLogout = () => {
    logout();
    router.push('/');
    close();
  };

  // Fungsi untuk navigasi ke halaman login
  const handleLogin = () => {
    router.push('/login');
  };

  // Warna aksen untuk background gelap (biru)
  const logoTextColor = 'var(--mantine-color-white)';

  return (
    <>
      {/* --- Modal Konfirmasi Logout --- */}
      <Modal
        opened={opened}
        onClose={close}
        title={<Text fw={700} size="lg">Konfirmasi Logout</Text>}
        centered
        overlayProps={{ blur: 3, opacity: 0.55 }}
        radius="md"
      >
        <Text>Apakah Anda yakin ingin keluar dari akun Anda?</Text>
        <Group justify="flex-end" mt="md">
          <Button variant="default" onClick={close}>
            Batal
          </Button>
          <Button color="red" onClick={handleConfirmLogout}>
            Ya, Logout
          </Button>
        </Group>
      </Modal>

      {/* --- Navbar Atas Mobile --- */}
      <Box
        component="nav"
        p="sm"
        style={{
          height: 60,
          // FIX: Menggunakan warna biru primer yang diminta
          backgroundColor: 'var(--mantine-color-brand-primary-8)', 
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 900,
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
        }}
      >
        <Container fluid display="flex" style={{ justifyContent: 'space-between', alignItems: 'center', height: '100%' }}>
          
          {/* Logo & Judul */}
          <Link href="/" style={{ textDecoration: 'none' }}>
            <Group gap="xs">
              {/* Warna ikon disesuaikan menjadi putih */}
              <IconTicket size={24} color={logoTextColor} />
              <span style={{ 
                fontSize: '1.2rem',
                fontWeight: 'bold', 
                // Warna teks disesuaikan menjadi putih
                color: logoTextColor 
              }}>
                DiamondTicket
              </span>
            </Group>
          </Link>

          {/* Tombol Aksi (Login/Logout) */}
          <Group gap="xs">
            {/* Tampil jika user BELUM login */}
            {!user && (
              <Button 
                variant="filled"
                color="orange" // Kontras yang baik di atas biru
                size="sm"
                onClick={handleLogin}
              >
                Login
              </Button>
            )}
            
            {/* Tampil jika user SUDAH login */}
            {user && (
              <Button 
                variant="filled" // Menggunakan filled untuk kontras maksimal di mobile
                color="red" 
                size="sm"
                onClick={open} // Buka modal konfirmasi
              >
                Logout
              </Button>
            )}
          </Group>

        </Container>
      </Box>
      {/* Spacer agar konten tidak tertutup navbar atas */}
      <Box style={{ height: 60 }} />
    </>
  );
}