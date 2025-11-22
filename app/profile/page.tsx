"use client";

import MobileLayout from '@/components/layouts/MobileLayout';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import { 
  Container, 
  Title, 
  Text, 
  Card, 
  Group, 
  Button, 
  Badge, 
  Box, 
  Loader, 
  Center, 
  Avatar,
  Grid,
  Alert,
  Stack,
  SegmentedControl,
  Skeleton
} from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { IconInfoCircle } from '@tabler/icons-react';
import { UserProfile, Order, OrderItem, PaginatedOrdersResponse } from '@/lib/types'; 
import apiClient from '@/lib/apiClient';

// ----------------------------------------------------------------------
// 1. HELPER DATE FORMATTER (FIX TIMEZONE ISSUE)
// ----------------------------------------------------------------------
// Fungsi ini memastikan tanggal yang dikirim ke API sesuai dengan 
// waktu lokal user, bukan UTC.
const getLocalYYYYMMDD = (d: Date) => {
  const offset = d.getTimezoneOffset() * 60000; // Offset dalam milidetik
  const localISOTime = new Date(d.getTime() - offset).toISOString().slice(0, 10);
  return localISOTime;
};

// ----------------------------------------------------------------------
// 2. KOMPONEN UI: TICKET CARD (DESIGN GERIGI)
// ----------------------------------------------------------------------
function MyTicketCard({ item }: { item: OrderItem }) {
  const validUntilDate = new Date(item.ValidUntil).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });
  
  const isValid = new Date(item.ValidUntil) > new Date();
  const badgeText = isValid ? 'VALID' : 'EXPIRED';
  const stubTextColor = isValid ? '#2f9e44' : '#c92a2a'; // Hijau / Merah

  // --- Config Design Gerigi ---
  const notchSize = 4; 
  const notchCount = 8; 
  const cornerRadius = 15; 
  const cornerPadding = 5; 
  
  const generateNotches = (side: 'left' | 'right') => {
    const notches = [];
    const totalHeight = 120; 
    const startOffsetPx = cornerRadius + cornerPadding; 
    const endOffsetPx = totalHeight - cornerRadius - cornerPadding; 
    const notchableHeightPx = endOffsetPx - startOffsetPx; 
    const spacingPx = notchableHeightPx / (notchCount + 1); 
    
    for (let i = 1; i <= notchCount; i++) {
      const positionPx = startOffsetPx + (i * spacingPx);
      const positionPercent = (positionPx / totalHeight) * 100; 
      const xPos = side === 'left' ? '0%' : '100%';
      notches.push(
        `radial-gradient(circle at ${xPos} ${positionPercent}%, transparent ${notchSize}px, white ${notchSize + 0.5}px)`
      );
    }
    return notches.join(', ');
  };

  const generateCorners = () => {
    const cornerMasks = [
      `radial-gradient(circle at 100% 0%, transparent ${cornerRadius}px, white ${cornerRadius + 0.5}px)`,
      `radial-gradient(circle at 100% 100%, transparent ${cornerRadius}px, white ${cornerRadius + 0.5}px)`,
      `radial-gradient(circle at 0% 0%, transparent ${cornerRadius}px, white ${cornerRadius + 0.5}px)`,
      `radial-gradient(circle at 0% 100%, transparent ${cornerRadius}px, white ${cornerRadius + 0.5}px)`
    ];
    return cornerMasks.join(', ');
  };
  
  return (
    <Box style={{ position: 'relative', margin: '0 8px' }}>
      <Box
        style={{
          position: 'relative',
          backgroundColor: 'white',
          borderRadius: '0px', 
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
          WebkitMaskImage: `
            ${generateCorners()},
            ${generateNotches('left')},
            ${generateNotches('right')},
            linear-gradient(white, white)
          `,
          maskImage: `
            ${generateCorners()},
            ${generateNotches('left')},
            ${generateNotches('right')},
            linear-gradient(white, white)
          `,
          WebkitMaskComposite: 'source-in',
          maskComposite: 'intersect',
        }}
      >
        <Group wrap="nowrap" gap={0}>
          <Box p="lg" style={{ flexGrow: 1, position: 'relative', backgroundColor: 'white' }}>
            <Text fw={700} size="xl" style={{ color: '#1971c2' }}>
              {item.TicketTypeName}
            </Text>
            <Text c="dimmed" size="sm">Kode Tiket:</Text>
            <Badge color="blue" variant="light" size="lg" mt={4}>
              {item.TicketCode}
            </Badge>
            <Text c="dimmed" size="xs" mt={8}>
              Berlaku s/d: {validUntilDate}
            </Text>
          </Box>

          <Box
            style={{
              width: 90,
              minHeight: 120, 
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'white',
              borderLeft: '2px dashed #dee2e6',
              flexShrink: 0,
              position: 'relative',
            }}
          >
            {/* Lubang Hiasan */}
            <Box style={{ position: 'absolute', top: -10, left: -11, width: 20, height: 20, borderRadius: '50%', backgroundColor: '#f1f3f5', zIndex: 3 }}/>
            <Box style={{ position: 'absolute', bottom: -10, left: -11, width: 20, height: 20, borderRadius: '50%', backgroundColor: '#f1f3f5', zIndex: 3 }}/>

            <Text fw={700} size="sm" style={{ color: stubTextColor, transform: 'rotate(90deg)', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: 2 }}>
              {badgeText}
            </Text>
          </Box>
        </Group>
      </Box>
    </Box>
  );
}

// ----------------------------------------------------------------------
// 3. KOMPONEN UI: WIDGET PROFIL
// ----------------------------------------------------------------------
function ProfileWidget({ user, isMobile }: { user: UserProfile, isMobile: boolean }) { 
  const joinDate = new Date(user.joined_at).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'long', year: 'numeric',
  });

  return (
    <Card withBorder radius="md" padding="xl" mb={48}>
      <Grid align="center" gutter="xl">
        <Grid.Col span={{ base: 12, sm: 'content' }}>
          <Center>
            <Avatar src={null} size={120} radius="50%" color="brand-primary">
              <Text size="3rem" fw={700}>{user.name?.charAt(0) || user.email?.charAt(0)}</Text>
            </Avatar>
          </Center>
        </Grid.Col>
        <Grid.Col span={{ base: 12, sm: 'auto' }}>
          <Box style={{ textAlign: isMobile ? 'center' : 'left' }}> 
            <Title order={2} c="brand-primary.8">{user.name}</Title>
            <Text c="dimmed" size="lg" mb="md">{user.email}</Text>
            <Text c="dimmed" size="sm">Bergabung sejak: {joinDate}</Text>
          </Box>
        </Grid.Col>
      </Grid>
    </Card>
  );
}

// ----------------------------------------------------------------------
// 4. KOMPONEN UI: SKELETON LOADER
// ----------------------------------------------------------------------
function ProfilePageSkeleton({ isMobile }: { isMobile: boolean }) {
  return (
    <Container size="lg" py="xl">
      <Skeleton height={40} width="60%" radius="md" mb={48} />
      <Card withBorder radius="md" padding="xl" mb={48}>
        <Grid align="center" gutter="xl">
          <Grid.Col span={{ base: 12, sm: 'content' }}>
            <Center><Skeleton height={120} circle /></Center>
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 'auto' }}>
            <Stack gap="sm" style={{ alignItems: isMobile ? 'center' : 'flex-start' }}> 
              <Skeleton height={30} width="70%" radius="md" />
              <Skeleton height={20} width="90%" radius="md" />
              <Skeleton height={15} width="50%" radius="md" mt="sm" />
            </Stack>
          </Grid.Col>
        </Grid>
      </Card>
      <Skeleton height={30} width="40%" radius="md" mb="md" />
      <Skeleton height={36} width="100%" radius="md" mb="xl" />
      <Stack gap="md">
        <Skeleton height={100} radius="md" />
        <Skeleton height={100} radius="md" />
        <Skeleton height={100} radius="md" />
      </Stack>
    </Container>
  );
}

// ----------------------------------------------------------------------
// 5. HELPER & TYPES UTAMA
// ----------------------------------------------------------------------
interface GroupedOrders {
  [date: string]: Order[];
}

// ----------------------------------------------------------------------
// 6. KOMPONEN HALAMAN UTAMA (PAGE)
// ----------------------------------------------------------------------
export default function ProfilePage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter(); 
  
  // State Data
  const [orders, setOrders] = useState<Order[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true); 
  
  // State UI
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false); 
  const [error, setError] = useState<string | null>(null);
  
  // Filter
  const [filter, setFilter] = useState('all'); 

  // Hydration check
  const [hasMounted, setHasMounted] = useState(false);
  const isMobile = useMediaQuery('(max-width: 768px)');
  
  useEffect(() => {
    setHasMounted(true);
  }, []);
  
  // --- FUNGSI FETCH DATA (FIXED LOGIC) ---
  const fetchOrderHistory = useCallback(async (pageToFetch: number, resetData: boolean) => {
    if (!user) return; 

    if (pageToFetch === 1) setLoading(true);
    else setLoadingMore(true);
    setError(null);

    try {
      let url = `/orders/history?page=${pageToFetch}&limit=10`;

      // Hitung Tanggal Berdasarkan Filter (WAKTU LOKAL)
      const today = new Date();
      let startDate: string | null = null;
      let endDate: string | null = null;
      
      if (filter === 'today') {
        // Hari Ini: start = hari ini, end = hari ini
        startDate = getLocalYYYYMMDD(today);
        endDate = startDate;
      } else if (filter === 'week') {
        // 7 Hari: Mundur 6 hari ke belakang
        const weekAgo = new Date();
        weekAgo.setDate(today.getDate() - 6);
        startDate = getLocalYYYYMMDD(weekAgo);
        endDate = getLocalYYYYMMDD(today);
      } else if (filter === 'month') {
        // Bulan Ini: Tanggal 1 s/d Hari ini
        const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
        startDate = getLocalYYYYMMDD(firstDay);
        endDate = getLocalYYYYMMDD(today);
      }
      
      // Tambahkan parameter tanggal ke URL jika ada filter
      if (startDate) url += `&start_date=${startDate}`;
      if (endDate) url += `&end_date=${endDate}`;
      
      // Debug untuk memastikan URL benar
      console.log("Fetching URL:", url);

      const response = await apiClient.get<PaginatedOrdersResponse>(url);
      const { data, page: apiPage, total_pages } = response.data;
      
      setOrders(prev => resetData ? data : [...prev, ...data]);
      setPage(apiPage);
      setHasMore(apiPage < total_pages);

    } catch (err) {
      console.error("Fetch Error:", err);
      setError("Gagal memuat riwayat pembelian.");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [user, filter]); 
  
  // Proteksi Route
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  // Trigger Fetch saat Filter Berubah / User Login
  useEffect(() => {
    if (user) {
      setPage(1); 
      setHasMore(true);
      // Reset data (true) saat filter berubah
      fetchOrderHistory(1, true); 
    }
  }, [user, filter, fetchOrderHistory]);

  const handleLoadMore = () => {
    if (hasMore && !loadingMore && !loading) {
      fetchOrderHistory(page + 1, false); 
    }
  };

  // Grouping Data per Tanggal (Untuk Tampilan)
  const groupedOrders = orders.reduce((acc: any, order) => {
    const date = new Date(order.CreatedAt).toLocaleDateString('id-ID', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });
    if (!acc[date]) acc[date] = [];
    acc[date].push(order);
    return acc;
  }, {});

  // Render Loading Awal / Skeleton
  if (authLoading || !hasMounted) {
    return (
      <MobileLayout>
        <ProfilePageSkeleton isMobile={false} /> 
      </MobileLayout>
    );
  }

  // Render Utama
  if (user) {
    return (
      <Container size="lg" py="xl">
          <Group justify="space-between" align="center" mb={48}>
            <Title order={1} style={{ color: 'var(--mantine-color-white)'}}>
              Profil Saya
            </Title>
          </Group>
          
          <ProfileWidget user={user} isMobile={isMobile || false} /> 

          <Title order={3} mb="md" c="white">Riwayat Pembelian</Title>
          
          {/* Filter Control */}
          <SegmentedControl
            value={filter}
            onChange={setFilter}
            color="brand-primary.8" // Pastikan warna ini ada di theme Anda, atau ganti 'blue'
            radius="md"
            fullWidth
            mb="xl"
            data={[
              { label: 'Semua', value: 'all' },
              { label: 'Hari Ini', value: 'today' },
              { label: '7 Hari', value: 'week' },
              { label: 'Bulan Ini', value: 'month' },
            ]}
          />

          {/* Loading State saat ganti filter */}
          {loading && page === 1 ? (
             <Stack gap="xl">
                <Skeleton height={100} radius="md" />
                <Skeleton height={100} radius="md" />
             </Stack>
          ) : error ? (
             <Alert color="red" title="Error" icon={<IconInfoCircle />}>{error}</Alert>
          ) : (
            <Stack gap="xl">
              {orders.length === 0 && (
                <Text c="white" ta="center">Tidak ada riwayat pembelian ditemukan untuk periode ini.</Text>
              )}
              
              {Object.entries(groupedOrders).map(([date, ordersOnDate]: [string, any]) => (
                <Box key={date}>
                  <Title order={5} c="white" mb="sm">{date}</Title>
                  <Stack gap="md">
                    {ordersOnDate.map((order: Order) => (
                      order.OrderItems.map(item => (
                        <MyTicketCard key={item.ID} item={item} />
                      ))
                    ))}
                  </Stack>
                </Box>
              ))}

              {hasMore && (
                <Center mt="xl">
                  <Button 
                    onClick={handleLoadMore} 
                    loading={loadingMore} 
                    variant="default"
                  >
                    Muat Lebih Banyak
                  </Button>
                </Center>
              )}
            </Stack>
          )}

        </Container>
    );
  }

  // Fallback jika user null (sudah dihandle useEffect redirect)
  return <Container size="xs" py="xl"></Container>;
}