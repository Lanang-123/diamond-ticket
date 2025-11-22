// file: components/Navbar.tsx

"use client";
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { 
  Button, 
  Group, 
  Container, 
  Box, 
  Menu, 
  Avatar, 
  Text, 
  UnstyledButton,
  rem,
  Modal 
} from '@mantine/core';
import { useRouter } from 'next/navigation';
import { 
  IconTicket, 
  IconUser, 
  IconLogout, 
  IconChevronDown,
  IconShoppingCart
} from '@tabler/icons-react';
import { useState } from 'react';
import { useDisclosure } from '@mantine/hooks';

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [userMenuOpened, setUserMenuOpened] = useState(false);
  const [opened, { open, close }] = useDisclosure(false);

  const onLogout = () => {
    logout();
    router.push('/');
    close(); 
  };

  return (
    <>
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
          <Button color="brand-danger" onClick={onLogout}>
            Ya, Logout
          </Button>
        </Group>
      </Modal>

      {/* --- Navbar Anda --- */}
      <Box
        component="nav"
        p="md"
        style={{
          height: 60,
          backgroundColor: 'var(--mantine-color-brand-primary-8)', 
          borderBottom: '1px solid var(--mantine-color-brand-primary-7)' // Opsional: garis bawah
        }}
      >
        {/* --- PERUBAHAN UTAMA DI SINI ---
          Hapus 'fluid' dan ganti dengan 'size="lg"' 
          Ini akan membuat konten di dalamnya (logo, tombol) memiliki lebar maks 1200px dan terpusat.
        */}
        <Container 
          size="lg" 
          display="flex" 
          style={{ justifyContent: 'space-between', alignItems: 'center', height: '100%' }}
        >
          
          {/* --- Logo --- */}
          <Link href="/" style={{ textDecoration: 'none' }}>
            <Group>
              <IconTicket size={30} color="var(--mantine-color-white)" />
              <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--mantine-color-white)' }}>
                DiamondTicket
              </span>
            </Group>
          </Link>

          {/* --- Area Tombol --- */}
          <Group>
            {user ? ( 
              <>
                <Button 
                  onClick={() => router.push('/')}
                  leftSection={<IconShoppingCart size={18} />}
                  style={{ 
                    backgroundColor: '#FA812F', 
                    color: 'white',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.opacity = '0.9'}
                  onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
                >
                  Beli Ticket
                </Button>
              
                <Menu
                  width={260}
                  position="bottom-end"
                  transitionProps={{ transition: 'pop-top-right' }}
                  onClose={() => setUserMenuOpened(false)}
                  onOpen={() => setUserMenuOpened(true)}
                  withinPortal
                >
                  <Menu.Target>
                    <Button
                      variant="white" 
                      color="brand-primary"
                      leftSection={
                        <Avatar 
                          src={null} 
                          alt={user.name} 
                          radius="xl" 
                          size={32}
                          color="brand-primary"
                        >
                          {user.name?.charAt(0) || user.email?.charAt(0).toUpperCase()}
                        </Avatar>
                      }
                      rightSection={
                        <IconChevronDown 
                          size={16} 
                          style={{ 
                            transition: 'transform 200ms ease',
                            transform: userMenuOpened ? 'rotate(180deg)' : 'rotate(0deg)'
                          }} 
                        />
                      }
                    >
                      <Text fw={500} size="sm" mr={3}>
                        {user.name} 
                      </Text>
                    </Button>
                  </Menu.Target>
                  
                  <Menu.Dropdown>
                    <Menu.Label>Akun</Menu.Label>
                    <Menu.Item
                      leftSection={<IconUser style={{ width: rem(16), height: rem(16) }} />}
                      onClick={() => router.push('/profile')}
                    >
                      Profile
                    </Menu.Item>
                    <Menu.Item
                      leftSection={<IconTicket style={{ width: rem(16), height: rem(16) }} />}
                      onClick={() => router.push('/my-tickets')}
                    >
                      Tiket Saya
                    </Menu.Item>
                    <Menu.Divider />
                    <Menu.Item
                      leftSection={<IconLogout style={{ width: rem(16), height: rem(16) }} />}
                      onClick={open}
                      color="red"
                    >
                      Logout
                    </Menu.Item>
                  </Menu.Dropdown>
                </Menu>
              </>
            ) : (
              <>
                <Button style={{ width:'100%' }} variant="gradient" size="md" onClick={() => router.push('/login')}>
                  Login
                </Button>
              </>
            )}
          </Group>
        </Container>
      </Box>
    </>
  );
}