import TicketList from "@/components/tickets/TicketList";
import { Suspense } from "react";
import { Container, Title } from '@mantine/core';

export default function Home() {
  return (
    <Container size="xl" py="xl"> 
        <Title order={1} style={{ 
          textAlign: 'center', 
          color: 'white', // <-- GANTI DARI WARNA PRIMER KE PUTIH
          marginBottom: 48,
          // Efek bayangan agar teks lebih "pop"
          textShadow: '0 2px 10px rgba(0, 0, 0, 0.3)' 
        }}>
          Tiket Tersedia
        </Title>
        <Suspense fallback={<p style={{ textAlign: 'center' }}>Memuat tiket...</p>}>
          <TicketList />
        </Suspense>
      </Container>
  );
}