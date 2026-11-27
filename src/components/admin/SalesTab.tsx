import { FormEvent, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  MessageCircle,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { Customer, PaymentMethod, Product, Sale, SaleItem, SaleStatus } from '../../types';
import {
  calculateSaleTotals,
  formatCurrencyBRL,
  formatDateBR,
  formatPhoneBR,
} from '../../utils/formatters';
import { shouldDeductStock } from '../../utils/inventoryLogic';

interface SalesTabProps {
  sales: Sale[];
  customers: Customer[];
  products: Product[];
  onCreateSale: (
    payload: Omit<Sale, 'id' | 'code' | 'stockDeducted' | 'createdAt'>
  ) => { ok: boolean; error?: string };
  onUpdateSaleStatus: (saleId: string, nextStatus: SaleStatus) => void;
  onQuickCreateCustomer: (name: string, phone: string, city: string) => Customer;
  onSendReceiptWhatsApp: (sale: Sale) => void;
}

const ALL_STATUSES: SaleStatus[] = ['Orçamento', 'Pendente', 'Pago', 'Concluído/Instalado'];
const PAYMENT_METHODS: PaymentMethod[] = [
  'Pix',
  'Cartão de Crédito',
  'Cartão de Débito',
  'Dinheiro',
  'Boleto',
];

export function SalesTab({
  sales,
  customers,
  products,
  onCreateSale,
  onUpdateSaleStatus,
  onQuickCreateCustomer,
  onSendReceiptWhatsApp,
}: SalesTabProps) {
  const [statusFilter, setStatusFilter] = useState<'Todos' | SaleStatus>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [posOpen, setPosOpen] = useState(false);
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);

  // POS Modal State
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [quickCustomerMode, setQuickCustomerMode] = useState(false);
  const [quickName, setQuickName] = useState('');
  const [quickPhone, setQuickPhone] = useState('');
  const [quickCity, setQuickCity] = useState('Quirinópolis - GO');

  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedQty, setSelectedQty] = useState<string>('1');
  const [cartItems, setCartItems] = useState<SaleItem[]>([]);
  const [laborFee, setLaborFee] = useState<string>('0');
  const [discount, setDiscount] = useState<string>('0');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Pix');
  const [saleStatus, setSaleStatus] = useState<SaleStatus>('Pago');
  const [saleNotes, setSaleNotes] = useState('');
  const [posError, setPosError] = useState('');

  const filteredSales = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...sales]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .filter((sale) => {
        if (statusFilter !== 'Todos' && sale.status !== statusFilter) return false;
        if (q) {
          const hay = `${sale.code} ${sale.customerName} ${sale.paymentMethod}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
  }, [sales, statusFilter, searchQuery]);

  const { productsSubtotal, total } = useMemo(
    () =>
      calculateSaleTotals(
        cartItems,
        Number(laborFee) || 0,
        Number(discount) || 0
      ),
    [cartItems, laborFee, discount]
  );

  const openPosModal = () => {
    setSelectedCustomerId(customers[0]?.id ?? '');
    setQuickCustomerMode(false);
    setQuickName('');
    setQuickPhone('');
    setQuickCity('Quirinópolis - GO');
    const firstAvailable = products.find((p) => p.stock > 0) ?? products[0];
    setSelectedProductId(firstAvailable?.id ?? '');
    setSelectedQty('1');
    setCartItems([]);
    setLaborFee('0');
    setDiscount('0');
    setPaymentMethod('Pix');
    setSaleStatus('Pago');
    setSaleNotes('');
    setPosError('');
    setPosOpen(true);
  };

  const handleAddItemToCart = () => {
    const product = products.find((p) => p.id === selectedProductId);
    const qty = Math.max(1, Math.floor(Number(selectedQty) || 1));
    if (!product) return;

    setPosError('');
    setCartItems((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        const nextQty = existing.quantity + qty;
        return prev.map((i) =>
          i.productId === product.id
            ? { ...i, quantity: nextQty, subtotal: Number((nextQty * i.unitPrice).toFixed(2)) }
            : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          productName: product.name,
          sku: product.sku,
          quantity: qty,
          unitPrice: product.salePrice,
          subtotal: Number((qty * product.salePrice).toFixed(2)),
        },
      ];
    });
    setSelectedQty('1');
  };

  const handleUpdateCartQty = (productId: string, qty: number) => {
    const safeQty = Math.max(1, qty);
    setCartItems((prev) =>
      prev.map((i) =>
        i.productId === productId
          ? { ...i, quantity: safeQty, subtotal: Number((safeQty * i.unitPrice).toFixed(2)) }
          : i
      )
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCartItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const handleCreateQuickCustomer = () => {
    if (quickName.trim().length < 2) {
      setPosError('Informe o nome do cliente para o cadastro rápido.');
      return;
    }
    if (quickPhone.replace(/\D/g, '').length < 8) {
      setPosError('Informe um telefone/WhatsApp válido para o cadastro rápido.');
      return;
    }
    const created = onQuickCreateCustomer(
      quickName.trim(),
      formatPhoneBR(quickPhone),
      quickCity.trim() || 'Quirinópolis - GO'
    );
    setSelectedCustomerId(created.id);
    setQuickCustomerMode(false);
    setQuickName('');
    setQuickPhone('');
    setPosError('');
  };

  const handleSubmitSale = (e: FormEvent) => {
    e.preventDefault();
    const customer = customers.find((c) => c.id === selectedCustomerId);
    if (!customer) {
      setPosError('Selecione um cliente cadastrado ou faça o cadastro rápido.');
      return;
    }
    if (cartItems.length === 0) {
      setPosError('Adicione pelo menos 1 produto do estoque à venda.');
      return;
    }

    const result = onCreateSale({
      customerId: customer.id,
      customerName: customer.name,
      customerPhone: customer.phone,
      items: cartItems,
      productsSubtotal,
      laborFee: Math.max(0, Number(laborFee) || 0),
      discount: Math.max(0, Number(discount) || 0),
      total,
      paymentMethod,
      status: saleStatus,
      notes: saleNotes.trim(),
      date: new Date().toISOString().slice(0, 10),
    });

    if (!result.ok) {
      setPosError(result.error || 'Não foi possível registrar a venda.');
      return;
    }

    setPosOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <label htmlFor="sales-search" className="sr-only">
              Buscar vendas por cliente ou código
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="sales-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por cliente ou pedido..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto">
            {(['Todos', ...ALL_STATUSES] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === status
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={openPosModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-[#F97316] hover:bg-[#EA580C] rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Nova Venda</span>
        </button>
      </div>

      {/* Sales Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filteredSales.length === 0 ? (
          <div className="p-12 text-center">
            <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="mt-3 text-base font-bold text-slate-900">Nenhuma venda encontrada</h3>
            <p className="mt-1 text-sm text-slate-500">
              Ajuste o filtro ou registre um novo atendimento clicando em &ldquo;Nova Venda&rdquo;.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-3 px-5">Pedido</th>
                  <th className="py-3 px-4">Cliente</th>
                  <th className="py-3 px-4">Data</th>
                  <th className="py-3 px-4">Pagamento</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredSales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-5 font-mono text-xs font-semibold text-slate-700 whitespace-nowrap">
                      {sale.code}
                      {sale.stockDeducted && (
                        <span className="block text-[11px] font-sans font-normal text-emerald-700">
                          Estoque baixado
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900">{sale.customerName}</p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {sale.items.length} {sale.items.length === 1 ? 'item' : 'itens'}
                      </p>
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                      {formatDateBR(sale.date)}
                    </td>
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                      {sale.paymentMethod}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <label htmlFor={`status-${sale.id}`} className="sr-only">
                        Alterar status do pedido {sale.code}
                      </label>
                      <select
                        id={`status-${sale.id}`}
                        value={sale.status}
                        onChange={(e) =>
                          onUpdateSaleStatus(sale.id, e.target.value as SaleStatus)
                        }
                        className="text-xs font-semibold bg-[#F8FAFC] border border-slate-200 rounded-md px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                      >
                        {ALL_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-slate-900 whitespace-nowrap">
                      {formatCurrencyBRL(sale.total)}
                    </td>
                    <td className="py-3 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedSale(sale)}
                          aria-label={`Ver detalhes da venda ${sale.code}`}
                          className="p-2 text-slate-600 hover:text-[#0284C7] hover:bg-slate-100 rounded-lg transition-colors"
                          title="Ver detalhes"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onSendReceiptWhatsApp(sale)}
                          aria-label={`Enviar recibo da venda ${sale.code} no WhatsApp`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Recibo</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Sale Details Modal */}
      {selectedSale && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sale-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-[#0F172A] text-white flex items-center justify-between">
              <div>
                <h3 id="sale-detail-title" className="text-base font-bold">
                  Detalhes do Pedido {selectedSale.code}
                </h3>
                <p className="text-xs text-slate-300">
                  {formatDateBR(selectedSale.date)} · {selectedSale.status}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSale(null)}
                aria-label="Fechar detalhes da venda"
                className="p-1.5 text-slate-300 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-slate-500">Cliente</p>
                  <p className="font-semibold text-slate-900">{selectedSale.customerName}</p>
                  <p className="text-xs text-slate-500 font-mono tabular-nums">
                    {selectedSale.customerPhone}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Pagamento &amp; Estoque</p>
                  <p className="font-semibold text-slate-900">{selectedSale.paymentMethod}</p>
                  <p className="text-xs text-slate-600">
                    {selectedSale.stockDeducted
                      ? 'Baixa automática realizada'
                      : 'Aguardando confirmação para baixa'}
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <p className="text-xs font-semibold text-slate-500 mb-2">Itens do Pedido</p>
                <ul className="divide-y divide-slate-100 text-sm">
                  {selectedSale.items.map((item) => (
                    <li
                      key={item.productId}
                      className="py-2.5 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-slate-900 truncate">{item.productName}</p>
                        <p className="text-xs text-slate-500 font-mono tabular-nums">
                          {item.quantity}x {formatCurrencyBRL(item.unitPrice)}
                        </p>
                      </div>
                      <span className="font-mono tabular-nums font-semibold text-slate-900 shrink-0">
                        {formatCurrencyBRL(item.subtotal)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal Produtos</span>
                  <span className="font-mono tabular-nums">
                    {formatCurrencyBRL(selectedSale.productsSubtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Mão de Obra / Instalação</span>
                  <span className="font-mono tabular-nums">
                    {formatCurrencyBRL(selectedSale.laborFee)}
                  </span>
                </div>
                {selectedSale.discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Desconto</span>
                    <span className="font-mono tabular-nums">
                      -{formatCurrencyBRL(selectedSale.discount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-slate-200 text-base font-extrabold text-[#0F172A]">
                  <span>Total</span>
                  <span className="font-mono tabular-nums">
                    {formatCurrencyBRL(selectedSale.total)}
                  </span>
                </div>
              </div>

              {selectedSale.notes && (
                <div>
                  <p className="text-xs font-semibold text-slate-500">Observações</p>
                  <p className="text-sm text-slate-700 mt-1">{selectedSale.notes}</p>
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-[#F8FAFC] border-t border-slate-200 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedSale(null)}
                className="px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg"
              >
                Fechar
              </button>
              <button
                type="button"
                onClick={() => onSendReceiptWhatsApp(selectedSale)}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-bold text-white bg-[#F97316] hover:bg-[#EA580C] rounded-lg"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Enviar Recibo no WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POS / + Nova Venda Modal */}
      {posOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pos-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 bg-[#0F172A] text-white flex items-center justify-between shrink-0">
              <div>
                <h3 id="pos-modal-title" className="text-base font-bold">
                  Nova Venda / PDV Assistec
                </h3>
                <p className="text-xs text-slate-300">
                  Selecione o cliente, adicione os equipamentos e defina pagamento e status
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPosOpen(false)}
                aria-label="Fechar modal de nova venda"
                className="p-1.5 text-slate-300 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitSale} className="overflow-y-auto p-6 space-y-6">
              {/* Customer Picker / Quick Add */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="pos-customer" className="text-sm font-bold text-slate-900">
                    1. Cliente *
                  </label>
                  <button
                    type="button"
                    onClick={() => setQuickCustomerMode((v) => !v)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7] hover:underline"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>{quickCustomerMode ? 'Selecionar da lista' : 'Cadastro Rápido'}</span>
                  </button>
                </div>

                {!quickCustomerMode ? (
                  <select
                    id="pos-customer"
                    value={selectedCustomerId}
                    onChange={(e) => setSelectedCustomerId(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  >
                    <option value="">Selecione um cliente...</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} — {c.phone}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={quickName}
                      onChange={(e) => setQuickName(e.target.value)}
                      placeholder="Nome ou Empresa *"
                      aria-label="Nome do cliente rápido"
                      className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                    />
                    <input
                      type="text"
                      value={quickPhone}
                      onChange={(e) => setQuickPhone(formatPhoneBR(e.target.value))}
                      placeholder="(64) 99999-9999 *"
                      aria-label="Telefone do cliente rápido"
                      className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={handleCreateQuickCustomer}
                      className="px-4 py-2 text-sm font-bold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg"
                    >
                      Salvar Cliente
                    </button>
                  </div>
                )}
              </div>

              {/* Add Products from Stock */}
              <div className="space-y-3 pt-4 border-t border-slate-200">
                <span className="block text-sm font-bold text-slate-900">
                  2. Produtos do Estoque *
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-7">
                    <label htmlFor="pos-product" className="sr-only">
                      Escolher produto
                    </label>
                    <select
                      id="pos-product"
                      value={selectedProductId}
                      onChange={(e) => setSelectedProductId(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.stock} em estoque) — {formatCurrencyBRL(p.salePrice)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="pos-qty" className="sr-only">
                      Quantidade
                    </label>
                    <input
                      id="pos-qty"
                      type="number"
                      min={1}
                      value={selectedQty}
                      onChange={(e) => setSelectedQty(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <button
                      type="button"
                      onClick={handleAddItemToCart}
                      className="w-full h-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-bold text-white bg-[#0F172A] hover:bg-[#0284C7] rounded-lg transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Adicionar</span>
                    </button>
                  </div>
                </div>

                {/* Cart Items List */}
                {cartItems.length > 0 && (
                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-[#F8FAFC] border-b border-slate-200 text-xs text-slate-500">
                        <tr>
                          <th className="py-2 px-3">Produto</th>
                          <th className="py-2 px-3 w-24">Qtd</th>
                          <th className="py-2 px-3 text-right">Subtotal</th>
                          <th className="py-2 px-2 w-10" />
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {cartItems.map((item) => (
                          <tr key={item.productId}>
                            <td className="py-2.5 px-3">
                              <p className="font-medium text-slate-900">{item.productName}</p>
                              <p className="text-xs text-slate-500 font-mono tabular-nums">
                                {formatCurrencyBRL(item.unitPrice)} un.
                              </p>
                            </td>
                            <td className="py-2.5 px-3">
                              <input
                                type="number"
                                min={1}
                                value={item.quantity}
                                aria-label={`Quantidade de ${item.productName}`}
                                onChange={(e) =>
                                  handleUpdateCartQty(item.productId, Number(e.target.value) || 1)
                                }
                                className="w-16 px-2 py-1 text-sm font-mono tabular-nums border border-slate-300 rounded-md"
                              />
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono tabular-nums font-bold text-slate-900">
                              {formatCurrencyBRL(item.subtotal)}
                            </td>
                            <td className="py-2.5 px-2 text-right">
                              <button
                                type="button"
                                onClick={() => handleRemoveCartItem(item.productId)}
                                aria-label={`Remover ${item.productName}`}
                                className="p-1.5 text-slate-400 hover:text-red-600 rounded"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Financial & Status Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-slate-200">
                <div>
                  <label htmlFor="pos-labor" className="block text-xs font-bold text-slate-700 mb-1">
                    Mão de Obra / Instalação (R$)
                  </label>
                  <input
                    id="pos-labor"
                    type="number"
                    min={0}
                    step="0.01"
                    value={laborFee}
                    onChange={(e) => setLaborFee(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label
                    htmlFor="pos-discount"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Desconto (R$)
                  </label>
                  <input
                    id="pos-discount"
                    type="number"
                    min={0}
                    step="0.01"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label
                    htmlFor="pos-payment"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Forma de Pagamento
                  </label>
                  <select
                    id="pos-payment"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  >
                    {PAYMENT_METHODS.map((pm) => (
                      <option key={pm} value={pm}>
                        {pm}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="pos-status"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Status da Venda
                  </label>
                  <select
                    id="pos-status"
                    value={saleStatus}
                    onChange={(e) => setSaleStatus(e.target.value as SaleStatus)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  >
                    {ALL_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="pos-notes" className="block text-xs font-bold text-slate-700 mb-1">
                  Observações da Instalação / Venda
                </label>
                <input
                  id="pos-notes"
                  type="text"
                  value={saleNotes}
                  onChange={(e) => setSaleNotes(e.target.value)}
                  placeholder="Ex: Instalação agendada para sábado de manhã, garantia de 1 ano"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              {/* Automatic Stock Deduction Notice & Live Total */}
              <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="text-xs text-slate-600 flex items-start gap-2">
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      shouldDeductStock(saleStatus) ? 'text-emerald-600' : 'text-slate-400'
                    }`}
                  />
                  <span>
                    {shouldDeductStock(saleStatus)
                      ? 'Baixa automática ativa: ao finalizar com status Pago ou Concluído/Instalado, a quantidade vendida será descontada do Estoque.'
                      : 'Status Orçamento/Pendente: o estoque só será descontado quando o status mudar para Pago ou Concluído.'}
                  </span>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-xs text-slate-500">Total da Venda</p>
                  <p className="text-2xl font-extrabold text-[#0F172A] font-mono tabular-nums">
                    {formatCurrencyBRL(total)}
                  </p>
                </div>
              </div>

              {posError && (
                <p
                  role="alert"
                  className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5"
                >
                  {posError}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setPosOpen(false)}
                  className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-bold text-white bg-[#F97316] hover:bg-[#EA580C] rounded-lg"
                >
                  Finalizar Venda
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
