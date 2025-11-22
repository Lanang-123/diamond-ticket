"use client"; // <-- Ini adalah kuncinya!

import Navbar from "@/components/layouts/Navbar";
import { Layout, Typography } from 'antd';
import { ReactNode } from "react";

const { Content } = Layout;
const { Title } = Typography;

export default function HomeClientWrapper({ children }: { children: ReactNode }) {
  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Navbar /> {/* <-- Navbar (Client) aman di sini */}
      <Content style={{ padding: '48px', maxWidth: 1200, margin: '0 auto', width: '100%' }}>
        <Title level={1} style={{ 
          textAlign: 'center', 
          color: '#023573',
          marginBottom: 48 
        }}>
          Tiket Tersedia
        </Title>
        {children} {/* <-- Di sinilah <TicketList> (Server) akan dirender */}
      </Content>
    </Layout>
  );
}