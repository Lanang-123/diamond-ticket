"use client";
import { 
  TextInput, 
  PasswordInput, 
  Button, 
  Box, 
  Title, 
  Paper, 
  Anchor, 
  Text, 
  Group, 
  Checkbox,
  Grid,
  Stack,
  LoadingOverlay
} from '@mantine/core';
// --- PERUBAHAN 1: Hapus `zodResolver` ---
import { useForm } from '@mantine/form';
// --- PERUBAHAN 1: Hapus `z` ---
// import { z } from 'zod';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import apiClient from '@/lib/apiClient';
import { ApiError, LoginResponse } from '@/lib/types';
import { useState, useEffect } from 'react'; 
import { notifications } from '@mantine/notifications';
import { IconMail, IconLock } from '@tabler/icons-react';
import { motion } from 'framer-motion';
import { useMediaQuery } from '@mantine/hooks';

// --- PERUBAHAN 2: Hapus `const schema` (Zod) ---

// --- Komponen Halaman Login ---
export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const isMobile = useMediaQuery('(max-width: 991px)');
  
  const [hasMounted, setHasMounted] = useState(false);
  
  // --- PERUBAHAN 3: Hapus state `isSubmittable` ---
  // const [isSubmittable, setIsSubmittable] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const form = useForm({
    initialValues: { email: '', password: '', rememberMe: false },
    
    // --- PERUBAHAN 4: Ganti `zodResolver` dengan validasi bawaan ---
    validate: {
      email: (value) => 
        (/^\S+@\S+\.\S+$/.test(value) ? null : 'Invalid email'),
      password: (value) => 
        (value.length === 0 ? 'Password cannot be empty' : null),
    },
  });

  // --- PERUBAHAN 5: Hapus `useEffect` yang memanggil `form.isValid()` ---
  // Ini tidak diperlukan lagi dan menyebabkan error

  // Fungsi handleSubmit (Tidak berubah)
  const handleSubmit = async (values: typeof form.values) => {
    // Validasi sudah otomatis dijalankan oleh form.onSubmit
    // Fungsi ini HANYA akan berjalan jika validasi lolos
    setLoading(true);
    const toastId = notifications.show({ loading: true, title: 'Attempting login...', message: 'Please wait', autoClose: false });

    try {
      const response = await apiClient.post<LoginResponse>('/login', {
        email: values.email,
        password: values.password,
      });
      login(response.data.token);
      
      notifications.update({
        id: toastId,
        color: 'brand-success',
        title: 'Login successful!',
        message: 'Welcome back.',
        autoClose: 2000,
      });
      router.push('/');
      
    } catch (err: any) {
      let errorMsg = 'Login failed.';
      if (err.response && err.response.data) {
        errorMsg = (err.response.data as ApiError).error;
      }
      notifications.update({ id: toastId, color: 'brand-danger', title: 'Login Failed', message: errorMsg, autoClose: 5000 });
      setLoading(false);
    }
  };

  // --- Style Dinamis (Tidak berubah) ---
  const gridStyle: React.CSSProperties = isMobile ? {
    backgroundImage: `
      linear-gradient(rgba(255, 255, 255, 0.7), rgba(255, 255, 255, 0.7)),
      url('/images/auth.webp') 
    `,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundAttachment: 'fixed',
  } : {
    backgroundColor: 'var(--mantine-color-white)', 
  };
  
  const textColor = 'brand-primary.8';
  const textMutedColor = 'dimmed';

  if (!hasMounted) {
    return (
      <Box style={{ minHeight: '100vh', backgroundColor: 'var(--mantine-color-white)' }}>
        <LoadingOverlay visible />
      </Box>
    );
  }
  
  return (
    <Grid 
      gutter={0} 
      style={{ 
        ...gridStyle, 
        minHeight: '100vh', 
        overflow: 'hidden',
      }}
    >

      {/* --- 1. Panel Gambar Kiri (Tidak berubah) --- */}
      <Grid.Col 
        span={6} 
        visibleFrom="md" 
        style={{
          backgroundImage: `
            linear-gradient(rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.3)),
            url('/images/auth.webp')
          `,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Stack p="xl" gap="sm">
            <Title order={1} c="white" style={{ fontSize: '3.5rem', fontFamily: 'serif' }}>
              Get Everything
            </Title>
            <Title order={2} c="white" style={{ fontSize: '3.5rem', fontFamily: 'serif', marginTop: '-1.5rem' }}>
              You Want
            </Title>
            <Text c="gray.7" size="lg" mt="md" style={{ maxWidth: 400 }}>
              You can get everything you want if you work hard,
              trust the process, and stick to the plan.
            </Text>
          </Stack>
        </motion.div>
      </Grid.Col>

      {/* --- 2. Panel Form Kanan (Desktop) / Fullscreen (Mobile) --- */}
      <Grid.Col 
        span={{ base: 12, md: 6 }}
        style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          padding: '1rem',
          minHeight: '100vh', 
        }}
      >
        <Paper 
          p="xl"
          style={{ 
            background: 'var(--mantine-color-white)',
            borderRadius: 'var(--mantine-radius-md)',
          }} 
          w="100%"
          maw={450} 
          shadow={isMobile ? 'md' : 'none'}
        >
          <LoadingOverlay visible={loading} overlayProps={{ blur: 2 }} />
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Title order={2} style={{ fontFamily: 'serif' }} ta="center" c={textColor}>
              Welcome Back
            </Title>
            <Text c={textMutedColor} size="sm" ta="center" mt="sm" mb={30}>
              Enter your email and password to access your account
            </Text>

            {/* `form.onSubmit` akan menangani validasi saat klik */}
            <form onSubmit={form.onSubmit(handleSubmit)}>
              <Stack gap="md">
                <TextInput
                  label={<Text c={textColor}>Email</Text>}
                  placeholder="email@example.com"
                  radius="md"
                  variant="filled" 
                  leftSection={<IconMail size={16} />}
                  {...form.getInputProps('email')}
                />
                <PasswordInput
                  label={<Text c={textColor}>Password</Text>}
                  placeholder="Your Password"
                  radius="md"
                  variant="filled"
                  leftSection={<IconLock size={16} />}
                  {...form.getInputProps('password')}
                />
                
                {/* <Group justify="space-between" mt="xs">
                  <Checkbox
                    label="Remember me"
                    c={textColor}
                    color="brand-primary.8" 
                    {...form.getInputProps('rememberMe', { type: 'checkbox' })}
                  />
                  <Anchor component="button" type="button" size="sm" c={textColor}>
                    Forgot Password?
                  </Anchor>
                </Group> */}
                
                <Button 
                  type="submit" 
                  fullWidth 
                  mt="md" 
                  size="md" 
                  color="brand-primary.9"
                  radius="md"
                  // --- PERUBAHAN 6: Tombol hanya disable saat loading ---
                  disabled={!hasMounted || loading}
                >
                  Sign In
                </Button>
              </Stack>
            </form>

            <Text c={textMutedColor} size="sm" ta="center" mt="lg">
              Do not have an account?{' '}
              <Anchor component={Link} href="/register" fw={700} c={textColor}>
                Sign Up
              </Anchor>
            </Text>
          </motion.div>
        </Paper>
      </Grid.Col>
    </Grid>
  );
}