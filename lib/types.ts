// Tipe untuk API Etalase
export interface TicketType {
  id: number;
  name: string;
  price: number;
  image: string;
  stock_left: number;
}
export interface TicketApiResponse {
  success: boolean;
  data: TicketType[];
}

// Tipe untuk API Login
export interface LoginResponse {
  message: string;
  token: string;
}

// Tipe untuk API Register
export interface RegisterResponse {
  message: string;
}

// --- TAMBAHAN BARU ---
// Tipe untuk data profil dari GET /v1/profile
export interface UserProfile {
  id: number;
  name: string;
  email: string;
  joined_at: string; // Ini akan berupa string tanggal ISO
  // Tambahkan 'avatar' di sini nanti jika ada: avatar?: string | null;
}
// --- AKHIR TAMBAHAN ---

// Tipe untuk API Pembelian (Simulasi)
export interface PurchaseResponse {
  message: string;
  order: {
    status: string;
    ticket_code: string;
    ticket_name: string;
  }
}

// Tipe untuk Error
export interface ApiError {
  error: string;
}


export interface OrderItem {
  ID: number;
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt: string | null;
  OrderID: number;
  TicketTypeID: number;
  TicketTypeName: string;
  TicketPrice: number;
  TicketCode: string;
  ValidUntil: string;
}

export interface Order {
  ID: number;
  CreatedAt: string; 
  UpdatedAt: string;
  DeletedAt: string | null;
  UserID: number;
  Status: string;
  TotalAmount: number;
  OrderItems: OrderItem[]; 
}


export interface PaginatedOrdersResponse {
  data: Order[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}