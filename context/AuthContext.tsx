"use client";
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import apiClient from '@/lib/apiClient';
import { UserProfile } from '@/lib/types'; // <-- Impor tipe baru

// --- PERUBAHAN TIPE DATA ---
interface AuthContextType {
  user: UserProfile | null; // <-- Tipe diganti
  token: string | null;
  login: (token: string) => void;
  logout: () => void;
  loading: boolean;
}
// --- AKHIR PERUBAHAN TIPE DATA ---

interface AuthProviderProps { children: ReactNode; }

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<UserProfile | null>(null); // <-- Tipe diganti
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // --- LOGIKA FETCH PROFIL SAAT REFRESH HALAMAN ---
  useEffect(() => {
    const storedToken = localStorage.getItem('authToken');
    if (storedToken) {
      setToken(storedToken);
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
      
      // Coba ambil profil
      apiClient.get<UserProfile>('/profile')
        .then(response => {
          setUser(response.data); // <-- Simpan data profil lengkap
        })
        .catch(err => {
          console.error("Token tersimpan tidak valid, logout:", err);
          // Tokennya ada tapi tidak valid (misal: kedaluwarsa)
          localStorage.removeItem('authToken');
          delete apiClient.defaults.headers.common['Authorization'];
          setUser(null);
        })
        .finally(() => {
          setLoading(false);
        });
        
    } else {
      // Tidak ada token, langsung berhenti loading
      setLoading(false);
    }
  }, []); // <-- Array kosong berarti hanya berjalan sekali saat app dimuat

  // --- LOGIKA LOGIN (SEKARANG JUGA FETCH PROFIL) ---
  const login = (token: string) => {
    localStorage.setItem('authToken', token);
    setToken(token);
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    
    setLoading(true); // Mulai loading saat login
    apiClient.get<UserProfile>('/profile')
      .then(response => {
        setUser(response.data); // <-- Simpan data profil lengkap
      })
      .catch(err => {
        console.error("Gagal fetch profil setelah login:", err);
        // Jika gagal, log out lagi (keamanan)
        logout(); 
      })
      .finally(() => {
        setLoading(false);
      });
  };

  // --- LOGIKA LOGOUT (SEKARANG MEMBERSIHKAN USER) ---
  const logout = () => {
    localStorage.removeItem('authToken');
    setToken(null);
    delete apiClient.defaults.headers.common['Authorization'];
    setUser(null); // <-- Bersihkan data profil
  };

  const value = { user, token, login, logout, loading };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook (tidak berubah)
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};