import {
  CheckCircle2,
  Clock,
  CreditCard,
  Headphones,
  Instagram,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { StoreSettings } from '../../types';
import { PRODUCT_IMAGE_PRESETS } from '../../services/storageService';
import { ProductImage } from '../common/ProductImage';

interface AboutFooterSectionProps {
  settings: StoreSettings;
  onQuickWhatsApp: () => void;
  onOpenAdmin: () => void;
}

export function AboutFooterSection({
  settings,
  onQuickWhatsApp,
  onOpenAdmin,
}: AboutFooterSectionProps) {
  return (
    <>
      {/* Credibility & Local Contact Section */}
      <section id="contato" className="pb-12 bg-[#F4F6F9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            {/* Left Info */}
            <div className="lg:col-span-6 p-8 sm:p-10 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-widest text-[#0284C7]">
                  Loja Física &amp; Assistência Técnica · Quirinópolis - GO
                </p>
                <h2 className="font-condensed text-3xl sm:text-4xl font-extrabold uppercase leading-none tracking-tight text-[#0F172A]">
                  Confiança Local e Suporte Pós-Venda Real
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  A Assistec Quirinópolis atua na venda, instalação e assistência técnica de
                  sistemas de segurança eletrônica, câmeras CFTV, concertinas e automação
                  residencial — atendendo residências, empresas e fazendas em todo o sudoeste
                  goiano.
                </p>

                <ul className="pt-2 space-y-2 text-sm text-slate-700">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#0284C7] shrink-0" />
                    <span>Equipe técnica própria para instalação e manutenção</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#0284C7] shrink-0" />
                    <span>Estoque local de câmeras, gravadores, fontes e concertinas</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#0284C7] shrink-0" />
                    <span>Garantia direta na loja física no Centro de Quirinópolis</span>
                  </li>
                </ul>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onQuickWhatsApp}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-white bg-[#14171A] hover:bg-[#0284C7] rounded-lg transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Falar pelo WhatsApp</span>
                </button>
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#0F172A] bg-[#F4F6F9] hover:bg-slate-200 border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
                >
                  <Instagram className="w-4 h-4 text-[#0284C7]" />
                  <span>{settings.instagramHandle}</span>
                </a>
              </div>
            </div>

            {/* Right Contact Details + Photos */}
            <div className="lg:col-span-6 bg-[#F8FAFC] border-t lg:border-t-0 lg:border-l border-slate-200 p-8 sm:p-10 flex flex-col justify-between gap-6">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl overflow-hidden aspect-4/3 border border-slate-200 bg-white">
                  <ProductImage
                    src={PRODUCT_IMAGE_PRESETS.kitCftv}
                    alt="Kit CFTV completo Assistec Quirinópolis"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="rounded-xl overflow-hidden aspect-4/3 border border-slate-200 bg-white">
                  <ProductImage
                    src={PRODUCT_IMAGE_PRESETS.concertinaDupla}
                    alt="Instalação de Concertina Dupla Clipada em Quirinópolis"
                    category="Concertinas"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="space-y-3 text-sm text-slate-700 pt-2 border-t border-slate-200">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#0284C7] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-slate-900">Loja Física e Assistência</p>
                    <p className="text-slate-600">{settings.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#0284C7] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-slate-900">Telefone e WhatsApp</p>
                    <p className="text-slate-600 font-mono tabular-nums">{settings.whatsappPhone}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#0284C7] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-slate-900">Horário de Atendimento</p>
                    <p className="text-slate-600">
                      Segunda a Sexta: 08h às 18h · Sábado: 08h às 12h
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Dark Trust Strip matching the bottom bar of the layout reference */}
          <div className="bg-[#14171A] text-white rounded-2xl border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-800">
            <div className="px-6 py-5 flex items-center gap-3.5">
              <ShieldCheck className="w-7 h-7 text-slate-200 shrink-0" strokeWidth={1.6} />
              <div>
                <p className="font-condensed text-sm font-bold uppercase tracking-wider text-white">
                  Qualidade Comprovada
                </p>
                <p className="text-xs text-slate-400">Equipamentos homologados</p>
              </div>
            </div>

            <div className="px-6 py-5 flex items-center gap-3.5">
              <Headphones className="w-7 h-7 text-slate-200 shrink-0" strokeWidth={1.6} />
              <div>
                <p className="font-condensed text-sm font-bold uppercase tracking-wider text-white">
                  Suporte Especializado
                </p>
                <p className="text-xs text-slate-400">Atendimento em Quirinópolis</p>
              </div>
            </div>

            <div className="px-6 py-5 flex items-center gap-3.5">
              <CreditCard className="w-7 h-7 text-slate-200 shrink-0" strokeWidth={1.6} />
              <div>
                <p className="font-condensed text-sm font-bold uppercase tracking-wider text-white">
                  Pagamento Facilitado
                </p>
                <p className="text-xs text-slate-400">Pix, Cartão e Boleto</p>
              </div>
            </div>

            <div className="px-6 py-5 flex items-center gap-3.5">
              <Truck className="w-7 h-7 text-slate-200 shrink-0" strokeWidth={1.6} />
              <div>
                <p className="font-condensed text-sm font-bold uppercase tracking-wider text-white">
                  Instalação Ágil
                </p>
                <p className="text-xs text-slate-400">Cidade e propriedades rurais</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Structured Footer */}
      <footer className="bg-[#111317] text-slate-400 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-white font-bold">
              <ShieldCheck className="w-5 h-5 text-[#38BDF8]" />
              <span>ASSISTEC Quirinópolis — Sistemas de Segurança</span>
            </div>
            <p className="text-xs text-slate-400">{settings.address}</p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs">
            <a href="#inicio" className="hover:text-white transition-colors">
              Início
            </a>
            <a href="#servicos" className="hover:text-white transition-colors">
              Serviços
            </a>
            <a href="#produtos" className="hover:text-white transition-colors">
              Produtos
            </a>
            <a href="#simulador" className="hover:text-white transition-colors">
              Simulador
            </a>
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              {settings.instagramHandle}
            </a>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1 text-slate-400 hover:text-white transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Painel Admin</span>
            </button>
          </div>
        </div>

        <div className="border-t border-slate-800/80 py-4 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} {settings.companyName}. Todos os direitos reservados.
        </div>
      </footer>
    </>
  );
}
