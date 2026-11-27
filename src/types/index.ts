export type ProductCategory =
  | 'Câmeras'
  | 'Kits CFTV'
  | 'Concertinas'
  | 'DVR/NVR'
  | 'Cabos e Fontes'
  | 'Acessórios';

export type CatalogFilterCategory =
  | 'Todos'
  | 'Câmeras'
  | 'Kits CFTV'
  | 'Concertinas'
  | 'DVR/NVR'
  | 'Acessórios';

export type PaymentMethod =
  | 'Pix'
  | 'Cartão de Crédito'
  | 'Cartão de Débito'
  | 'Dinheiro'
  | 'Boleto';

export type SaleStatus = 'Orçamento' | 'Pendente' | 'Pago' | 'Concluído/Instalado';

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: ProductCategory;
  costPrice: number;
  salePrice: number;
  stock: number;
  minStock: number;
  imageUrl: string;
  description: string;
  visibleOnSite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  document: string; // CPF ou CNPJ
  phone: string;
  email: string;
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  technicalNotes: string;
  createdAt: string;
}

export interface SaleItem {
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Sale {
  id: string;
  code: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  items: SaleItem[];
  productsSubtotal: number;
  laborFee: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: SaleStatus;
  stockDeducted: boolean;
  notes: string;
  date: string; // ISO YYYY-MM-DD
  createdAt: string;
}

export interface StoreSettings {
  companyName: string;
  whatsappPhone: string; // e.g. "(64) 3651-5191"
  whatsappDigits: string; // e.g. "556436515191"
  address: string;
  instagramHandle: string;
  instagramUrl: string;
  cityRegion: string;
}

export type QuoteServiceChoice = 'cameras' | 'concertina' | 'ambos';
export type ConcertinaType = 'Simples' | 'Dupla Clipada' | 'Flat' | 'Eletrificada';

export interface QuoteRequest {
  serviceType: QuoteServiceChoice;
  cameraCount: '2' | '4' | '8' | '8+';
  wallMeters: number;
  concertinaType: ConcertinaType;
  customerName: string;
  neighborhoodCity: string;
  notes?: string;
}

export type ToastVariant = 'success' | 'error' | 'info' | 'warning';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

export type AdminTab = 'overview' | 'sales' | 'customers' | 'inventory';

export interface WhatsAppPayload {
  title: string;
  phoneDisplay: string;
  url: string;
  message: string;
}
