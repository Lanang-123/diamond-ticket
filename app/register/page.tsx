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
  Grid,
  Stack,
  LoadingOverlay,
  Select 
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import apiClient from '@/lib/apiClient';
import { ApiError, RegisterResponse } from '@/lib/types';
import { useState, useEffect } from 'react';
import { notifications } from '@mantine/notifications';
import { IconUser, IconMail, IconLock, IconPhone, IconWorld } from '@tabler/icons-react';
import { motion } from 'framer-motion';
import { useMediaQuery } from '@mantine/hooks';

// --- Daftar Negara yang Lengkap (Tidak berubah) ---
const countryData = [
  { value: 'AF', label: 'Afghanistan' },
  { value: 'AL', label: 'Albania' },
  { value: 'DZ', label: 'Algeria' },
  { value: 'AD', label: 'Andorra' },
  { value: 'AO', label: 'Angola' },
  { value: 'AR', label: 'Argentina' },
  { value: 'AM', label: 'Armenia' },
  { value: 'AU', label: 'Australia' },
  { value: 'AT', label: 'Austria' },
  { value: 'AZ', label: 'Azerbaijan' },
  { value: 'BS', label: 'Bahamas' },
  { value: 'BH', label: 'Bahrain' },
  { value: 'BD', label: 'Bangladesh' },
  { value: 'BB', label: 'Barbados' },
  { value: 'BY', label: 'Belarus' },
  { value: 'BE', label: 'Belgium' },
  { value: 'BZ', label: 'Belize' },
  { value: 'BJ', label: 'Benin' },
  { value: 'BT', label: 'Bhutan' },
  { value: 'BO', label: 'Bolivia' },
  { value: 'BA', label: 'Bosnia and Herzegovina' },
  { value: 'BW', label: 'Botswana' },
  { value: 'BR', label: 'Brazil' },
  { value: 'BN', label: 'Brunei' },
  { value: 'BG', label: 'Bulgaria' },
  { value: 'BF', label: 'Burkina Faso' },
  { value: 'BI', label: 'Burundi' },
  { value: 'KH', label: 'Cambodia' },
  { value: 'CM', label: 'Cameroon' },
  { value: 'CA', label: 'Canada' },
  { value: 'CV', label: 'Cape Verde' },
  { value: 'CF', label: 'Central African Republic' },
  { value: 'TD', label: 'Chad' },
  { value: 'CL', label: 'Chile' },
  { value: 'CN', label: 'China' },
  { value: 'CO', label: 'Colombia' },
  { value: 'CR', label: 'Costa Rica' },
  { value: 'HR', label: 'Croatia' },
  { value: 'CU', label: 'Cuba' },
  { value: 'CY', label: 'Cyprus' },
  { value: 'CZ', label: 'Czech Republic' },
  { value: 'CD', label: 'DR Congo' },
  { value: 'DK', label: 'Denmark' },
  { value: 'DJ', label: 'Djibouti' },
  { value: 'DO', label: 'Dominican Republic' },
  { value: 'EC', label: 'Ecuador' },
  { value: 'EG', label: 'Egypt' },
  { value: 'SV', label: 'El Salvador' },
  { value: 'GQ', label: 'Equatorial Guinea' },
  { value: 'ER', label: 'Eritrea' },
  { value: 'EE', label: 'Estonia' },
  { value: 'ET', label: 'Ethiopia' },
  { value: 'FJ', label: 'Fiji' },
  { value: 'FI', label: 'Finland' },
  { value: 'FR', label: 'France' },
  { value: 'GA', label: 'Gabon' },
  { value: 'GM', label: 'Gambia' },
  { value: 'GE', label: 'Georgia' },
  { value: 'DE', label: 'Germany' },
  { value: 'GH', label: 'Ghana' },
  { value: 'GR', label: 'Greece' },
  { value: 'GT', label: 'Guatemala' },
  { value: 'GN', label: 'Guinea' },
  { value: 'GY', label: 'Guyana' },
  { value: 'HT', label: 'Haiti' },
  { value: 'HN', label: 'Honduras' },
  { value: 'HK', label: 'Hong Kong' },
  { value: 'HU', label: 'Hungary' },
  { value: 'IS', label: 'Iceland' },
  { value: 'IN', label: 'India' },
  { value: 'ID', label: 'Indonesia' },
  { value: 'IR', label: 'Iran' },
  { value: 'IQ', label: 'Iraq' },
  { value: 'IE', label: 'Ireland' },
  { value: 'IL', label: 'Israel' },
  { value: 'IT', label: 'Italy' },
  { value: 'JM', label: 'Jamaica' },
  { value: 'JP', label: 'Japan' },
  { value: 'JO', label: 'Jordan' },
  { value: 'KZ', label: 'Kazakhstan' },
  { value: 'KE', label: 'Kenya' },
  { value: 'KW', label: 'Kuwait' },
  { value: 'KG', label: 'Kyrgyzstan' },
  { value: 'LA', label: 'Laos' },
  { value: 'LV', label: 'Latvia' },
  { value: 'LB', label: 'Lebanon' },
  { value: 'LR', label: 'Liberia' },
  { value: 'LY', label: 'Libya' },
  { value: 'LI', label: 'Liechtenstein' },
  { value: 'LT', label: 'Lithuania' },
  { value: 'LU', label: 'Luxembourg' },
  { value: 'MK', label: 'Macedonia' },
  { value: 'MG', label: 'Madagascar' },
  { value: 'MW', label: 'Malawi' },
  { value: 'MY', label: 'Malaysia' },
  { value: 'MV', label: 'Maldives' },
  { value: 'ML', label: 'Mali' },
  { value: 'MT', label: 'Malta' },
  { value: 'MR', label: 'Mauritania' },
  { value: 'MU', label: 'Mauritius' },
  { value: 'MX', label: 'Mexico' },
  { value: 'MD', label: 'Moldova' },
  { value: 'MC', label: 'Monaco' },
  { value: 'MN', label: 'Mongolia' },
  { value: 'ME', label: 'Montenegro' },
  { value: 'MA', label: 'Morocco' },
  { value: 'MZ', label: 'Mozambique' },
  { value: 'MM', label: 'Myanmar' },
  { value: 'NA', label: 'Namibia' },
  { value: 'NP', label: 'Nepal' },
  { value: 'NL', label: 'Netherlands' },
  { value: 'NZ', label: 'New Zealand' },
  { value: 'NI', label: 'Nicaragua' },
  { value: 'NE', label: 'Niger' },
  { value: 'NG', label: 'Nigeria' },
  { value: 'NO', label: 'Norway' },
  { value: 'OM', label: 'Oman' },
  { value: 'PK', label: 'Pakistan' },
  { value: 'PA', label: 'Panama' },
  { value: 'PG', label: 'Papua New Guinea' },
  { value: 'PY', label: 'Paraguay' },
  { value: 'PE', label: 'Peru' },
  { value: 'PH', label: 'Philippines' },
  { value: 'PL', label: 'Poland' },
  { value: 'PT', label: 'Portugal' },
  { value: 'QA', label: 'Qatar' },
  { value: 'RO', label: 'Romania' },
  { value: 'RU', label: 'Russia' },
  { value: 'RW', label: 'Rwanda' },
  { value: 'SA', label: 'Saudi Arabia' },
  { value: 'SN', label: 'Senegal' },
  { value: 'RS', label: 'Serbia' },
  { value: 'SG', label: 'Singapore' },
  { value: 'SK', label: 'Slovakia' },
  { value: 'SI', label: 'Slovenia' },
  { value: 'SO', label: 'Somalia' },
  { value: 'ZA', label: 'South Africa' },
  { value: 'KR', label: 'South Korea' },
  { value: 'ES', label: 'Spain' },
  { value: 'LK', label: 'Sri Lanka' },
  { value: 'SD', label: 'Sudan' },
  { value: 'SE', label: 'Sweden' },
  { value: 'CH', label: 'Switzerland' },
  { value: 'SY', label: 'Syria' },
  { value: 'TW', label: 'Taiwan' },
  { value: 'TJ', label: 'Tajikistan' },
  { value: 'TZ', label: 'Tanzania' },
  { value: 'TH', label: 'Thailand' },
  { value: 'TG', label: 'Togo' },
  { value: 'TT', label: 'Trinidad and Tobago' },
  { value: 'TN', label: 'Tunisia' },
  { value: 'TR', label: 'Turkey' },
  { value: 'TM', label: 'Turkmenistan' },
  { value: 'UG', label: 'Uganda' },
  { value: 'UA', label: 'Ukraine' },
  { value: 'AE', label: 'United Arab Emirates' },
  { value: 'GB', label: 'United Kingdom' },
  { value: 'US', label: 'United States' },
  { value: 'UY', label: 'Uruguay' },
  { value: 'UZ', label: 'Uzbekistan' },
  { value: 'VE', label: 'Venezuela' },
  { value: 'VN', label: 'Vietnam' },
  { value: 'YE', label: 'Yemen' },
  { value: 'ZM', label: 'Zambia' },
  { value: 'ZW', label: 'Zimbabwe' },
];

// --- Register Page Component ---
export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const isMobile = useMediaQuery('(max-width: 991px)');
  
  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => {
    setHasMounted(true);
  }, []);

  const form = useForm({
    initialValues: { 
      name: '', 
      email: '', 
      password: '', 
      phone_number: '', 
      country: '' 
    },
    
    // --- Validasi Bawaan Mantine (Tidak berubah) ---
    // Logika ini tetap berjalan meskipun bintangnya hilang
    validate: {
      name: (value) => 
        (value.trim().length < 3 ? 'Name must be at least 3 characters' : null),
      
      email: (value) => 
        (/^\S+@\S+\.\S+$/.test(value) ? null : 'Invalid email address'),
        
      password: (value) => 
        (value.length < 8 ? 'Password must be at least 8 characters' : null),
        
      phone_number: (value) => 
        (value.trim().length === 0 ? 'Phone number is required' : null),
        
      country: (value) => 
        (value ? null : 'Country is required'), 
    },
    
    validateInputOnChange: false,
    validateInputOnBlur: false,
  });

  // Logika 'handleFormSubmit' (Tidak berubah)
  const handleFormSubmit = async (values: typeof form.values) => {
    setLoading(true);
    const toastId = notifications.show({ loading: true, title: 'Creating your account...', message: 'Please wait', autoClose: false });

    const payload = { ...values };

    try {
      const response = await apiClient.post<RegisterResponse>('/register', payload);
      
      notifications.update({
        id: toastId,
        color: 'brand-success',
        title: response.data.message || 'Registration successful!',
        message: 'You will be redirected to the login page.',
        autoClose: 2000,
      });
      
      setTimeout(() => {
        router.push('/login');
      }, 2000);
      
    } catch (err: any) {
      let errorMsg = 'Registration failed.';
      if (err.response && err.response.data) {
        errorMsg = (err.response.data as ApiError).error;
      }
      notifications.update({ id: toastId, color: 'brand-danger', title: 'Registration Failed', message: errorMsg, autoClose: 5000 });
      setLoading(false);
    }
  };

  // Dynamic Styles (Tidak berubah)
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

  // Fallback 'hasMounted' (Tidak berubah)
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
              Create Your
            </Title>
            <Title order={2} c="white" style={{ fontSize: '3.5rem', fontFamily: 'serif', marginTop: '-1.5rem' }}>
              New Account
            </Title>
            <Text c="gray.7" size="lg" mt="md" style={{ maxWidth: 400 }}>
              Join our community and start your journey.
              It is fast, free, and secure.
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
              Create New Account
            </Title>
            <Text c={textMutedColor} size="sm" ta="center" mt="sm" mb={30}>
              Please fill in your details to register.
            </Text>

            {/* --- PERUBAHAN: `withAsterisk` DIHAPUS --- */}
            <form onSubmit={form.onSubmit(handleFormSubmit)}>
              <Stack gap="md">
                <TextInput
                  label={<Text c={textColor}>Full Name</Text>}
                  placeholder="Your Name"
                  radius="md"
                  variant="filled" 
                  // withAsterisk // <-- Dihapus
                  leftSection={<IconUser size={16} />}
                  {...form.getInputProps('name')}
                />
                <TextInput
                  label={<Text c={textColor}>Email</Text>}
                  placeholder="email@example.com"
                  radius="md"
                  variant="filled" 
                  // withAsterisk // <-- Dihapus
                  leftSection={<IconMail size={16} />}
                  {...form.getInputProps('email')}
                />
                 <TextInput
                  label={<Text c={textColor}>Phone Number</Text>}
                  placeholder="+62 812 3456..."
                  radius="md"
                  variant="filled" 
                  // withAsterisk // <-- Dihapus
                  leftSection={<IconPhone size={16} />}
                  {...form.getInputProps('phone_number')}
                />
                <Select
                  label={<Text c={textColor}>Country</Text>}
                  placeholder="Select your country"
                  data={countryData}
                  radius="md"
                  variant="filled"
                  leftSection={<IconWorld size={16} />}
                  searchable
                  clearable
                  // withAsterisk // <-- Dihapus
                  {...form.getInputProps('country')}
                />
                <PasswordInput
                  label={<Text c={textColor}>Password</Text>}
                  placeholder="At least 8 characters"
                  radius="md"
                  variant="filled"
                  // withAsterisk // <-- Dihapus
                  leftSection={<IconLock size={16} />}
                  {...form.getInputProps('password')}
                />
                
                <Button 
                  type="submit" 
                  fullWidth 
                  mt="md" 
                  size="md" 
                  color="brand-primary.9"
                  radius="md"
                  loading={loading}
                  disabled={!hasMounted || loading}
                >
                  Register
                </Button>
              </Stack>
            </form>

            <Text c={textMutedColor} size="sm" ta="center" mt="lg">
              Already have an account?{' '}
              <Anchor component={Link} href="/login" fw={700} c={textColor}>
                Login here
              </Anchor>
            </Text>
          </motion.div>
        </Paper>
      </Grid.Col>
    </Grid>
  );
}