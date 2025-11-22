"use client";
import { TicketType, ApiError, PurchaseResponse } from '@/lib/types';
import apiClient from '@/lib/apiClient';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Card, Image, Text, Button, Group, Badge, Modal } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { IconLoader, IconX } from '@tabler/icons-react';


interface TicketCardProps {
  ticket: TicketType;
}

export default function TicketCard({ ticket }: TicketCardProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [opened, { open, close }] = useDisclosure(false);

 
  // ... (Fungsi handlePurchase tidak perlu diubah) ...
  const handlePurchase = () => {
    if (!user) {
      notifications.show({
        title: 'Login Diperlukan',
        message: 'Silakan login terlebih dahulu untuk membeli tiket.',
        color: 'red',
        icon: <IconX />,
        onClick: () => router.push('/login'),
        autoClose: 2000,
      });
      return;
    }
    // 2. Tampilkan Notifikasi "Proses"
    notifications.show({
      title: 'Payment Process',
      message: 'You will be redirected to payment process...',
      color: 'brand-orange',
      // Ganti icon dengan Loader agar terlihat sedang memproses
      icon: <IconLoader className="mantine-rotate" />, 
      autoClose: 1500,
    });

     const secureId = btoa(ticket.id.toString());

    // 3. Siapkan Data Tiket untuk URL
    // const params = new URLSearchParams({
    //   ticket_id: ticket.id.toString(),
    //   name: ticket.name,
    //   price: ticket.price.toString()
    // });

    // 4. Redirect Otomatis setelah 3 Detik
    setTimeout(() => {
      router.push(`/checkout?ref=${secureId}`);
    }, 1500);
  };

 
  // const confirmPurchase = async () => {
  //   close(); 
    
  //   const id = notifications.show({
  //     loading: true,
  //     title: 'Memproses pembelian...',
  //     message: 'Mohon tunggu sebentar.',
  //     autoClose: false,
  //     withCloseButton: false,
  //   });

  //   try {
  //     const payload = {
  //       ticket_type_id: ticket.id,
  //       ticket_type_name: ticket.name,
  //       ticket_price: ticket.price,
  //     };
      
  //     const response = await apiClient.post<PurchaseResponse>('/purchase', payload);

  //     notifications.update({
  //       id: id,
  //       color: 'brand-orange',
  //       title: response.data.message,
  //       message: `Kode Tiket Anda: ${response.data.order.ticket_code}`,
  //       icon: <IconCheck size={18} />,
  //       autoClose: 3500,
  //       onClick: () => router.push('/my-tickets'),
  //     });
      
  //     router.refresh(); 
  //     router.push('/my-tickets'); 

  //   } catch (err: any) {
  //     let errorMsg = 'Gagal melakukan pembelian.';
  //     if (err.response && err.response.data) {
  //       errorMsg = (err.response.data as ApiError).error;
  //     }
  //     notifications.update({
  //       id: id,
  //       color: 'brand-danger', 
  //       title: 'Pembelian Gagal',
  //       message: errorMsg,
  //       icon: <IconX size={18} />,
  //       autoClose: 5000,
  //     });
  //   }
  // };
  
  return (
    <>
      <Modal opened={opened} onClose={close} title="Konfirmasi Pembelian" centered>
        <Text>Anda akan membeli: {ticket.name}?</Text>
        <Group justify="flex-end" mt="md">
          <Button variant="default" onClick={close}>Batal</Button>
          <Button color="brand-orange" onClick={handlePurchase}>Beli Sekarang</Button>
        </Group>
      </Modal>

     
      {/* --- PERBAIKAN DI SINI --- */}
      <Card 
        shadow="sm" 
        padding="lg" 
        radius="md" 
        withBorder // <-- 1. Kembalikan border (background putih)
        style={{ 
          height: '100%',
          // 2. Hapus semua style kaca (background, backdropFilter, border)
        }}
      >
        <Card.Section>
          {/* 3. Hapus 'height' dan 'fit' agar gambar tampil penuh */}
          <Image
            src={ticket.image}
            alt={ticket.name}
          />
        </Card.Section>

        {/* 4. Kembalikan warna teks ke warna gelap */}
        <Group justify="space-between" mt="md" mb="xs">
          <Text fw={700} size="xl" c="brand-primary.8">{ticket.name}</Text>
          <Badge color="brand-orange" variant="light" size="lg">
            Stok: {ticket.stock_left}
          </Badge>
        </Group>

        {/* 5. Kembalikan warna harga */}
        <Text size="lg" c="brand-orange.7" fw={700}>
          Rp {ticket.price.toLocaleString('id-ID')}
        </Text>

        {/* Tombol ini sudah benar (warna oranye) */}
        <Button 
          color="brand-orange" 
          fullWidth 
          mt="md" 
          radius="md" 
          size="lg"
          onClick={handlePurchase}
          disabled={ticket.stock_left === 0}
        >
          {ticket.stock_left === 0 ? "Habis" : "Beli Sekarang"}
        </Button>
      </Card>
    </>
  );
}