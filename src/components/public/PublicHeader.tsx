import { useState } from 'react';
import { ArrowRight, Lock, Menu, X } from 'lucide-react';
import { PRODUCT_IMAGE_PRESETS } from '../../services/storageService';

interface PublicHeaderProps {
  onOpenAdmin: () => void;
  onQuickWhatsApp: () => void;
}

const NAV_ITEMS = [
  { label: 'Início', href: '#inicio' },
  { label: 'Produtos', href: '#produtos' },
  { label: 'Serviços', href: '#servicos' },
  { label: 'Simulador', href: '#simulador' },
  { label: 'Contato', href: '#contato' },
];

export function PublicHeader({ onOpenAdmin, onQuickWhatsApp }: PublicHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#0B1220]/94 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: White Assistec Brand Logo */}
        <a
          href="#inicio"
          aria-label="Assistec Quirinópolis — Início"
          className="inline-flex items-center shrink-0 py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#38BDF8] rounded-md"
        >
          <img
            src={PRODUCT_IMAGE_PRESETS.logoBranca}
            alt="Assistec Quirinópolis"
            className="h-9 sm:h-10 w-auto object-contain object-left"
          />
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Navegação principal"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-300"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#38BDF8]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Actions (Discreet Admin lock + High-contrast WhatsApp CTA) */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white rounded-lg hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Área Admin</span>
          </button>

          <button
            type="button"
            onClick={onQuickWhatsApp}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-full transition-colors whitespace-nowrap shrink-0"
          >
            <span>Orçamento no WhatsApp</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
          className="lg:hidden p-2.5 text-slate-200 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#0F172A] border-t border-slate-800 px-4 py-4 space-y-3 shadow-2xl">
          <nav aria-label="Navegação mobile" className="flex flex-col space-y-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 text-sm font-medium text-slate-200 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="pt-3 border-t border-slate-800 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onQuickWhatsApp();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-full transition-colors"
            >
              <span>Orçamento no WhatsApp</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAdmin();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-200 hover:text-white bg-white/10 rounded-lg transition-colors"
            >
              <Lock className="w-4 h-4" />
              <span>Área Admin</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
