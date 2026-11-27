import { Customer, Product, Sale, StoreSettings } from '../types';

export const PRODUCT_IMAGE_PRESETS = {
  logoBranca: '/src/assets/images/logo_assistec_branca.png',
  hero: '/src/assets/images/hero_security_cftv_1795806202029.jpg',
  heroLightMonitoring: '/src/assets/images/hero_light_monitoring_1795808626059.jpg',
  heroMonitoringCenter: '/src/assets/images/hero_monitoring_center_1795817760922.jpg',
  heroCutoutPtz: '/src/assets/images/hero_cutout_ptz.png',
  heroCutoutBullet: '/src/assets/images/hero_cutout_bullet.png',
  heroCutoutConcertinaNvr: '/src/assets/images/hero_cutout_concertina_nvr.png',
  cameraBullet: '/src/assets/images/prod_camera_bullet_1795806203036.jpg',
  kitCftv: '/src/assets/images/prod_kit_cftv_1795806204150.jpg',
  concertinaDupla: '/src/assets/images/prod_concertina_dupla_1795806204497.jpg',
  cameraWifi360: '/src/assets/images/prod_camera_wifi360_1795806204546.jpg',
  dvrFonte: '/src/assets/images/prod_dvr_fonte_1795806204511.jpg',
  serviceAlarme: '/src/assets/images/service_alarme_1795823134470.jpg',
  servicePortao: '/src/assets/images/service_portao_eletronico_1795823135733.jpg',
  serviceAssistencia: '/src/assets/images/service_assistencia_tecnica_1795823136009.jpg',
};

const STORAGE_KEYS = {
  products: 'assistec_quirinopolis_products_v1',
  customers: 'assistec_quirinopolis_customers_v1',
  sales: 'assistec_quirinopolis_sales_v1',
  settings: 'assistec_quirinopolis_settings_v1',
  auth: 'assistec_quirinopolis_admin_auth_v1',
};

export const DEFAULT_SETTINGS: StoreSettings = {
  companyName: 'Assistec Quirinópolis',
  whatsappPhone: '(64) 3651-5191',
  whatsappDigits: '556436515191',
  address: 'Rua Prof. Glicério da Cunha, 78 - Centro, Quirinópolis - GO',
  instagramHandle: '@assistecquirinopolis',
  instagramUrl: 'https://instagram.com/assistecquirinopolis',
  cityRegion: 'Quirinópolis - GO e Região',
};

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'prod-01',
    name: 'Câmera Bullet Full HD Infra 20m IP66',
    sku: 'AST-CAM-1080B',
    category: 'Câmeras',
    costPrice: 92.0,
    salePrice: 189.9,
    stock: 18,
    minStock: 6,
    imageUrl: PRODUCT_IMAGE_PRESETS.cameraBullet,
    description:
      'Resolução Full HD 1080p, visão noturna infravermelho inteligente até 20 metros, proteção externa contra chuva e poeira (IP66).',
    visibleOnSite: true,
    createdAt: '2026-08-10T09:00:00Z',
    updatedAt: '2026-11-20T14:30:00Z',
  },
  {
    id: 'prod-02',
    name: 'Kit 4 Câmeras Intelbras + DVR + HD 1TB',
    sku: 'AST-KIT-4CH1T',
    category: 'Kits CFTV',
    costPrice: 890.0,
    salePrice: 1649.0,
    stock: 7,
    minStock: 3,
    imageUrl: PRODUCT_IMAGE_PRESETS.kitCftv,
    description:
      'Sistema completo com 4 câmeras Full HD, gravador DVR 4 canais com acesso remoto via app no celular, HD 1TB Purple e conectores.',
    visibleOnSite: true,
    createdAt: '2026-08-15T10:00:00Z',
    updatedAt: '2026-11-24T11:20:00Z',
  },
  {
    id: 'prod-03',
    name: 'Rolo Concertina Dupla Clipada 45cm (10m)',
    sku: 'AST-CON-45DC',
    category: 'Concertinas',
    costPrice: 138.0,
    salePrice: 279.0,
    stock: 14,
    minStock: 5,
    imageUrl: PRODUCT_IMAGE_PRESETS.concertinaDupla,
    description:
      'Aço galvalume de alta resistência à corrosão com 3 clipes por espiral, lâminas perfurocortantes para proteção máxima de muros.',
    visibleOnSite: true,
    createdAt: '2026-08-18T08:45:00Z',
    updatedAt: '2026-11-25T16:10:00Z',
  },
  {
    id: 'prod-04',
    name: 'Concertina Simples 30cm Galvalume (10m)',
    sku: 'AST-CON-30SP',
    category: 'Concertinas',
    costPrice: 84.0,
    salePrice: 175.0,
    stock: 4,
    minStock: 6,
    imageUrl: PRODUCT_IMAGE_PRESETS.concertinaDupla,
    description:
      'Espiral simples em aço galvalume de 30cm ideal para muros residenciais e áreas comerciais com ótimo custo-benefício.',
    visibleOnSite: true,
    createdAt: '2026-09-02T11:15:00Z',
    updatedAt: '2026-11-26T09:00:00Z',
  },
  {
    id: 'prod-05',
    name: 'Câmera Wi-Fi 360º Externa Full Color',
    sku: 'AST-CAM-360WF',
    category: 'Câmeras',
    costPrice: 175.0,
    salePrice: 349.0,
    stock: 9,
    minStock: 4,
    imageUrl: PRODUCT_IMAGE_PRESETS.cameraWifi360,
    description:
      'Rotação motorizada 360°, visão noturna colorida, áudio bidirecional, detecção inteligente de movimento e alertas no smartphone.',
    visibleOnSite: true,
    createdAt: '2026-09-10T15:00:00Z',
    updatedAt: '2026-11-22T17:45:00Z',
  },
  {
    id: 'prod-06',
    name: 'Gravador DVR Multi HD 8 Canais 1080p',
    sku: 'AST-DVR-8CHHD',
    category: 'DVR/NVR',
    costPrice: 410.0,
    salePrice: 789.0,
    stock: 5,
    minStock: 3,
    imageUrl: PRODUCT_IMAGE_PRESETS.dvrFonte,
    description:
      'Compatível com 5 tecnologias (HDCVI, AHD, HDTVI, Analógica e IP), compressão H.265+, acesso rápido em nuvem e saída HDMI/VGA.',
    visibleOnSite: true,
    createdAt: '2026-09-20T13:30:00Z',
    updatedAt: '2026-11-19T10:05:00Z',
  },
  {
    id: 'prod-07',
    name: 'Fonte Colmeia Chaveada 12V 10A Metálica',
    sku: 'AST-FON-12V10A',
    category: 'Cabos e Fontes',
    costPrice: 42.0,
    salePrice: 94.9,
    stock: 3,
    minStock: 5,
    imageUrl: PRODUCT_IMAGE_PRESETS.dvrFonte,
    description:
      'Alimentação estabilizada para até 8 câmeras de segurança, proteção contra curto-circuito e sobrecarga, gabinete ventilado.',
    visibleOnSite: true,
    createdAt: '2026-10-05T09:10:00Z',
    updatedAt: '2026-11-25T14:22:00Z',
  },
  {
    id: 'prod-08',
    name: 'Kit 8 Câmeras 4K Fazenda & Galpão + NVR 2TB',
    sku: 'AST-KIT-8CH4K',
    category: 'Kits CFTV',
    costPrice: 2150.0,
    salePrice: 3890.0,
    stock: 2,
    minStock: 2,
    imageUrl: PRODUCT_IMAGE_PRESETS.kitCftv,
    description:
      'Projeto robusto para propriedades rurais e empresas: 8 câmeras IP 4K longo alcance 40m, NVR PoE 8 canais e HD 2TB de alta durabilidade.',
    visibleOnSite: true,
    createdAt: '2026-10-12T10:30:00Z',
    updatedAt: '2026-11-26T12:00:00Z',
  },
];

export const SEED_CUSTOMERS: Customer[] = [
  {
    id: 'cli-01',
    name: 'Fazenda Boa Esperança Agropecuária',
    document: '24.819.304/0001-52',
    phone: '(64) 99941-2810',
    email: 'adm@fazendaboaesperanca.com.br',
    street: 'Rodovia GO-206',
    number: 'Km 18',
    neighborhood: 'Zona Rural',
    city: 'Quirinópolis - GO',
    technicalNotes: 'NVR 8 canais instalado na sede e barracão de máquinas. Internet Starlink configurada para acesso remoto.',
    createdAt: '2026-07-12T10:00:00Z',
  },
  {
    id: 'cli-02',
    name: 'Roberto Carlos Mendonça',
    document: '482.910.371-84',
    phone: '(64) 99612-7745',
    email: 'roberto.mendonca@gmail.com',
    street: 'Rua Pedro Ludovico',
    number: '412',
    neighborhood: 'Centro',
    city: 'Quirinópolis - GO',
    technicalNotes: 'Muro perimetral de 40 metros com Concertina Dupla Clipada 45cm + Kit 4 câmeras Intelbras.',
    createdAt: '2026-08-22T14:20:00Z',
  },
  {
    id: 'cli-03',
    name: 'Supermercado União do Cerrado',
    document: '18.430.912/0001-19',
    phone: '(64) 3651-2940',
    email: 'gerencia@uniaocerrado.com.br',
    street: 'Av. Brasil',
    number: '1180',
    neighborhood: 'Setor Sol Nascente',
    city: 'Quirinópolis - GO',
    technicalNotes: 'DVR Intelbras 8 canais instalado no escritório; previsão de expansão para mais 4 câmeras no estacionamento.',
    createdAt: '2026-09-04T09:15:00Z',
  },
  {
    id: 'cli-04',
    name: 'Dra. Fernanda Alves Peixoto',
    document: '039.712.881-05',
    phone: '(64) 99984-1120',
    email: 'fernanda.odontologia@hotmail.com',
    street: 'Rua Rui Barbosa',
    number: '225',
    neighborhood: 'Centro',
    city: 'Quirinópolis - GO',
    technicalNotes: 'Clínica odontológica — 2 câmeras Wi-Fi 360° internas e 2 Bullet externas na fachada.',
    createdAt: '2026-10-08T16:40:00Z',
  },
  {
    id: 'cli-05',
    name: 'Oficina Mecânica Diesel Sul',
    document: '33.105.774/0001-68',
    phone: '(64) 99233-5409',
    email: 'financeiro@dieselsulgo.com.br',
    street: 'Av. Lázaro Xavier',
    number: '890',
    neighborhood: 'Jardim Progresso',
    city: 'Quirinópolis - GO',
    technicalNotes: 'Galpão com 60m de muro — orçamento aprovado para concertina dupla + 4 câmeras infravermelho.',
    createdAt: '2026-11-01T08:30:00Z',
  },
];

export const SEED_SALES: Sale[] = [
  {
    id: 'sale-01',
    code: 'VND-2026-014',
    customerId: 'cli-01',
    customerName: 'Fazenda Boa Esperança Agropecuária',
    customerPhone: '(64) 99941-2810',
    items: [
      {
        productId: 'prod-08',
        productName: 'Kit 8 Câmeras 4K Fazenda & Galpão + NVR 2TB',
        sku: 'AST-KIT-8CH4K',
        quantity: 1,
        unitPrice: 3890.0,
        subtotal: 3890.0,
      },
      {
        productId: 'prod-07',
        productName: 'Fonte Colmeia Chaveada 12V 10A Metálica',
        sku: 'AST-FON-12V10A',
        quantity: 1,
        unitPrice: 94.9,
        subtotal: 94.9,
      },
    ],
    productsSubtotal: 3984.9,
    laborFee: 850.0,
    discount: 134.9,
    total: 4700.0,
    paymentMethod: 'Pix',
    status: 'Concluído/Instalado',
    stockDeducted: true,
    notes: 'Instalação completa na sede rural e treinamento do app no celular do gerente.',
    date: '2026-08-24',
    createdAt: '2026-08-24T15:00:00Z',
  },
  {
    id: 'sale-02',
    code: 'VND-2026-015',
    customerId: 'cli-02',
    customerName: 'Roberto Carlos Mendonça',
    customerPhone: '(64) 99612-7745',
    items: [
      {
        productId: 'prod-02',
        productName: 'Kit 4 Câmeras Intelbras + DVR + HD 1TB',
        sku: 'AST-KIT-4CH1T',
        quantity: 1,
        unitPrice: 1649.0,
        subtotal: 1649.0,
      },
      {
        productId: 'prod-03',
        productName: 'Rolo Concertina Dupla Clipada 45cm (10m)',
        sku: 'AST-CON-45DC',
        quantity: 4,
        unitPrice: 279.0,
        subtotal: 1116.0,
      },
    ],
    productsSubtotal: 2765.0,
    laborFee: 680.0,
    discount: 95.0,
    total: 3350.0,
    paymentMethod: 'Cartão de Crédito',
    status: 'Concluído/Instalado',
    stockDeducted: true,
    notes: 'Parcelado em 4x sem juros. Garantia de 12 meses nos equipamentos.',
    date: '2026-09-14',
    createdAt: '2026-09-14T11:30:00Z',
  },
  {
    id: 'sale-03',
    code: 'VND-2026-016',
    customerId: 'cli-03',
    customerName: 'Supermercado União do Cerrado',
    customerPhone: '(64) 3651-2940',
    items: [
      {
        productId: 'prod-06',
        productName: 'Gravador DVR Multi HD 8 Canais 1080p',
        sku: 'AST-DVR-8CHHD',
        quantity: 1,
        unitPrice: 789.0,
        subtotal: 789.0,
      },
      {
        productId: 'prod-01',
        productName: 'Câmera Bullet Full HD Infra 20m IP66',
        sku: 'AST-CAM-1080B',
        quantity: 6,
        unitPrice: 189.9,
        subtotal: 1139.4,
      },
    ],
    productsSubtotal: 1928.4,
    laborFee: 520.0,
    discount: 48.4,
    total: 2400.0,
    paymentMethod: 'Boleto',
    status: 'Concluído/Instalado',
    stockDeducted: true,
    notes: 'Troca de DVR antigo e cabeamento estruturado nos caixas.',
    date: '2026-10-09',
    createdAt: '2026-10-09T17:10:00Z',
  },
  {
    id: 'sale-04',
    code: 'VND-2026-017',
    customerId: 'cli-04',
    customerName: 'Dra. Fernanda Alves Peixoto',
    customerPhone: '(64) 99984-1120',
    items: [
      {
        productId: 'prod-05',
        productName: 'Câmera Wi-Fi 360º Externa Full Color',
        sku: 'AST-CAM-360WF',
        quantity: 2,
        unitPrice: 349.0,
        subtotal: 698.0,
      },
      {
        productId: 'prod-01',
        productName: 'Câmera Bullet Full HD Infra 20m IP66',
        sku: 'AST-CAM-1080B',
        quantity: 2,
        unitPrice: 189.9,
        subtotal: 379.8,
      },
    ],
    productsSubtotal: 1077.8,
    laborFee: 280.0,
    discount: 0,
    total: 1357.8,
    paymentMethod: 'Pix',
    status: 'Pago',
    stockDeducted: true,
    notes: 'Agendado acabamento na recepção.',
    date: '2026-11-04',
    createdAt: '2026-11-04T10:15:00Z',
  },
  {
    id: 'sale-05',
    code: 'VND-2026-018',
    customerId: 'cli-05',
    customerName: 'Oficina Mecânica Diesel Sul',
    customerPhone: '(64) 99233-5409',
    items: [
      {
        productId: 'prod-03',
        productName: 'Rolo Concertina Dupla Clipada 45cm (10m)',
        sku: 'AST-CON-45DC',
        quantity: 6,
        unitPrice: 279.0,
        subtotal: 1674.0,
      },
      {
        productId: 'prod-02',
        productName: 'Kit 4 Câmeras Intelbras + DVR + HD 1TB',
        sku: 'AST-KIT-4CH1T',
        quantity: 1,
        unitPrice: 1649.0,
        subtotal: 1649.0,
      },
    ],
    productsSubtotal: 3323.0,
    laborFee: 750.0,
    discount: 173.0,
    total: 3900.0,
    paymentMethod: 'Cartão de Débito',
    status: 'Concluído/Instalado',
    stockDeducted: true,
    notes: '60 metros lineares de muro protegidos com hastes galvanizadas.',
    date: '2026-11-16',
    createdAt: '2026-11-16T14:50:00Z',
  },
  {
    id: 'sale-06',
    code: 'VND-2026-019',
    customerId: 'cli-02',
    customerName: 'Roberto Carlos Mendonça',
    customerPhone: '(64) 99612-7745',
    items: [
      {
        productId: 'prod-05',
        productName: 'Câmera Wi-Fi 360º Externa Full Color',
        sku: 'AST-CAM-360WF',
        quantity: 2,
        unitPrice: 349.0,
        subtotal: 698.0,
      },
    ],
    productsSubtotal: 698.0,
    laborFee: 160.0,
    discount: 0,
    total: 858.0,
    paymentMethod: 'Pix',
    status: 'Pago',
    stockDeducted: true,
    notes: 'Ampliação para área gourmet e portão lateral.',
    date: '2026-11-23',
    createdAt: '2026-11-23T09:40:00Z',
  },
  {
    id: 'sale-07',
    code: 'VND-2026-020',
    customerId: 'cli-03',
    customerName: 'Supermercado União do Cerrado',
    customerPhone: '(64) 3651-2940',
    items: [
      {
        productId: 'prod-01',
        productName: 'Câmera Bullet Full HD Infra 20m IP66',
        sku: 'AST-CAM-1080B',
        quantity: 4,
        unitPrice: 189.9,
        subtotal: 759.6,
      },
      {
        productId: 'prod-07',
        productName: 'Fonte Colmeia Chaveada 12V 10A Metálica',
        sku: 'AST-FON-12V10A',
        quantity: 1,
        unitPrice: 94.9,
        subtotal: 94.9,
      },
    ],
    productsSubtotal: 854.5,
    laborFee: 320.0,
    discount: 0,
    total: 1174.5,
    paymentMethod: 'Boleto',
    status: 'Orçamento',
    stockDeducted: false,
    notes: 'Aguardando aprovação da diretoria para ampliação do estacionamento.',
    date: '2026-11-26',
    createdAt: '2026-11-26T16:15:00Z',
  },
];

/**
 * Storage Service Abstraction
 * Currently backed by LocalStorage for instant persistence in preview.
 * Cleanly encapsulated so each method can be swapped to Firebase Firestore / Auth.
 */
function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJSON<T>(key: string, data: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors safely
  }
}

export const storageService = {
  getProducts(): Product[] {
    const stored = readJSON<Product[] | null>(STORAGE_KEYS.products, null);
    if (!stored || !Array.isArray(stored) || stored.length === 0) {
      writeJSON(STORAGE_KEYS.products, SEED_PRODUCTS);
      return SEED_PRODUCTS;
    }
    return stored;
  },

  saveProducts(products: Product[]): void {
    writeJSON(STORAGE_KEYS.products, products);
  },

  getCustomers(): Customer[] {
    const stored = readJSON<Customer[] | null>(STORAGE_KEYS.customers, null);
    if (!stored || !Array.isArray(stored)) {
      writeJSON(STORAGE_KEYS.customers, SEED_CUSTOMERS);
      return SEED_CUSTOMERS;
    }
    return stored;
  },

  saveCustomers(customers: Customer[]): void {
    writeJSON(STORAGE_KEYS.customers, customers);
  },

  getSales(): Sale[] {
    const stored = readJSON<Sale[] | null>(STORAGE_KEYS.sales, null);
    if (!stored || !Array.isArray(stored)) {
      writeJSON(STORAGE_KEYS.sales, SEED_SALES);
      return SEED_SALES;
    }
    return stored;
  },

  saveSales(sales: Sale[]): void {
    writeJSON(STORAGE_KEYS.sales, sales);
  },

  getSettings(): StoreSettings {
    const stored = readJSON<StoreSettings | null>(STORAGE_KEYS.settings, null);
    if (!stored) {
      writeJSON(STORAGE_KEYS.settings, DEFAULT_SETTINGS);
      return DEFAULT_SETTINGS;
    }
    return { ...DEFAULT_SETTINGS, ...stored };
  },

  saveSettings(settings: StoreSettings): void {
    writeJSON(STORAGE_KEYS.settings, settings);
  },

  isAdminAuthenticated(): boolean {
    try {
      return window.localStorage.getItem(STORAGE_KEYS.auth) === 'true';
    } catch {
      return false;
    }
  },

  setAdminAuthenticated(isAuth: boolean): void {
    try {
      if (isAuth) {
        window.localStorage.setItem(STORAGE_KEYS.auth, 'true');
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.auth);
      }
    } catch {
      // Ignore storage errors
    }
  },

  resetAllDemoData(): {
    products: Product[];
    customers: Customer[];
    sales: Sale[];
    settings: StoreSettings;
  } {
    writeJSON(STORAGE_KEYS.products, SEED_PRODUCTS);
    writeJSON(STORAGE_KEYS.customers, SEED_CUSTOMERS);
    writeJSON(STORAGE_KEYS.sales, SEED_SALES);
    writeJSON(STORAGE_KEYS.settings, DEFAULT_SETTINGS);
    return {
      products: SEED_PRODUCTS,
      customers: SEED_CUSTOMERS,
      sales: SEED_SALES,
      settings: DEFAULT_SETTINGS,
    };
  },
};
