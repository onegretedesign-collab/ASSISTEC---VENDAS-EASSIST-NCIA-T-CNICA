import { CatalogFilterCategory, Customer, Product, Sale, SaleItem, SaleStatus } from '../types';

export function shouldDeductStock(status: SaleStatus): boolean {
  return status === 'Pago' || status === 'Concluído/Instalado';
}

export interface StockTransitionResult {
  products: Product[];
  stockDeducted: boolean;
  insufficientItems: Array<{ productName: string; requested: number; available: number }>;
}

/**
 * Computes stock adjustments cleanly when creating or updating a sale.
 * - Prevents double deduction when transitioning between 'Pago' and 'Concluído/Instalado'.
 * - Restores stock if a previously deducted sale is moved back to 'Orçamento' or 'Pendente'.
 * - Validates available inventory before deducting.
 */
export function applySaleStockTransition(
  currentProducts: Product[],
  items: SaleItem[],
  wasDeducted: boolean,
  nextStatus: SaleStatus
): StockTransitionResult {
  const needsDeduction = shouldDeductStock(nextStatus);

  // Already in sync
  if (wasDeducted === needsDeduction) {
    return {
      products: currentProducts,
      stockDeducted: wasDeducted,
      insufficientItems: [],
    };
  }

  // Transition: not deducted -> deducted
  if (!wasDeducted && needsDeduction) {
    const insufficientItems: Array<{ productName: string; requested: number; available: number }> = [];
    const requestedById = new Map<string, number>();

    for (const item of items) {
      requestedById.set(item.productId, (requestedById.get(item.productId) ?? 0) + item.quantity);
    }

    for (const [productId, requested] of requestedById.entries()) {
      const product = currentProducts.find((p) => p.id === productId);
      if (!product) continue;
      if (product.stock < requested) {
        insufficientItems.push({
          productName: product.name,
          requested,
          available: product.stock,
        });
      }
    }

    if (insufficientItems.length > 0) {
      return {
        products: currentProducts,
        stockDeducted: false,
        insufficientItems,
      };
    }

    const now = new Date().toISOString();
    const updatedProducts = currentProducts.map((product) => {
      const qty = requestedById.get(product.id);
      if (!qty) return product;
      return {
        ...product,
        stock: Math.max(0, product.stock - qty),
        updatedAt: now,
      };
    });

    return {
      products: updatedProducts,
      stockDeducted: true,
      insufficientItems: [],
    };
  }

  // Transition: deducted -> not deducted (restore stock)
  const restoreById = new Map<string, number>();
  for (const item of items) {
    restoreById.set(item.productId, (restoreById.get(item.productId) ?? 0) + item.quantity);
  }
  const now = new Date().toISOString();
  const restoredProducts = currentProducts.map((product) => {
    const qty = restoreById.get(product.id);
    if (!qty) return product;
    return {
      ...product,
      stock: product.stock + qty,
      updatedAt: now,
    };
  });

  return {
    products: restoredProducts,
    stockDeducted: false,
    insufficientItems: [],
  };
}

export function filterCatalogProducts(
  products: Product[],
  category: CatalogFilterCategory,
  searchQuery: string
): Product[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return products.filter((product) => {
    // Public catalog strictly requires visibleOnSite AND stock > 0
    if (!product.visibleOnSite || product.stock <= 0) return false;

    if (category !== 'Todos') {
      if (category === 'Acessórios') {
        if (product.category !== 'Acessórios' && product.category !== 'Cabos e Fontes') {
          return false;
        }
      } else if (product.category !== category) {
        return false;
      }
    }

    if (normalizedQuery) {
      const haystack = `${product.name} ${product.description} ${product.sku} ${product.category}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) return false;
    }

    return true;
  });
}

export function getLowStockProducts(products: Product[]): Product[] {
  return products
    .filter((p) => p.stock <= p.minStock)
    .sort((a, b) => a.stock - b.stock);
}

export interface DashboardKpis {
  totalRevenue: number;
  monthlyRevenue: number;
  completedSalesCount: number;
  totalSalesCount: number;
  customersCount: number;
  lowStockCount: number;
}

export function computeDashboardKpis(
  sales: Sale[],
  customers: Customer[],
  products: Product[],
  referenceMonthPrefix?: string // e.g. '2026-11'
): DashboardKpis {
  const realizedSales = sales.filter((s) => s.status === 'Pago' || s.status === 'Concluído/Instalado');
  const totalRevenue = realizedSales.reduce((sum, s) => sum + s.total, 0);

  const monthPrefix =
    referenceMonthPrefix ||
    (() => {
      // Use latest sale month if present so KPIs always reflect current period meaningfully
      if (realizedSales.length > 0) {
        const sortedDates = realizedSales.map((s) => s.date).sort();
        return sortedDates[sortedDates.length - 1].slice(0, 7);
      }
      return new Date().toISOString().slice(0, 7);
    })();

  const monthlyRevenue = realizedSales
    .filter((s) => s.date.startsWith(monthPrefix))
    .reduce((sum, s) => sum + s.total, 0);

  return {
    totalRevenue: Number(totalRevenue.toFixed(2)),
    monthlyRevenue: Number(monthlyRevenue.toFixed(2)),
    completedSalesCount: realizedSales.length,
    totalSalesCount: sales.length,
    customersCount: customers.length,
    lowStockCount: getLowStockProducts(products).length,
  };
}

export interface ChartPoint {
  label: string;
  faturamento: number;
  vendas: number;
}

const MONTH_LABELS_PT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

export function buildMonthlySalesChartData(sales: Sale[]): ChartPoint[] {
  const realized = sales.filter((s) => s.status === 'Pago' || s.status === 'Concluído/Instalado');
  const map = new Map<string, { faturamento: number; vendas: number }>();

  for (const sale of realized) {
    const ym = sale.date.slice(0, 7); // YYYY-MM
    const prev = map.get(ym) ?? { faturamento: 0, vendas: 0 };
    map.set(ym, {
      faturamento: Number((prev.faturamento + sale.total).toFixed(2)),
      vendas: prev.vendas + 1,
    });
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([ym, stats]) => {
      const [year, monthStr] = ym.split('-');
      const monthIdx = Math.max(0, Math.min(11, Number(monthStr) - 1));
      return {
        label: `${MONTH_LABELS_PT[monthIdx]}/${year.slice(2)}`,
        faturamento: stats.faturamento,
        vendas: stats.vendas,
      };
    });
}

export function buildWeeklySalesChartData(sales: Sale[]): ChartPoint[] {
  const realized = sales
    .filter((s) => s.status === 'Pago' || s.status === 'Concluído/Instalado')
    .sort((a, b) => a.date.localeCompare(b.date));

  const buckets = [
    { label: 'Sem 1', faturamento: 0, vendas: 0 },
    { label: 'Sem 2', faturamento: 0, vendas: 0 },
    { label: 'Sem 3', faturamento: 0, vendas: 0 },
    { label: 'Sem 4', faturamento: 0, vendas: 0 },
  ];

  for (const sale of realized) {
    const day = Number(sale.date.slice(8, 10)) || 1;
    const idx = Math.min(3, Math.floor((day - 1) / 8));
    buckets[idx].faturamento = Number((buckets[idx].faturamento + sale.total).toFixed(2));
    buckets[idx].vendas += 1;
  }

  return buckets;
}
