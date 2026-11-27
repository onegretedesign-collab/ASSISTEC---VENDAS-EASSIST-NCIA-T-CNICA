import { Product, QuoteRequest, Sale } from '../types';

export function formatCurrencyBRL(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

export function formatDateBR(dateStr: string): string {
  if (!dateStr) return '—';
  // Support YYYY-MM-DD safely without UTC shift
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr);
  if (isoMatch) {
    return `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1]}`;
  }
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat('pt-BR').format(d);
}

export function formatPhoneBR(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function formatCpfCnpj(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 14);
  if (digits.length <= 11) {
    return digits
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  }
  return digits
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
}

export function sanitizePhoneForWhatsApp(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '556436515191';
  if (digits.startsWith('55') && digits.length >= 12) return digits;
  return `55${digits}`;
}

export function calculateMarginPercent(costPrice: number, salePrice: number): number {
  if (!Number.isFinite(salePrice) || salePrice <= 0) return 0;
  const cost = Number.isFinite(costPrice) ? costPrice : 0;
  return Number((((salePrice - cost) / salePrice) * 100).toFixed(1));
}

export function calculateSaleTotals(
  items: Array<{ quantity: number; unitPrice: number }>,
  laborFee: number,
  discount: number
): { productsSubtotal: number; total: number } {
  const productsSubtotal = items.reduce(
    (sum, item) => sum + Math.max(0, item.quantity) * Math.max(0, item.unitPrice),
    0
  );
  const safeLabor = Number.isFinite(laborFee) ? Math.max(0, laborFee) : 0;
  const safeDiscount = Number.isFinite(discount) ? Math.max(0, discount) : 0;
  const total = Math.max(0, Number((productsSubtotal + safeLabor - safeDiscount).toFixed(2)));
  return {
    productsSubtotal: Number(productsSubtotal.toFixed(2)),
    total,
  };
}

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const cleanDigits = sanitizePhoneForWhatsApp(phoneDigits);
  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(message)}`;
}

export function buildProductWhatsAppMessage(product: Product): string {
  return [
    `Olá, Assistec Quirinópolis!`,
    `Tenho interesse no produto do catálogo:`,
    `• Produto: ${product.name} (${product.sku})`,
    `• Categoria: ${product.category}`,
    `• Valor anunciado: ${formatCurrencyBRL(product.salePrice)}`,
    ``,
    `Gostaria de verificar disponibilidade e orçamento com instalação.`,
  ].join('\n');
}

export function buildQuoteWhatsAppMessage(quote: QuoteRequest): string {
  const lines: string[] = [
    `Olá, Assistec Quirinópolis! Gostaria de solicitar um orçamento:`,
    ``,
    `• Cliente: ${quote.customerName.trim()}`,
    `• Bairro / Cidade: ${quote.neighborhoodCity.trim()}`,
  ];

  if (quote.serviceType === 'cameras' || quote.serviceType === 'ambos') {
    const camLabel = quote.cameraCount === '8+' ? 'Mais de 8 câmeras' : `${quote.cameraCount} câmeras`;
    lines.push(`• Sistema CFTV: ${camLabel}`);
  }

  if (quote.serviceType === 'concertina' || quote.serviceType === 'ambos') {
    lines.push(`• Concertina: ${quote.concertinaType} — aprox. ${quote.wallMeters} metros lineares`);
  }

  if (quote.serviceType === 'ambos') {
    lines.push(`• Pacote: Proteção Completa (CFTV + Concertina)`);
  }

  if (quote.notes && quote.notes.trim()) {
    lines.push(`• Observações: ${quote.notes.trim()}`);
  }

  lines.push(``, `Aguardo o retorno para agendar a visita técnica.`);
  return lines.join('\n');
}

export function buildSaleReceiptMessage(sale: Sale, companyName = 'Assistec Quirinópolis'): string {
  const itemLines = sale.items.map(
    (item) => `  - ${item.quantity}x ${item.productName}: ${formatCurrencyBRL(item.subtotal)}`
  );

  const lines: string[] = [
    `*${companyName} — Comprovante de Atendimento*`,
    `Pedido: ${sale.code} | Data: ${formatDateBR(sale.date)}`,
    `Cliente: ${sale.customerName}`,
    `Status: ${sale.status}`,
    ``,
    `*Itens:*`,
    ...itemLines,
    ``,
    `Subtotal Produtos: ${formatCurrencyBRL(sale.productsSubtotal)}`,
  ];

  if (sale.laborFee > 0) {
    lines.push(`Mão de Obra / Instalação: ${formatCurrencyBRL(sale.laborFee)}`);
  }
  if (sale.discount > 0) {
    lines.push(`Desconto: -${formatCurrencyBRL(sale.discount)}`);
  }

  lines.push(
    `*Total: ${formatCurrencyBRL(sale.total)}*`,
    `Forma de Pagamento: ${sale.paymentMethod}`,
    ``,
    `Obrigado pela preferência! Qualquer suporte técnico, conte com a ${companyName}.`
  );

  return lines.join('\n');
}
