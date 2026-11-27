import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AdminTab,
  Customer,
  Product,
  QuoteRequest,
  QuoteServiceChoice,
  Sale,
  SaleStatus,
  StoreSettings,
  ToastMessage,
  ToastVariant,
  WhatsAppPayload,
} from './types';
import { storageService } from './services/storageService';
import {
  buildProductWhatsAppMessage,
  buildQuoteWhatsAppMessage,
  buildSaleReceiptMessage,
  buildWhatsAppUrl,
  sanitizePhoneForWhatsApp,
} from './utils/formatters';
import {
  applySaleStockTransition,
  filterCatalogProducts,
  getLowStockProducts,
} from './utils/inventoryLogic';
import { ToastContainer } from './components/common/ToastContainer';
import { WhatsAppPreviewModal } from './components/common/WhatsAppPreviewModal';
import { PublicHeader } from './components/public/PublicHeader';
import { HeroSection } from './components/public/HeroSection';
import { ServicesSection } from './components/public/ServicesSection';
import { CatalogSection } from './components/public/CatalogSection';
import { QuoteSimulatorSection } from './components/public/QuoteSimulatorSection';
import { AboutFooterSection } from './components/public/AboutFooterSection';
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminLayout } from './components/admin/AdminLayout';
import { OverviewTab } from './components/admin/OverviewTab';
import { SalesTab } from './components/admin/SalesTab';
import { CustomersTab } from './components/admin/CustomersTab';
import { InventoryTab } from './components/admin/InventoryTab';
import { SettingsModal } from './components/admin/SettingsModal';

type AppView = 'public' | 'admin-login' | 'admin';

export default function App() {
  const [products, setProducts] = useState<Product[]>(() => storageService.getProducts());
  const [customers, setCustomers] = useState<Customer[]>(() => storageService.getCustomers());
  const [sales, setSales] = useState<Sale[]>(() => storageService.getSales());
  const [settings, setSettings] = useState<StoreSettings>(() => storageService.getSettings());

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    storageService.isAdminAuthenticated()
  );

  const [view, setView] = useState<AppView>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('admin') === '1' || params.get('autostart') === '1') {
      return storageService.isAdminAuthenticated() ? 'admin' : 'admin-login';
    }
    return 'public';
  });

  const [activeAdminTab, setActiveAdminTab] = useState<AdminTab>('overview');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [preselectedQuoteService, setPreselectedQuoteService] =
    useState<QuoteServiceChoice | null>(null);
  const [whatsAppPayload, setWhatsAppPayload] = useState<WhatsAppPayload | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist changes to LocalStorage (structured to swap cleanly to Firebase Firestore)
  useEffect(() => {
    storageService.saveProducts(products);
  }, [products]);

  useEffect(() => {
    storageService.saveCustomers(customers);
  }, [customers]);

  useEffect(() => {
    storageService.saveSales(sales);
  }, [sales]);

  useEffect(() => {
    storageService.saveSettings(settings);
  }, [settings]);

  const showToast = useCallback((title: string, description?: string, variant: ToastVariant = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const visiblePublicProductsCount = useMemo(
    () => filterCatalogProducts(products, 'Todos', '').length,
    [products]
  );

  const lowStockCount = useMemo(() => getLowStockProducts(products).length, [products]);

  // Navigation Handlers
  const handleOpenAdmin = () => {
    setView(isAuthenticated ? 'admin' : 'admin-login');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    storageService.setAdminAuthenticated(true);
    setView('admin');
    showToast('Bem-vindo ao Painel Assistec', 'Autenticação concluída com sucesso.', 'success');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    storageService.setAdminAuthenticated(false);
    setView('public');
    showToast('Sessão encerrada', 'Você retornou ao site público.', 'info');
  };

  const handleBackToSite = () => {
    setView('public');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Public WhatsApp Handlers
  const handleQuickWhatsApp = () => {
    const message = `Olá, ${settings.companyName}! Gostaria de solicitar um orçamento de segurança eletrônica (CFTV / Concertina).`;
    setWhatsAppPayload({
      title: 'Atendimento via WhatsApp',
      phoneDisplay: settings.whatsappPhone,
      message,
      url: buildWhatsAppUrl(settings.whatsappDigits, message),
    });
  };

  const handleBuyProductWhatsApp = (product: Product) => {
    const message = buildProductWhatsAppMessage(product);
    setWhatsAppPayload({
      title: 'Comprar / Orçar Produto',
      phoneDisplay: settings.whatsappPhone,
      message,
      url: buildWhatsAppUrl(settings.whatsappDigits, message),
    });
  };

  const handleSelectServiceQuote = (service: QuoteServiceChoice) => {
    setPreselectedQuoteService(service);
    const el = document.getElementById('simulador');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSubmitQuote = (quote: QuoteRequest) => {
    const message = buildQuoteWhatsAppMessage(quote);
    setWhatsAppPayload({
      title: 'Solicitação de Orçamento Pronta',
      phoneDisplay: settings.whatsappPhone,
      message,
      url: buildWhatsAppUrl(settings.whatsappDigits, message),
    });
    showToast('Orçamento montado', 'Revise o resumo e envie diretamente pelo WhatsApp.', 'success');
  };

  // Inventory CRUD Handlers
  const handleSaveProduct = (
    data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>,
    editingId?: string
  ) => {
    const now = new Date().toISOString();
    if (editingId) {
      setProducts((prev) =>
        prev.map((p) => (p.id === editingId ? { ...p, ...data, updatedAt: now } : p))
      );
      showToast('Produto atualizado', `${data.name} salvo no estoque.`, 'success');
    } else {
      const created: Product = {
        ...data,
        id: `prod-${Date.now()}`,
        createdAt: now,
        updatedAt: now,
      };
      setProducts((prev) => [created, ...prev]);
      showToast('Produto cadastrado', `${data.name} adicionado ao estoque.`, 'success');
    }
  };

  const handleDeleteProduct = (productId: string) => {
    const target = products.find((p) => p.id === productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    showToast('Produto removido', target ? `${target.name} excluído.` : undefined, 'info');
  };

  const handleAdjustStock = (productId: string, delta: number) => {
    const now = new Date().toISOString();
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId ? { ...p, stock: Math.max(0, p.stock + delta), updatedAt: now } : p
      )
    );
    showToast(
      'Estoque atualizado',
      delta > 0 ? 'Entrada manual registrada (+1 un.).' : 'Saída manual registrada (-1 un.).',
      'info'
    );
  };

  const handleToggleProductVisibility = (productId: string) => {
    const target = products.find((p) => p.id === productId);
    const now = new Date().toISOString();
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId ? { ...p, visibleOnSite: !p.visibleOnSite, updatedAt: now } : p
      )
    );
    if (target) {
      showToast(
        target.visibleOnSite ? 'Produto ocultado da vitrine' : 'Produto visível na vitrine',
        target.name,
        'info'
      );
    }
  };

  // Customer CRM Handlers
  const handleSaveCustomer = (
    data: Omit<Customer, 'id' | 'createdAt'>,
    editingId?: string
  ) => {
    if (editingId) {
      setCustomers((prev) => prev.map((c) => (c.id === editingId ? { ...c, ...data } : c)));
      showToast('Cliente atualizado', `${data.name} atualizado no CRM.`, 'success');
    } else {
      const created: Customer = {
        ...data,
        id: `cli-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setCustomers((prev) => [created, ...prev]);
      showToast('Cliente cadastrado', `${data.name} salvo no CRM.`, 'success');
    }
  };

  const handleQuickCreateCustomer = (name: string, phone: string, city: string): Customer => {
    const created: Customer = {
      id: `cli-${Date.now()}`,
      name,
      document: '',
      phone,
      email: '',
      street: '',
      number: '',
      neighborhood: '',
      city,
      technicalNotes: '',
      createdAt: new Date().toISOString(),
    };
    setCustomers((prev) => [created, ...prev]);
    showToast('Cliente salvo', `${name} cadastrado e selecionado na venda.`, 'success');
    return created;
  };

  const handleDeleteCustomer = (customerId: string) => {
    const target = customers.find((c) => c.id === customerId);
    setCustomers((prev) => prev.filter((c) => c.id !== customerId));
    showToast('Cliente excluído', target?.name, 'info');
  };

  const handleContactCustomerWhatsApp = (customer: Customer) => {
    const message = `Olá, ${customer.name}! Aqui é da equipe ${settings.companyName}. Como podemos ajudar no seu sistema de segurança?`;
    setWhatsAppPayload({
      title: `Contato com ${customer.name}`,
      phoneDisplay: customer.phone,
      message,
      url: buildWhatsAppUrl(sanitizePhoneForWhatsApp(customer.phone), message),
    });
  };

  // Sales & Automatic Stock Deduction Handlers
  const handleCreateSale = (
    payload: Omit<Sale, 'id' | 'code' | 'stockDeducted' | 'createdAt'>
  ): { ok: boolean; error?: string } => {
    const transition = applySaleStockTransition(products, payload.items, false, payload.status);

    if (transition.insufficientItems.length > 0) {
      const detail = transition.insufficientItems
        .map((i) => `${i.productName} (solicitado: ${i.requested}, disponível: ${i.available})`)
        .join('; ');
      return {
        ok: false,
        error: `Estoque insuficiente para baixar automaticamente: ${detail}.`,
      };
    }

    const nextNumber = sales.length + 14;
    const newSale: Sale = {
      ...payload,
      id: `sale-${Date.now()}`,
      code: `VND-2026-${String(nextNumber).padStart(3, '0')}`,
      stockDeducted: transition.stockDeducted,
      createdAt: new Date().toISOString(),
    };

    if (transition.stockDeducted) {
      setProducts(transition.products);
    }
    setSales((prev) => [newSale, ...prev]);

    showToast(
      `Venda ${newSale.code} registrada`,
      transition.stockDeducted
        ? 'Baixa automática realizada no estoque de produtos.'
        : 'Salva como orçamento/pendente sem baixar estoque.',
      'success'
    );

    return { ok: true };
  };

  const handleUpdateSaleStatus = (saleId: string, nextStatus: SaleStatus) => {
    const target = sales.find((s) => s.id === saleId);
    if (!target || target.status === nextStatus) return;

    const transition = applySaleStockTransition(
      products,
      target.items,
      target.stockDeducted,
      nextStatus
    );

    if (transition.insufficientItems.length > 0) {
      const detail = transition.insufficientItems
        .map((i) => `${i.productName} (disp: ${i.available})`)
        .join(', ');
      showToast('Estoque insuficiente', `Não foi possível dar baixa em: ${detail}`, 'error');
      return;
    }

    if (transition.products !== products) {
      setProducts(transition.products);
    }

    setSales((prev) =>
      prev.map((s) =>
        s.id === saleId
          ? { ...s, status: nextStatus, stockDeducted: transition.stockDeducted }
          : s
      )
    );

    const stockNote =
      !target.stockDeducted && transition.stockDeducted
        ? ' Baixa automática aplicada no estoque.'
        : target.stockDeducted && !transition.stockDeducted
          ? ' Itens estornados ao estoque.'
          : '';

    showToast(`Status atualizado: ${nextStatus}`, `${target.code}.${stockNote}`, 'success');
  };

  const handleSendReceiptWhatsApp = (sale: Sale) => {
    const message = buildSaleReceiptMessage(sale, settings.companyName);
    const phoneTarget = sale.customerPhone || settings.whatsappPhone;
    setWhatsAppPayload({
      title: `Recibo ${sale.code} — ${sale.customerName}`,
      phoneDisplay: phoneTarget,
      message,
      url: buildWhatsAppUrl(sanitizePhoneForWhatsApp(phoneTarget), message),
    });
  };

  // Store Settings Handlers
  const handleSaveSettings = (nextSettings: StoreSettings) => {
    setSettings(nextSettings);
    showToast('Configurações salvas', 'Dados de contato atualizados no site público.', 'success');
  };

  const handleResetDemoData = () => {
    const restored = storageService.resetAllDemoData();
    setProducts(restored.products);
    setCustomers(restored.customers);
    setSales(restored.sales);
    setSettings(restored.settings);
    showToast('Dados demo restaurados', 'Produtos, clientes e vendas iniciais recarregados.', 'info');
  };

  return (
    <>
      {view === 'public' && (
        <div className="min-h-screen flex flex-col bg-[#F4F6F9] text-[#0F172A]">
          <PublicHeader onOpenAdmin={handleOpenAdmin} onQuickWhatsApp={handleQuickWhatsApp} />
          <main className="flex-1">
            <HeroSection
              visibleProductCount={visiblePublicProductsCount}
              settings={settings}
              onQuickWhatsApp={handleQuickWhatsApp}
            />
            <ServicesSection onSelectServiceQuote={handleSelectServiceQuote} />
            <CatalogSection
              products={products}
              onBuyProductWhatsApp={handleBuyProductWhatsApp}
            />
            <QuoteSimulatorSection
              preselectedService={preselectedQuoteService}
              onSubmitQuote={handleSubmitQuote}
            />
            <AboutFooterSection
              settings={settings}
              onQuickWhatsApp={handleQuickWhatsApp}
              onOpenAdmin={handleOpenAdmin}
            />
          </main>
        </div>
      )}

      {view === 'admin-login' && (
        <AdminLogin onLoginSuccess={handleLoginSuccess} onBackToSite={handleBackToSite} />
      )}

      {view === 'admin' && (
        <AdminLayout
          activeTab={activeAdminTab}
          onSelectTab={setActiveAdminTab}
          onBackToSite={handleBackToSite}
          onLogout={handleLogout}
          onOpenSettings={() => setSettingsOpen(true)}
          lowStockCount={lowStockCount}
        >
          {activeAdminTab === 'overview' && (
            <OverviewTab
              sales={sales}
              customers={customers}
              products={products}
              onNavigateTab={setActiveAdminTab}
            />
          )}

          {activeAdminTab === 'sales' && (
            <SalesTab
              sales={sales}
              customers={customers}
              products={products}
              onCreateSale={handleCreateSale}
              onUpdateSaleStatus={handleUpdateSaleStatus}
              onQuickCreateCustomer={handleQuickCreateCustomer}
              onSendReceiptWhatsApp={handleSendReceiptWhatsApp}
            />
          )}

          {activeAdminTab === 'customers' && (
            <CustomersTab
              customers={customers}
              sales={sales}
              onSaveCustomer={handleSaveCustomer}
              onDeleteCustomer={handleDeleteCustomer}
              onContactCustomerWhatsApp={handleContactCustomerWhatsApp}
            />
          )}

          {activeAdminTab === 'inventory' && (
            <InventoryTab
              products={products}
              onSaveProduct={handleSaveProduct}
              onDeleteProduct={handleDeleteProduct}
              onAdjustStock={handleAdjustStock}
              onToggleVisibility={handleToggleProductVisibility}
            />
          )}
        </AdminLayout>
      )}

      {settingsOpen && (
        <SettingsModal
          settings={settings}
          onSave={handleSaveSettings}
          onResetDemoData={handleResetDemoData}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      <WhatsAppPreviewModal
        payload={whatsAppPayload}
        onClose={() => setWhatsAppPayload(null)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
