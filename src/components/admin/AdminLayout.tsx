import { ReactNode, useState } from 'react';
import {
  Boxes,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShoppingBag,
  Users,
  X,
} from 'lucide-react';
import { AdminTab } from '../../types';
import { PRODUCT_IMAGE_PRESETS } from '../../services/storageService';

interface AdminLayoutProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  onBackToSite: () => void;
  onLogout: () => void;
  onOpenSettings: () => void;
  lowStockCount: number;
  children: ReactNode;
}

const TAB_TITLES: Record<AdminTab, { title: string; subtitle: string }> = {
  overview: {
    title: 'Visão Geral',
    subtitle: 'Indicadores financeiros, vendas recentes e alertas de reposição',
  },
  sales: {
    title: 'Controle de Vendas',
    subtitle: 'PDV rápido com baixa automática de estoque e envio de recibo',
  },
  customers: {
    title: 'Clientes (CRM)',
    subtitle: 'Base de clientes, endereços de instalação e histórico de compras',
  },
  inventory: {
    title: 'Estoque de Produtos',
    subtitle: 'Controle de entradas, margem de lucro e vitrine do site público',
  },
};

export function AdminLayout({
  activeTab,
  onSelectTab,
  onBackToSite,
  onLogout,
  onOpenSettings,
  lowStockCount,
  children,
}: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard; alert?: number }> = [
    { id: 'overview', label: 'Visão Geral', icon: LayoutDashboard },
    { id: 'sales', label: 'Controle de Vendas', icon: ShoppingBag },
    { id: 'customers', label: 'Clientes (CRM)', icon: Users },
    { id: 'inventory', label: 'Estoque de Produtos', icon: Boxes, alert: lowStockCount },
  ];

  const handleNavClick = (tab: AdminTab) => {
    onSelectTab(tab);
    setSidebarOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0F172A] text-slate-200">
      {/* Brand Header with Dedicated Logo Space */}
      <div className="relative px-5 pt-7 pb-6 border-b border-slate-800/90">
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Fechar menu lateral"
          className="lg:hidden absolute top-4 right-4 p-1.5 text-slate-400 hover:text-white rounded-md"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-start">
          <img
            src={PRODUCT_IMAGE_PRESETS.logoBranca}
            alt="Assistec Quirinópolis"
            className="w-full max-w-[196px] h-auto object-contain object-left"
          />
          <p className="text-[11px] font-medium tracking-wide text-slate-400 mt-3">
            Painel Admin · Quirinópolis - GO
          </p>
        </div>
      </div>

      {/* Primary Navigation lowered cleanly below the logo */}
      <nav aria-label="Menu administrativo" className="flex-1 px-3 pt-6 pb-5 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#0284C7] text-white'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.alert !== undefined && item.alert > 0 && (
                <span
                  className={`text-xs font-mono tabular-nums font-bold px-1.5 py-0.5 rounded ${
                    active ? 'bg-white/20 text-white' : 'bg-amber-500/20 text-amber-300'
                  }`}
                >
                  {item.alert}
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-4 mt-4 border-t border-slate-800 space-y-1">
          <button
            type="button"
            onClick={() => {
              setSidebarOpen(false);
              onOpenSettings();
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800/80 hover:text-white transition-colors whitespace-nowrap"
          >
            <Settings className="w-4 h-4 shrink-0" />
            <span>Configurações da Loja</span>
          </button>

          <button
            type="button"
            onClick={onBackToSite}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-[#38BDF8] hover:bg-slate-800/80 hover:text-white transition-colors whitespace-nowrap"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            <span>Voltar para o Site Público</span>
          </button>
        </div>
      </nav>

      {/* Footer Sign Out */}
      <div className="p-3 border-t border-slate-800">
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Sair do Painel</span>
        </button>
      </div>
    </div>
  );

  const meta = TAB_TITLES[activeTab];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 fixed inset-y-0 left-0 z-30 border-r border-slate-800">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            aria-hidden="true"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir menu lateral"
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-lg font-extrabold text-[#0F172A] truncate">{meta.title}</h1>
              <p className="hidden sm:block text-xs text-slate-500 truncate">{meta.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ver Vitrine</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
