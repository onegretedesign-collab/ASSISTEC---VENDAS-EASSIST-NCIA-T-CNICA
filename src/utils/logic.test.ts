import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildProductWhatsAppMessage,
  buildQuoteWhatsAppMessage,
  buildSaleReceiptMessage,
  calculateMarginPercent,
  calculateSaleTotals,
  formatCpfCnpj,
  formatCurrencyBRL,
  formatDateBR,
  formatPhoneBR,
} from './formatters';
import {
  applySaleStockTransition,
  buildMonthlySalesChartData,
  computeDashboardKpis,
  filterCatalogProducts,
  getLowStockProducts,
  shouldDeductStock,
} from './inventoryLogic';
import { Customer, Product, Sale } from '../types';

const sampleProducts: Product[] = [
  {
    id: 'p1',
    name: 'Câmera Bullet Full HD Infra 20m',
    sku: 'AST-CAM-01',
    category: 'Câmeras',
    costPrice: 95,
    salePrice: 189.9,
    stock: 10,
    minStock: 4,
    imageUrl: '/img/p1.jpg',
    description: 'Câmera Full HD externa IP66',
    visibleOnSite: true,
    createdAt: '2026-10-01T10:00:00Z',
    updatedAt: '2026-10-01T10:00:00Z',
  },
  {
    id: 'p2',
    name: 'Rolo Concertina Dupla Clipada 45cm',
    sku: 'AST-CON-02',
    category: 'Concertinas',
    costPrice: 140,
    salePrice: 280,
    stock: 2,
    minStock: 3,
    imageUrl: '/img/p2.jpg',
    description: 'Aço galvalume 10 metros',
    visibleOnSite: true,
    createdAt: '2026-10-01T10:00:00Z',
    updatedAt: '2026-10-01T10:00:00Z',
  },
  {
    id: 'p3',
    name: 'Fonte Colmeia 12V 10A',
    sku: 'AST-FON-03',
    category: 'Cabos e Fontes',
    costPrice: 45,
    salePrice: 95,
    stock: 0,
    minStock: 5,
    imageUrl: '/img/p3.jpg',
    description: 'Fonte estabilizada metálica',
    visibleOnSite: true,
    createdAt: '2026-10-01T10:00:00Z',
    updatedAt: '2026-10-01T10:00:00Z',
  },
  {
    id: 'p4',
    name: 'DVR 8 Canais Interno',
    sku: 'AST-DVR-04',
    category: 'DVR/NVR',
    costPrice: 350,
    salePrice: 690,
    stock: 6,
    minStock: 2,
    imageUrl: '/img/p4.jpg',
    description: 'Gravador oculto da vitrine',
    visibleOnSite: false,
    createdAt: '2026-10-01T10:00:00Z',
    updatedAt: '2026-10-01T10:00:00Z',
  },
];

test('formatters produce Brazilian standard strings', () => {
  assert.match(formatCurrencyBRL(1250.5), /R\$\s?1\.250,50/);
  assert.equal(formatDateBR('2026-11-27'), '27/11/2026');
  assert.equal(formatPhoneBR('64999887766'), '(64) 99988-7766');
  assert.equal(formatPhoneBR('6436515191'), '(64) 3651-5191');
  assert.equal(formatCpfCnpj('12345678901'), '123.456.789-01');
  assert.equal(formatCpfCnpj('12345678000199'), '12.345.678/0001-99');
});

test('margin and sale total calculations handle labor and discounts accurately', () => {
  assert.equal(calculateMarginPercent(100, 200), 50);
  assert.equal(calculateMarginPercent(140, 280), 50);
  assert.equal(calculateMarginPercent(50, 0), 0);

  const totals = calculateSaleTotals(
    [
      { quantity: 2, unitPrice: 189.9 },
      { quantity: 1, unitPrice: 280 },
    ],
    250,
    59.8
  );
  assert.equal(totals.productsSubtotal, 659.8);
  assert.equal(totals.total, 850);
});

test('stock deduction transitions on Pago/Concluído, prevents double deduction, and restores when reverted', () => {
  assert.equal(shouldDeductStock('Orçamento'), false);
  assert.equal(shouldDeductStock('Pendente'), false);
  assert.equal(shouldDeductStock('Pago'), true);
  assert.equal(shouldDeductStock('Concluído/Instalado'), true);

  const saleItems = [
    {
      productId: 'p1',
      productName: 'Câmera Bullet Full HD Infra 20m',
      sku: 'AST-CAM-01',
      quantity: 3,
      unitPrice: 189.9,
      subtotal: 569.7,
    },
  ];

  // Deducts when moving to Pago
  const deducted = applySaleStockTransition(sampleProducts, saleItems, false, 'Pago');
  assert.equal(deducted.stockDeducted, true);
  assert.equal(deducted.insufficientItems.length, 0);
  assert.equal(deducted.products.find((p) => p.id === 'p1')?.stock, 7);

  // Does NOT double deduct when moving Pago -> Concluído/Instalado
  const stillDeducted = applySaleStockTransition(
    deducted.products,
    saleItems,
    true,
    'Concluído/Instalado'
  );
  assert.equal(stillDeducted.stockDeducted, true);
  assert.equal(stillDeducted.products.find((p) => p.id === 'p1')?.stock, 7);

  // Restores stock if reverted to Orçamento
  const restored = applySaleStockTransition(
    stillDeducted.products,
    saleItems,
    true,
    'Orçamento'
  );
  assert.equal(restored.stockDeducted, false);
  assert.equal(restored.products.find((p) => p.id === 'p1')?.stock, 10);

  // Blocks deduction when stock is insufficient
  const blocked = applySaleStockTransition(
    sampleProducts,
    [{ ...saleItems[0], quantity: 25 }],
    false,
    'Pago'
  );
  assert.equal(blocked.stockDeducted, false);
  assert.equal(blocked.insufficientItems.length, 1);
  assert.equal(blocked.products.find((p) => p.id === 'p1')?.stock, 10);
});

test('public catalog filter enforces visibleOnSite && stock > 0 and category/search matching', () => {
  const allPublic = filterCatalogProducts(sampleProducts, 'Todos', '');
  assert.deepEqual(
    allPublic.map((p) => p.id),
    ['p1', 'p2']
  );

  const onlyConcertinas = filterCatalogProducts(sampleProducts, 'Concertinas', 'dupla');
  assert.deepEqual(
    onlyConcertinas.map((p) => p.id),
    ['p2']
  );
});

test('low stock alerts, KPIs, and chart aggregation compute accurately', () => {
  const low = getLowStockProducts(sampleProducts);
  assert.deepEqual(
    low.map((p) => p.id),
    ['p3', 'p2']
  );

  const customers: Customer[] = [
    {
      id: 'c1',
      name: 'Fazenda Santa Clara',
      document: '12.345.678/0001-90',
      phone: '(64) 99911-2233',
      email: 'contato@santaclara.com.br',
      street: 'Rodovia GO-206',
      number: 'Km 12',
      neighborhood: 'Zona Rural',
      city: 'Quirinópolis - GO',
      technicalNotes: '8 câmeras externas',
      createdAt: '2026-10-02T09:00:00Z',
    },
  ];

  const sales: Sale[] = [
    {
      id: 's1',
      code: 'VND-1001',
      customerId: 'c1',
      customerName: 'Fazenda Santa Clara',
      customerPhone: '(64) 99911-2233',
      items: [],
      productsSubtotal: 1000,
      laborFee: 300,
      discount: 0,
      total: 1300,
      paymentMethod: 'Pix',
      status: 'Concluído/Instalado',
      stockDeducted: true,
      notes: '',
      date: '2026-11-12',
      createdAt: '2026-11-12T10:00:00Z',
    },
    {
      id: 's2',
      code: 'VND-1002',
      customerId: 'c1',
      customerName: 'Fazenda Santa Clara',
      customerPhone: '(64) 99911-2233',
      items: [],
      productsSubtotal: 500,
      laborFee: 0,
      discount: 0,
      total: 500,
      paymentMethod: 'Boleto',
      status: 'Orçamento',
      stockDeducted: false,
      notes: '',
      date: '2026-11-20',
      createdAt: '2026-11-20T10:00:00Z',
    },
  ];

  const kpis = computeDashboardKpis(sales, customers, sampleProducts, '2026-11');
  assert.equal(kpis.totalRevenue, 1300);
  assert.equal(kpis.monthlyRevenue, 1300);
  assert.equal(kpis.completedSalesCount, 1);
  assert.equal(kpis.customersCount, 1);
  assert.equal(kpis.lowStockCount, 2);

  const chart = buildMonthlySalesChartData(sales);
  assert.equal(chart.length, 1);
  assert.equal(chart[0].label, 'Nov/26');
  assert.equal(chart[0].faturamento, 1300);
});

test('WhatsApp message builders include key details', () => {
  const prodMsg = buildProductWhatsAppMessage(sampleProducts[0]);
  assert.match(prodMsg, /Câmera Bullet Full HD Infra 20m/);
  assert.match(prodMsg, /189,90/);

  const quoteMsg = buildQuoteWhatsAppMessage({
    serviceType: 'ambos',
    cameraCount: '8',
    wallMeters: 40,
    concertinaType: 'Dupla Clipada',
    customerName: 'Carlos Henrique',
    neighborhoodCity: 'Centro - Quirinópolis',
  });
  assert.match(quoteMsg, /Carlos Henrique/);
  assert.match(quoteMsg, /8 câmeras/);
  assert.match(quoteMsg, /40 metros lineares/);

  const receipt = buildSaleReceiptMessage({
    id: 's1',
    code: 'VND-1001',
    customerId: 'c1',
    customerName: 'Maria Silva',
    customerPhone: '(64) 99900-1122',
    items: [
      {
        productId: 'p1',
        productName: 'Câmera Bullet Full HD Infra 20m',
        sku: 'AST-CAM-01',
        quantity: 2,
        unitPrice: 189.9,
        subtotal: 379.8,
      },
    ],
    productsSubtotal: 379.8,
    laborFee: 150,
    discount: 29.8,
    total: 500,
    paymentMethod: 'Pix',
    status: 'Pago',
    stockDeducted: true,
    notes: '',
    date: '2026-11-27',
    createdAt: '2026-11-27T10:00:00Z',
  });
  assert.match(receipt, /VND-1001/);
  assert.match(receipt, /500,00/);
  assert.match(receipt, /Pix/);
});
