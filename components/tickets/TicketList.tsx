"use client";
// Impor yang diperlukan untuk state dan data fetching
import { useState, useEffect } from 'react';
import { TicketType, TicketApiResponse } from '@/lib/types'; // (Pastikan TicketApiResponse ada)
import apiClient from '@/lib/apiClient'; // (Asumsi Anda punya ini)

// Impor komponen UI (tidak berubah)
import { Grid, Text, LoadingOverlay, Center, Alert } from '@mantine/core';
import { IconInfoCircle } from '@tabler/icons-react';
import TicketCard from './TicketCard';

// Hapus props dari sini
export default function TicketList() {
  // 1. Buat state internal untuk data, loading, dan error
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [loading, setLoading] = useState(true); // Mulai loading sebagai true
  const [error, setError] = useState<string | null>(null);

  // 2. Gunakan useEffect untuk mengambil data saat komponen dimuat
  useEffect(() => {
    // Buat fungsi async di dalam useEffect
    const fetchTickets = async () => {
      try {
        setLoading(true); // Set loading (meskipun sudah true, ini bagus untuk refetch)
        
        // Panggil API Anda menggunakan apiClient
        const response = await apiClient.get<TicketApiResponse>('/ticket-types');
        console.log(response.data)
        if (response.data && response.data.data) {
          
          setTickets(response.data.data); // Set data tiket
          
          
        } else {
          setTickets([]); // Set data kosong jika tidak ada
        }
        setError(null); // Hapus error jika sukses
      } catch (err: any) {
        // Tangani error jika gagal
        console.error("Gagal mengambil tiket:", err);
        setError("Tidak dapat memuat data tiket. Silakan coba lagi nanti.");
      } finally {
        // Hentikan loading setelah selesai (baik sukses maupun gagal)
        setLoading(false);
      }
    };

    fetchTickets();
  }, []); // <-- Array dependensi kosong berarti ini hanya berjalan sekali

  // 3. Semua logika render di bawah ini SAMA PERSIS
  // Tidak ada yang perlu diubah.

  // Loading state
  if (loading) {
    return (
      <div style={{ position: 'relative', minHeight: 200 }}>
        <LoadingOverlay 
          visible={true} 
          zIndex={1000} 
          overlayProps={{ radius: "sm", blur: 2 }} 
          loaderProps={{ type: 'bars' }}
        />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <Center style={{ padding: 50 }}>
        <Alert 
          variant="filled" 
          color="red" 
          title="Error"
          icon={<IconInfoCircle />}
          style={{ maxWidth: 500 }}
        >
          {error}
        </Alert>
      </Center>
    );
  }

  // Empty state
  if (!tickets || tickets.length === 0) {
    return (
      <Center style={{ padding: 50, minHeight: 300 }}>
        <div style={{ textAlign: 'center' }}>
          <IconInfoCircle size={48} color="gray" style={{ marginBottom: 16 }} />
          <Text c="dimmed" size="lg" fw={500}>
            Tidak ada tiket yang tersedia saat ini.
          </Text>
          <Text c="dimmed" size="sm" mt="xs">
            Silakan coba lagi nanti atau hubungi administrator.
          </Text>
        </div>
      </Center>
    );
  }

  return (
    <Grid 
      gutter={{ 
        base: 'md',
        sm: 'lg',
        md: 'xl',
        lg: 'xl'
      }} 
      justify="center"
      align="stretch"
    >
      {tickets.map((ticket) => (
        <Grid.Col 
          key={ticket.id}
          span={{
            base: 12,
            xs: 6,
            sm: 6,
            md: 6,
            lg: 4,
            xl: 4
          }}
        >
          <TicketCard ticket={ticket} />
        </Grid.Col>
      ))}
    </Grid>
  );
}
