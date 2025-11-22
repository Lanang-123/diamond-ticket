"use client";

import { useState, useEffect, Suspense, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Container, Title, Text, Paper, Grid, Button, LoadingOverlay, Alert, Stack, Divider, Group, ActionIcon, Card, Image, Badge, ThemeIcon, Center, Select, Tooltip 
} from '@mantine/core';
import {
  IconInfoCircle, IconLock, IconArrowLeft, IconMinus, IconPlus, IconTicket, IconShoppingCartPlus, IconTrash, IconChevronRight, IconCreditCard
} from '@tabler/icons-react';
import { useAuth } from '@/context/AuthContext';
import apiClient from '@/lib/apiClient';
import { notifications } from '@mantine/notifications';
import { useMantineTheme } from '@mantine/core';

// --- DEFINISI TIPE DATA ---

interface TicketDetail {
  id: number;
  name: string;
  price: number;
  stock_left: number;
  image?: string;
  description?: string;
}

interface SelectedItem {
  ticket_type_id: number;
  ticket_type_name: string;
  ticket_type_price: number;
  quantity: number;
}

// Global declaration for Midtrans Snap (to avoid TypeScript errors)
declare global {
    interface Window {
        snap: {
            pay: (token: string, callbacks: {
                onSuccess?: (result: any) => void;
                onPending?: (result: any) => void;
                onError?: (result: any) => void;
                onClose?: () => void;
            }) => void;
        };
    }
}


// --- FUNGSI UTAMA ---
function CheckoutPageContent() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const theme = useMantineTheme(); 
  
  // Warna-warna utama untuk Light Mode
  const L_BG = theme.colors.gray[0];
  const L_CARD = 'white';
  const L_BORDER = theme.colors.gray[3];
  const L_ACCENT = theme.colors.blue[6];

  // State Data & UI
  const [allTicketTypes, setAllTicketTypes] = useState<TicketDetail[]>([]);
  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [loadingPay, setLoadingPay] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // State untuk dropdown penambah item
  const [newTicketTypeId, setNewTicketTypeId] = useState<string | null>(null);

  // --- LOGIC PEMUATAN DATA (Ambil semua tipe tiket) ---
  useEffect(() => {
    const fetchAllTicketData = async () => {
      try {
        // Asumsi apiClient mengarah ke /v1
        const response = await apiClient.get('/ticket-types'); 
        const availableTickets: TicketDetail[] = response.data.data || [];
        setAllTicketTypes(availableTickets);

        // Menggunakan window.location.search untuk kompatibilitas
        const refId = new URLSearchParams(window.location.search).get('ref');
        
        if (availableTickets.length > 0) {
            let initialItems: SelectedItem[] = [];

            if (refId) {
                // Dekode Base64 ID
                const realId = parseInt(atob(refId));
                const defaultTicket = availableTickets.find(t => t.id === realId);
                if (defaultTicket) {
                    initialItems.push({
                        ticket_type_id: defaultTicket.id,
                        ticket_type_name: defaultTicket.name,
                        ticket_type_price: defaultTicket.price,
                        quantity: 1
                    });
                }
            }
            
            // Jika refId tidak ada atau tidak valid, gunakan tiket pertama sebagai default
            if (initialItems.length === 0) {
                 initialItems.push({
                    ticket_type_id: availableTickets[0].id,
                    ticket_type_name: availableTickets[0].name,
                    ticket_type_price: availableTickets[0].price,
                    quantity: 1
                });
            }
            
            if (initialItems.length > 0) {
                setSelectedItems(initialItems);
            }
        }

      } catch (err) {
        console.error(err);
        setError("Gagal memuat daftar tipe tiket yang tersedia.");
      } finally {
        setLoadingData(false);
      }
    };

    // Pindah ke login jika tidak terautentikasi
    if (user && !authLoading) {
      fetchAllTicketData();
    } else if (!authLoading && !user) {
      router.replace('/login');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading, router]);

  // --- LOGIC UI & FORMATTING ---
  const formatRupiah = (val: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);

  // Hitung Total Keseluruhan
  const totalAmount = useMemo(() => selectedItems.reduce((total, item) => total + item.ticket_type_price * item.quantity, 0), [selectedItems]);
  
  // Data untuk dropdown Select (hanya tiket yang belum ada di selectedItems)
  const availableOptions = useMemo(() => {
    const selectedIds = selectedItems.map(item => item.ticket_type_id);
    return allTicketTypes
      .filter(t => !selectedIds.includes(t.id))
      .map(t => ({ value: String(t.id), label: `${t.name} (${formatRupiah(t.price)})` }));
  }, [allTicketTypes, selectedItems]);

  // --- LOGIC MANIPULASI ITEM ---

  const handleAddItem = () => {
    if (!newTicketTypeId) return;

    const id = parseInt(newTicketTypeId);
    const ticketToAdd = allTicketTypes.find(t => t.id === id);

    if (ticketToAdd) {
      setSelectedItems([
        ...selectedItems,
        {
          ticket_type_id: ticketToAdd.id,
          ticket_type_name: ticketToAdd.name,
          ticket_type_price: ticketToAdd.price,
          quantity: 1, 
        }
      ]);
      setNewTicketTypeId(null); 
    }
  };

  const handleUpdateQuantity = (id: number, delta: number) => {
    setSelectedItems(prevItems => prevItems.map(item => {
      if (item.ticket_type_id === id) {
        const detail = allTicketTypes.find(t => t.id === item.ticket_type_id);
        // Batasi maksimal 50 tiket per jenis atau stok yang tersedia
        const maxStock = detail?.stock_left ?? 50; 
        const newQty = Math.max(1, Math.min(50, Math.min(maxStock, item.quantity + delta))); 
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const handleRemoveItem = (id: number) => {
    const indexToRemove = selectedItems.findIndex(item => item.ticket_type_id === id);
    
    if (indexToRemove === 0) {
        notifications.show({ title: 'Gagal', message: "Item utama dari pembelian tidak dapat dihapus.", color: 'red' }); 
        return;
    }
    
    setSelectedItems(prevItems => prevItems.filter((_, index) => index !== indexToRemove));
  };


  // --- LOGIC PEMBELIAN MIDTRANS ---
  const handlePurchase = async () => {
    if (selectedItems.length === 0 || totalAmount <= 0) {
      notifications.show({ title: 'Gagal', message: "Mohon pilih minimal 1 jenis tiket dengan total harga > 0.", color: 'red' });
      return;
    }
    
    // Periksa jika script snap.js sudah dimuat
    if (typeof window.snap === 'undefined') {
        notifications.show({ title: 'Gagal', message: "Midtrans Snap script belum dimuat. Coba refresh halaman.", color: 'red' });
        return;
    }

    setLoadingPay(true);

    try {
      // 1. Persiapkan Payload untuk BFF (Go)
      const payload = {
        items: selectedItems,
        // Kirim detail user untuk Midtrans CustomerDetails
        user_name: user?.name || "Customer",
        user_email: user?.email || "customer@example.com", 
      };

      // 2. Panggil BFF untuk membuat transaksi Midtrans
      const response = await apiClient.post('/create-midtrans-transaction', payload);
      
      const { snap_token, order_id } = response.data;

      if (!snap_token) {
           throw new Error("Gagal mendapatkan token pembayaran dari server.");
      }

      notifications.show({ 
          title: 'Mengarahkan ke Pembayaran', 
          message: `Membuka pop-up Midtrans untuk Order #${order_id}...`, 
          color: 'blue' 
      });

      // 3. Panggil Pop-up Midtrans Snap
      window.snap.pay(snap_token, {
          onSuccess: function(result: any) {
              notifications.show({ 
                  title: 'Pembayaran Diterima!', 
                  message: 'Pembayaran sukses. Status tiket Anda akan diperbarui setelah notifikasi Midtrans (Webhook) diterima.', 
                  color: 'green' 
              });
              // Redirect ke riwayat order untuk melihat status pending/sukses
              router.push('/orders/history'); 
          },
          onPending: function(result: any) {
               notifications.show({ 
                   title: 'Menunggu Pembayaran', 
                   message: `Silakan selesaikan pembayaran. Cek riwayat order untuk detail.`, 
                   color: 'yellow' 
               });
               router.push('/orders/history');
          },
          onError: function(result: any) {
               notifications.show({ 
                   title: 'Pembayaran Gagal', 
                   message: result.status_message || "Terjadi kesalahan pada Midtrans.", 
                   color: 'red' 
               });
          },
          onClose: function() {
               notifications.show({ title: 'Dibatalkan', message: "Anda menutup jendela pembayaran. Transaksi masih pending.", color: 'orange' });
          }
      });

    } catch (err: any) {
      const msg = err.response?.data?.error || err.response?.data?.message || "Gagal memproses permintaan transaksi.";
      notifications.show({ title: 'Kesalahan Server', message: msg, color: 'red' });
    } finally {
      // Hentikan loading spinner setelah logic selesai (baik sukses membuka snap atau gagal)
      setLoadingPay(false); 
    }
  };


  if (authLoading || loadingData) return <LoadingOverlay visible />;

  if (error || allTicketTypes.length === 0) {
    return (
      <Container size="sm" py="xl" style={{ minHeight: '100vh', backgroundColor: L_BG }}>
        <Alert color="red" title="Error" icon={<IconInfoCircle />}>{error || "Tidak ada tiket yang tersedia saat ini."}</Alert>
        <Button mt="md" onClick={() => router.push('/')} leftSection={<IconArrowLeft />}>Kembali</Button>
      </Container>
    );
  }

  const totalTicketCount = selectedItems.reduce((sum, i) => sum + i.quantity, 0);
  
  const showAddItemCard = availableOptions.length > 0;

  return (
    <Container 
        size="lg" 
        px="md" 
        py="xl" 
        style={{ minHeight: '100vh', backgroundColor: L_BG }}
        mt={{ base: '-70px', md: '-50px', lg: '0px' }} 
    > 
      
      {/* Header Wrapper */}
      <Stack gap="sm"> {/* <-- PERBAIKAN: Ganti 'spacing="sm"' menjadi 'gap="sm"' */}
          {/* BARIS 1: Tombol Kembali */}
          <Group justify="flex-start">
            <Button 
              variant="subtle" 
              leftSection={<IconArrowLeft size={18} />} 
              onClick={() => router.push('/')} 
              c={L_ACCENT}
              fw={600}
            >
              Kembali ke Daftar Event
            </Button>
          </Group>

          {/* BARIS 2: Judul Utama */}
          <Title order={1} c="dark" mb="lg" style={{ letterSpacing: '0.5px' }}>
            <Group gap="md">
                <ThemeIcon color="blue" size="xl" radius="md" variant="filled">
                    <IconCreditCard size={28} />
                </ThemeIcon>
                Konfirmasi Pesanan
            </Group>
          </Title>
      </Stack>


      {/* BARIS 3: Konten Checkout (Grid) */}
      <Paper 
        shadow="lg" 
        p={{ base: 'md', md: 'xl' }} 
        radius="xl" 
        withBorder 
        style={{ 
            backgroundColor: L_CARD, 
            borderColor: L_BORDER,
            marginTop: theme.spacing.md 
        }}>
        <Grid gutter={40}>
          
          {/* --- KOLOM KIRI: DETAIL PESANAN & HARGA --- */}
          <Grid.Col span={{ base: 12, md: 7 }}>
            <Stack gap="xl"> 
              
              {/* Header Rincian Tiket */}
              <Paper p="md" radius="lg" withBorder style={{ 
                  backgroundColor: theme.colors.blue[0], 
                  borderColor: theme.colors.blue[2], 
                  boxShadow: theme.shadows.xs 
              }}>
                  <Group justify="space-between" align="center">
                      <Text fw={700} size="xl" c="dark">Rincian Item</Text>
                      <Badge color="blue" variant="filled" size="lg" fw={700} radius="sm">
                        Total: {totalTicketCount} Pcs
                      </Badge>
                  </Group>
              </Paper>

              {/* --- DAFTAR ITEM YANG DIPILIH --- */}
              <Stack gap="md">
                {selectedItems.map((item, index) => {
                  const detail = allTicketTypes.find(t => t.id === item.ticket_type_id);
                  if (!detail) return null;
                  
                  const isPrimaryItem = index === 0;
                  const itemSubtotal = item.ticket_type_price * item.quantity;
                  const currentStock = detail.stock_left;

                  return (
                    <Card 
                      key={item.ticket_type_id} 
                      padding="lg" 
                      radius="lg" 
                      withBorder 
                      style={{ 
                          borderColor: isPrimaryItem ? theme.colors.orange[4] : L_BORDER, 
                          backgroundColor: L_CARD,
                          boxShadow: isPrimaryItem ? theme.shadows.md : theme.shadows.xs 
                      }}
                    >
                      <Stack gap="lg">
                          
                          {/* BARIS 1: Gambar & Detail Teks (Horizontal) */}
                          <Group align="flex-start" wrap="nowrap" style={{ width: '100%' }}>
                              {/* Gambar */}
                              <Card padding={0} radius="md" withBorder style={{ width: 90, height: 90, flexShrink: 0, overflow: 'hidden', borderColor: L_BORDER }}>
                                  <Image
                                      src={detail.image || "https://placehold.co/100x100?text=Ticket"}
                                      alt={detail.name}
                                      height={90}
                                      w="auto"
                                      fit="cover"
                                  />
                              </Card>
  
                              {/* Detail Teks */}
                              <Stack gap={2} style={{ flexGrow: 1 }}>
                                  <Group align="flex-start" gap="xs"> 
                                    <Text fw={700} size="md" c="dark" style={{ lineHeight: 1.2 }}>
                                        {item.ticket_type_name}
                                    </Text>
                                    <Badge color={isPrimaryItem ? 'orange' : 'gray'} variant="light" size="sm" radius="xs" style={{ marginTop: 2, flexShrink: 0 }}>
                                        {isPrimaryItem ? 'ITEM UTAMA' : 'TAMBAHAN'}
                                    </Badge>
                                  </Group>
                                  
                                  <Text c={L_ACCENT} fw={700} size="md">
                                      {formatRupiah(item.ticket_type_price)} <span style={{ fontSize: 12, color: theme.colors.gray[6], fontWeight: 400 }}>/ pcs</span>
                                  </Text>
                                  <Text size="sm" c="dimmed">
                                      Stok Tersedia: <Text span fw={600} c="dark">{currentStock}</Text>
                                  </Text>
                              </Stack>
                          </Group>
  
                          <Divider color={L_BORDER} /> 
  
                          {/* BARIS 2: Kontrol Kuantitas & Hapus (Full Width, Horizontal, Aligned) */}
                          <Group justify="space-between" align="center" style={{ width: '100%' }}>
                              
                              {/* Subtotal (Di Kiri) */}
                              <Text size="md" fw={600} c="dark">
                                  {formatRupiah(itemSubtotal)}
                              </Text>
  
                              {/* Kontrol (Counter & Hapus) (Di Kanan) */}
                              <Group gap="md">
                                  {/* Counter */}
                                  <Group gap={0} bg={theme.colors.gray[1]} style={{ borderRadius: 8, border: `1px solid ${L_BORDER}` }}>
                                      <ActionIcon
                                          size="md" variant="transparent" color="gray"
                                          onClick={() => handleUpdateQuantity(item.ticket_type_id, -1)} disabled={item.quantity <= 1}
                                          aria-label="Kurangi kuantitas"
                                      >
                                          <IconMinus size={16} />
                                      </ActionIcon>
                                      <Text fw={700} w={20} ta="center" size="md" c="dark">{item.quantity}</Text>
                                      <ActionIcon
                                          size="md" variant="transparent" color="blue"
                                          onClick={() => handleUpdateQuantity(item.ticket_type_id, 1)} disabled={item.quantity >= 50 || item.quantity >= currentStock}
                                          aria-label="Tambah kuantitas"
                                      >
                                          <IconPlus size={16} />
                                      </ActionIcon>
                                  </Group>
                                  
                                  {/* Tombol Hapus/Tidak Bisa Dihapus */}
                                  <Group gap={4} align="center">
                                      {isPrimaryItem ? (
                                          <>
                                              <ActionIcon
                                                  variant="subtle"
                                                  color="gray"
                                                  size="sm"
                                                  disabled={true}
                                              >
                                                  <IconTrash size={16} />
                                              </ActionIcon>
                                              <Text size="xs" c="dimmed">Tidak bisa dihapus</Text>
                                          </>
                                      ) : (
                                          <Button
                                              variant="subtle"
                                              color="red"
                                              size="xs"
                                              onClick={() => handleRemoveItem(item.ticket_type_id)}
                                              leftSection={<IconTrash size={14} />}
                                              style={{ padding: '0 4px', height: '24px', lineHeight: '1' }}
                                          >
                                              Hapus
                                          </Button>
                                      )}
                                  </Group>
                              </Group>
                          </Group>

                      </Stack>
                    </Card>
                  );
                })}
              </Stack>
              
              {/* --- TAMBAH ITEM BARU (Kondisional: Hanya tampil jika ada opsi yang tersedia) --- */}
              {showAddItemCard && (
                  <Card withBorder padding="lg" radius="lg" bg={theme.colors.gray[1]} style={{ borderColor: L_BORDER }}>
                      <Group justify="space-between" align="center">
                          <Select
    placeholder="Pilih jenis tiket lain untuk ditambahkan"
    data={availableOptions}
    value={newTicketTypeId}
    onChange={setNewTicketTypeId}
    searchable
    nothingFoundMessage="Semua tiket sudah dipilih"
    style={{ flexGrow: 1 }}
    size="md"
    styles={{ 
        input: { 
            backgroundColor: L_CARD, 
            borderColor: L_BORDER, 
            color: 'dark', 
            fontWeight: 600, 
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            '&::placeholder': { 
                color: theme.colors.gray[6], 
                opacity: 1, 
                fontWeight: 500 
            }
        },
        dropdown: { backgroundColor: L_CARD, borderColor: L_BORDER },
        // PERBAIKAN DI SINI: Ganti 'item' menjadi 'option'
        option: { color: 'dark', '&[dataSelected="true"]': { backgroundColor: theme.colors.blue[1] } }
    }}
/>
                          {/* FIX: Menggunakan warna hijau normal (green) untuk filled, dan menimpa warna disabled Mantine */}
                          <Tooltip 
                              label={!newTicketTypeId ? "Mohon pilih jenis tiket dahulu" : "Klik untuk menambah item"} 
                              position="top-end" 
                              withArrow 
                              disabled={newTicketTypeId !== null} 
                          >
                            <Button 
                                onClick={handleAddItem} 
                                leftSection={<IconShoppingCartPlus size={18} />} 
                                color={"green"} // Selalu menggunakan warna dasar green
                                variant={"filled"}
                                disabled={!newTicketTypeId} 
                                size="md"
                                radius="md"
                                style={{ 
                                    // Menerapkan warna hijau yang lebih gelap secara eksplisit untuk disabled
                                    backgroundColor: !newTicketTypeId ? theme.colors.green[8] : theme.colors.green[6],
                                    opacity: 1, // Memastikan opacity penuh
                                    cursor: newTicketTypeId ? 'pointer' : 'not-allowed',
                                    transition: 'background-color 0.3s ease'
                                }}
                            >
                                Tambah Item
                            </Button>
                          </Tooltip>
                      </Group>
                  </Card>
              )}
              
              {/* --- RINGKASAN HARGA --- */}
              <Stack gap="sm" p="lg" style={{ borderRadius: '12px', border: `1px solid ${L_BORDER}`, backgroundColor: L_CARD, boxShadow: theme.shadows.xs }}>
                  
                  <Divider my="xs" label={<Text c="dimmed" size="sm">Rincian Tagihan</Text>} labelPosition="left" color={L_BORDER} />

                  <Group justify="space-between">
                      <Text c="dimmed" size="md">Subtotal ({totalTicketCount} Tiket)</Text>
                      <Text fw={500} c="dark" size="md">{formatRupiah(totalAmount)}</Text>
                  </Group>
                  <Group justify="space-between">
                      <Text c="dimmed" size="md">Biaya Layanan/Admin</Text>
                      <Text fw={500} c="green.6" size="md">Gratis</Text>
                  </Group>
                  
                  <Divider color={L_BORDER} />

                  {/* Total Section Highlight (Gradient Aksen) */}
                  <Card radius="md" padding="md" style={{ background: theme.colors.blue[0], border: `1px solid ${theme.colors.blue[3]}` }}>
                    <Group justify="space-between" align="center">
                      <Stack gap={0}>
                        <Text size="xs" c="blue.7" tt="uppercase" fw={700}>TOTAL TAGIHAN AKHIR</Text>
                        <Text size="xs" c="dimmed">Sudah termasuk semua biaya</Text>
                      </Stack>
                      <Text size="2.5rem" fw={900} variant="gradient" gradient={{ from: 'blue', to: 'cyan', deg: 90 }}>
                        {formatRupiah(totalAmount)}
                      </Text>
                    </Group>
                  </Card>
              </Stack>

            </Stack>
          </Grid.Col>

          {/* --- KOLOM KANAN: KONFIRMASI PEMBAYARAN --- */}
          <Grid.Col span={{ base: 12, md: 5 }}>
            <Paper p="xl" radius="xl" withBorder style={{ 
                position: 'sticky', top: 24, 
                backgroundColor: theme.colors.gray[1], 
                borderColor: L_BORDER,
                boxShadow: theme.shadows.lg 
            }}>
              <Stack gap="md">
                <Title order={3} size="h3" c="dark" style={{ borderBottom: `2px solid ${L_ACCENT}`, paddingBottom: '10px' }}>
                  Pembayaran Aman
                </Title>

                <Alert variant="light" color="blue" radius="md" title="Metode Pembayaran Midtrans">
                  <Text size="sm">Anda akan diarahkan ke pop-up Midtrans untuk memilih metode pembayaran (Transfer Bank, E-wallet, dll.). Tiket akan diproses setelah pembayaran berhasil dikonfirmasi oleh sistem kami.</Text>
                </Alert>

                <Text size="sm" c="dimmed" fw={600} mt="xs">Total Pembayaran: 
                    <Text span fw={900} c={L_ACCENT} style={{ marginLeft: 8 }}>{formatRupiah(totalAmount)}</Text>
                </Text>

                <Button
                  fullWidth
                  mt="sm"
                  size="xl"
                  color="orange" 
                  radius="lg"
                  leftSection={<IconLock size={24} />}
                  rightSection={<IconChevronRight size={24} />}
                  onClick={handlePurchase}
                  loading={loadingPay}
                  disabled={selectedItems.length === 0 || totalAmount === 0}
                  style={{ 
                      fontWeight: 700,
                      fontSize: '1.1rem',
                      height: '60px',
                      boxShadow: theme.shadows.xl
                  }} 
                >
                  Proses Pembayaran
                </Button>
                
                <Center mt="xs">
                    <Group gap={4}>
                        <IconLock size={16} color="gray" />
                        <Text size="xs" c="dimmed">Transaksi Anda 100% Aman & Terenkripsi oleh Midtrans</Text>
                    </Group>
                </Center>
              </Stack>
            </Paper>
          </Grid.Col>
        </Grid>
      </Paper>
    </Container>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<LoadingOverlay visible />}>
      <CheckoutPageContent />
    </Suspense>
  );
}