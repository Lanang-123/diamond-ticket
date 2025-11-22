"use client";

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useRef, useCallback } from 'react';
import { 
  Container, 
  Title, 
  Text, 
  Group, 
  Button, 
  Badge, 
  Box, 
  Center, 
  Alert,
  Stack,
  Skeleton, 
  Modal,
  UnstyledButton,
  SimpleGrid // Impor SimpleGrid
} from '@mantine/core';
import { 
  IconInfoCircle, 
  IconQrcode, 
  IconArrowLeft // Untuk navigasi
} from '@tabler/icons-react';
import ReactQRCode from 'react-qr-code';
import apiClient from '@/lib/apiClient';

// --- DEFINISI TIPE DATA ---
interface OrderItem {
  ID: number;
  OrderID: number;
  TicketTypeID: number;
  TicketTypeName: string;
  TicketPrice: number;
  TicketCode: string;
  ValidUntil: string; 
}

interface PaginatedTicketsResponse {
  data: OrderItem[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

// ------------------------------------------------------------------
// --- KOMPONEN KARTU SKELETON (SHIMMER) ---
// ------------------------------------------------------------------
function ActiveTicketCardSkeleton() {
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
    <Box 
      style={{ 
        position: 'relative', 
        margin: '0 8px', 
      }}
    >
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
          <Box 
            p="lg"
            style={{ 
              flexGrow: 1,
              position: 'relative',
              backgroundColor: 'white',
              height: 120,
            }}
          >
            <Skeleton height={28} width="60%" radius="sm" />
            <Skeleton height={14} width="35%" mt={16} radius="sm" />
            <Skeleton height={20} width="45%" mt={8} radius="sm" />
          </Box>
          <Box
            style={{
              width: 120, 
              minHeight: 120,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'white',
              borderLeft: '2px dashed #dee2e6',
              flexShrink: 0,
              position: 'relative',
              padding: '8px',
            }}
          >
            <Box style={{ position: 'absolute', top: -10, left: -11, width: 20, height: 20, borderRadius: '50%', backgroundColor: '#f1f3f5', zIndex: 3, }}/>
            <Box style={{ position: 'absolute', bottom: -10, left: -11, width: 20, height: 20, borderRadius: '50%', backgroundColor: '#f1f3f5', zIndex: 3, }}/>
            <Skeleton height={40} width={70} radius="sm" />
          </Box>
        </Group>
      </Box>
    </Box>
  );
}


// ------------------------------------------------------------------
// --- KOMPONEN KARTU TIKET ---
// ------------------------------------------------------------------
function ActiveTicketCard({ item, onShowQrClick }: { item: OrderItem; onShowQrClick: (code: string) => void; }) {
  const validUntilDate = new Date(item.ValidUntil).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });
  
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
    <Box 
      style={{ 
        position: 'relative', 
        margin: '0 8px', 
      }}
    >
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
          
          <Box 
            p="lg"
            style={{ 
              flexGrow: 1,
              position: 'relative',
              backgroundColor: 'white',
            }}
          >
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
              width: 120, 
              minHeight: 120,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'white',
              borderLeft: '2px dashed #dee2e6',
              flexShrink: 0,
              position: 'relative',
              padding: '8px',
            }}
          >
            <Box style={{ position: 'absolute', top: -10, left: -11, width: 20, height: 20, borderRadius: '50%', backgroundColor: '#f1f3f5', zIndex: 3, }}/>
            <Box style={{ position: 'absolute', bottom: -10, left: -11, width: 20, height: 20, borderRadius: '50%', backgroundColor: '#f1f3f5', zIndex: 3, }}/>

            <Button
              onClick={() => onShowQrClick(item.TicketCode)}
              size="compact-sm"
              leftSection={<IconQrcode size={16} />}
              variant="outline"
              visibleFrom="sm" 
            >
              QR Code
            </Button>

            <UnstyledButton
              onClick={() => onShowQrClick(item.TicketCode)}
              hiddenFrom="sm" 
              style={{
                width: 70, 
                height: 70, 
                padding: 0,
                display: 'flex',
                flexDirection: 'column', 
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px', 
                border: '1px solid var(--mantine-color-gray-4)',
                borderRadius: 'var(--mantine-radius-sm)',
                color: 'var(--mantine-color-blue-6)',
              }}
            >
              <IconQrcode size={24} />
              <Text size="xs" style={{ lineHeight: 1 }}>QR Code</Text>
            </UnstyledButton>

          </Box>
        </Group>
      </Box>
    </Box>
  );
}


// ------------------------------------------------------------------
// --- KOMPONEN HALAMAN UTAMA (MyTicketsPage) ---
// ------------------------------------------------------------------
export default function MyTicketsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  
  const [activeTickets, setActiveTickets] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true); 
  const [loadingMore, setLoadingMore] = useState(false); 
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1); 
  const [hasMore, setHasMore] = useState(true); 

  const [modalOpened, setModalOpened] = useState(false);
  const [selectedTicketCode, setSelectedTicketCode] = useState<string | null>(null);
  
  // FIX: Inisialisasi useRef dengan null
  const observer = useRef<IntersectionObserver | null>(null);

  const loadTickets = useCallback(async (pageNum: number) => {
    if (pageNum === 1) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }
    setError(null);
    
    try {
      const response = await apiClient.get<PaginatedTicketsResponse>('/tickets/active', {
        params: {
          page: pageNum,
          limit: 5 
        }
      });
      
      if (!response.data || !Array.isArray(response.data.data)) {
        setActiveTickets(pageNum === 1 ? [] : prev => prev);
        setHasMore(false);
        setPage(1);
        console.warn("API response format incorrect, expected paginated object.");
        return; 
      }
      
      const { data, page, total_pages } = response.data;
      
      setActiveTickets(prev => pageNum === 1 ? data : [...prev, ...data]);
      setPage(page);
      setHasMore(page < total_pages);

    } catch (err) {
      console.error("Gagal mengambil tiket aktif:", err);
      setError("Gagal memuat tiket aktif Anda.");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []); 

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (user) {
      loadTickets(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading, router]);
  
  const lastTicketElementRef = useCallback((node: HTMLDivElement) => {
    if (loadingMore) return;
    
    if (observer.current) observer.current.disconnect();
    
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore && !loading) {
        loadTickets(page + 1);
      }
    });
    
    if (node && observer.current) observer.current.observe(node);
    
  }, [loadingMore, hasMore, page, loadTickets, loading]);

  const handleShowQr = (ticketCode: string) => {
    setSelectedTicketCode(ticketCode);
    setModalOpened(true);
  };
  
  const handleCloseModal = () => {
    setModalOpened(false);
    setSelectedTicketCode(null);
  };

  if (authLoading || !user) {
    return (
      <Center style={{ height: '80vh' }}>
          <SimpleGrid 
            cols={{ base: 1, sm: 2 }} 
            spacing="md" // FIX: Menggunakan spacing
            style={{ width: '100%', maxWidth: 'var(--mantine-container-size-lg)' }}
          >
            <ActiveTicketCardSkeleton />
            <ActiveTicketCardSkeleton />
            <ActiveTicketCardSkeleton />
          </SimpleGrid>
        </Center>
    );
  }

  return (
    <>
      {/* --- Global CSS untuk QR Scanner Animation --- */}
      <style jsx global>{`
        @keyframes scan-animation {
          0% {
            transform: translateY(-20%);
            opacity: 0;
          }
          10% {
            transform: translateY(0%);
            opacity: 1;
          }
          90% {
            transform: translateY(100%);
            opacity: 1;
          }
          100% {
            transform: translateY(120%);
            opacity: 0;
          }
        }

        .scanner-line {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 3px;
          background: #00ffff;
          box-shadow: 0 0 12px 1px #00ffff;
          border-radius: 3px;
          animation: scan-animation 2.5s infinite ease-in-out;
        }
      `}</style>
      
      <Container size="lg" py="xl">
          <Group justify="space-between" align="center" mb="lg">
              <Title order={1} style={{ 
                textAlign: 'start', 
                color: 'var(--mantine-color-white)', 
              }}>
                Tiket Saya
              </Title>
              <Button 
                variant="subtle" 
                leftSection={<IconArrowLeft size={18} />} 
                onClick={() => router.push('/')} 
                c="white"
                fw={600}
                style={{ marginRight: 8 }}
              >
                Kembali
              </Button>
          </Group>
          
          {loading && activeTickets.length === 0 && (
            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md"> {/* FIX: Menggunakan spacing */}
              <ActiveTicketCardSkeleton />
              <ActiveTicketCardSkeleton />
              <ActiveTicketCardSkeleton />
            </SimpleGrid>
          )}
          
          {error && (
            <Alert color="red" title="Error" icon={<IconInfoCircle />}>
              {error}
            </Alert>
          )}
          
          {!loading && !error && activeTickets.length === 0 && (
            <Text c="white" ta="center" mt="xl" size="lg">Anda tidak memiliki tiket aktif saat ini.</Text>
          )}
          
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md"> {/* FIX: Menggunakan spacing */}
            {activeTickets.map((ticket, index) => {
              if (activeTickets.length === index + 1) {
                return (
                  <div ref={lastTicketElementRef} key={ticket.ID}>
                    <ActiveTicketCard 
                      item={ticket} 
                      onShowQrClick={handleShowQr} 
                    />
                  </div>
                );
              } else {
                return (
                  <ActiveTicketCard 
                    key={ticket.ID} 
                    item={ticket} 
                    onShowQrClick={handleShowQr} 
                  />
                );
              }
            })}
          </SimpleGrid>
          
          {loadingMore && (
            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md" mt="xl" mb="xl"> {/* FIX: Menggunakan spacing */}
              <ActiveTicketCardSkeleton />
              <ActiveTicketCardSkeleton />
            </SimpleGrid>
          )}
          
          {!hasMore && activeTickets.length > 0 && (
            <Text c="white" ta="center" mt="xl" mb="xl" size="lg">
              Anda telah melihat semua tiket.
            </Text>
          )}
          
        </Container>
        
        <Modal 
          opened={modalOpened} 
          onClose={handleCloseModal} 
          title={<Text fw={700}>Pindai Tiket Anda</Text>} 
          centered
          transitionProps={{ 
            transition: 'pop', 
            duration: 300, 
            timingFunction: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)' 
          }}
        >
          {selectedTicketCode && (
            <Stack align="center" gap="md">
              <Text ta="center" size="sm">Tunjukkan kode QR ini kepada petugas di pintu masuk.</Text>
              
              <Box style={{ 
                background: 'white', 
                padding: '16px', 
                borderRadius: '8px', 
                position: 'relative', 
                overflow: 'hidden'    
              }}>
                <ReactQRCode value={selectedTicketCode} size={200} />
                <Box className="scanner-line" />
              </Box>
            </Stack>
          )}
        </Modal>
    </>
  );
}