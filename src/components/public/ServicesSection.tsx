import {
  ArrowRight,
  BellRing,
  Camera,
  CheckCircle2,
  Cpu,
  DoorOpen,
  PhoneCall,
  Radio,
  Shield,
  ShieldCheck,
  Wrench,
  Zap,
} from 'lucide-react';
import { PRODUCT_IMAGE_PRESETS } from '../../services/storageService';
import { ProductImage } from '../common/ProductImage';

interface ServicesSectionProps {
  onSelectServiceQuote: (service: 'cameras' | 'concertina' | 'ambos') => void;
}

const SOLUTIONS_STRIP = [
  { icon: Camera, name: 'Câmeras CFTV', sub: 'Full HD & 4K' },
  { icon: Shield, name: 'Concertinas', sub: 'Simples & Dupla' },
  { icon: BellRing, name: 'Alarmes', sub: 'Sensores ativos' },
  { icon: PhoneCall, name: 'Interfones', sub: 'Vídeo & acesso' },
  { icon: Zap, name: 'Cercas Elétricas', sub: 'Haste reforçada' },
  { icon: DoorOpen, name: 'Portões', sub: 'Motores rápidos' },
  { icon: Cpu, name: 'Automação', sub: 'Controle no app' },
  { icon: Radio, name: 'OI TV HD Livre', sub: 'Venda e sinal' },
];

export function ServicesSection({ onSelectServiceQuote }: ServicesSectionProps) {
  return (
    <section id="servicos" className="bg-[#F4F6F9] pt-10 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* 2-Column Architectural Split Panels ("ENHANCED STABILITY" + "ONE KEY. TOTAL CONTROL." motif) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
          {/* Left Panel: CFTV & Monitoramento */}
          <article className="bg-[#EAEFF4] border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch">
            <div className="sm:col-span-6 p-7 flex flex-col justify-between gap-6">
              <div>
                <h2 className="font-condensed text-3xl font-extrabold uppercase leading-[0.98] tracking-tight text-[#0F172A]">
                  CÂMERAS CFTV DE ALTA DEFINIÇÃO
                </h2>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  Câmeras Full HD e 4K com visão noturna colorida, acesso remoto via aplicativo no
                  celular e gravação contínua em DVR ou NVR.
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-wide text-[#0F172A]">
                  <ShieldCheck className="w-6 h-6 text-[#0284C7] shrink-0" />
                  <div>
                    <p className="font-condensed text-sm">PROTEÇÃO IP66 EXTERNA</p>
                    <p className="text-[11px] font-sans font-normal text-slate-500 normal-case">
                      Resistente a sol, chuva e poeira
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectServiceQuote('cameras')}
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0284C7] hover:text-[#0F172A] transition-colors"
                >
                  <span>Simular projeto de câmeras</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="sm:col-span-6 min-h-[240px] bg-white">
              <ProductImage
                src={PRODUCT_IMAGE_PRESETS.cameraBullet}
                alt="Câmera Bullet Full HD externa Assistec Quirinópolis"
                className="w-full h-full object-cover"
              />
            </div>
          </article>

          {/* Right Panel: Concertinas & Kits */}
          <article className="bg-[#E5EBF1] border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch">
            <div className="sm:col-span-6 p-7 flex flex-col justify-between gap-6">
              <div>
                <h2 className="font-condensed text-3xl font-extrabold uppercase leading-[0.98] tracking-tight text-[#0F172A]">
                  CONCERTINA. BLOQUEIO TOTAL.
                </h2>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  Proteção perimetral em aço galvalume de alta resistência para muros residenciais,
                  comerciais e industriais em Quirinópolis.
                </p>
              </div>

              <div className="space-y-2.5 text-xs font-semibold text-[#0F172A]">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#F97316] shrink-0" />
                  <span className="uppercase font-condensed tracking-wide text-sm">
                    Simples, Dupla Clipada e Flat
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Wrench className="w-4 h-4 text-[#0284C7] shrink-0" />
                  <span className="uppercase font-condensed tracking-wide text-sm">
                    Instalação Limpa e Reforçada
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Shield className="w-4 h-4 text-[#0F172A] shrink-0" />
                  <span className="uppercase font-condensed tracking-wide text-sm">
                    Kits Completos &amp; Manutenção
                  </span>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectServiceQuote('concertina')}
                    className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F97316] hover:text-[#0F172A] transition-colors"
                  >
                    <span>Calcular metragem do muro</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="sm:col-span-6 min-h-[240px] bg-slate-900">
              <ProductImage
                src={PRODUCT_IMAGE_PRESETS.concertinaDupla}
                alt="Concertina Dupla Clipada instalada sobre muro"
                category="Concertinas"
                className="w-full h-full object-cover"
              />
            </div>
          </article>
        </div>

        {/* 3-Column Visual Cards for Alarmes, Portão Eletrônico & Assistência Técnica */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {/* Card 1: Alarmes */}
          <article className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between">
            <div className="h-48 sm:h-52 bg-slate-100 overflow-hidden border-b border-slate-200">
              <ProductImage
                src={PRODUCT_IMAGE_PRESETS.serviceAlarme}
                alt="Central de Alarme e Sensor de Presença Assistec Quirinópolis"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-[#F97316] mb-2">
                  <BellRing className="w-4 h-4 shrink-0" />
                  <span className="text-[11px] font-bold uppercase tracking-wider">
                    Sensores &amp; Central Inteligente
                  </span>
                </div>
                <h3 className="font-condensed text-2xl font-extrabold uppercase leading-tight tracking-tight text-[#0F172A]">
                  ALARMES RESIDENCIAIS E COMERCIAIS
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Centrais com sensores infravermelhos de alta precisão, sirenes de alta potência e
                  notificações em tempo real no aplicativo.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectServiceQuote('ambos')}
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0284C7] hover:text-[#0F172A] transition-colors self-start"
              >
                <span>Orçar sistema de alarme</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </article>

          {/* Card 2: Portão Eletrônico */}
          <article className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between">
            <div className="h-48 sm:h-52 bg-slate-100 overflow-hidden border-b border-slate-200">
              <ProductImage
                src={PRODUCT_IMAGE_PRESETS.servicePortao}
                alt="Motor e automação de portão eletrônico deslizante Assistec"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-[#0284C7] mb-2">
                  <DoorOpen className="w-4 h-4 shrink-0" />
                  <span className="text-[11px] font-bold uppercase tracking-wider">
                    Motores Rápidos &amp; Automação
                  </span>
                </div>
                <h3 className="font-condensed text-2xl font-extrabold uppercase leading-tight tracking-tight text-[#0F172A]">
                  PORTÃO ELETRÔNICO
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Instalação e manutenção de motores deslizantes, basculantes e pivotantes com
                  abertura ultrarrápida, controles codificados e fotocélula.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectServiceQuote('ambos')}
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0284C7] hover:text-[#0F172A] transition-colors self-start"
              >
                <span>Orçar portão eletrônico</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </article>

          {/* Card 3: Assistência Técnica */}
          <article className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between">
            <div className="h-48 sm:h-52 bg-slate-100 overflow-hidden border-b border-slate-200">
              <ProductImage
                src={PRODUCT_IMAGE_PRESETS.serviceAssistencia}
                alt="Assistência técnica especializada em segurança eletrônica Assistec"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-[#F97316] mb-2">
                  <Wrench className="w-4 h-4 shrink-0" />
                  <span className="text-[11px] font-bold uppercase tracking-wider">
                    Suporte Local em Quirinópolis
                  </span>
                </div>
                <h3 className="font-condensed text-2xl font-extrabold uppercase leading-tight tracking-tight text-[#0F172A]">
                  ASSISTÊNCIA TÉCNICA
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Diagnóstico rápido, manutenção preventiva e corretiva em câmeras, DVR/NVR,
                  alarmes, cercas e motores de portão com garantia local.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectServiceQuote('ambos')}
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F97316] hover:text-[#0F172A] transition-colors self-start"
              >
                <span>Solicitar visita técnica</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </article>
        </div>

        {/* Clean White 8-Item Solutions Strip ("WHAT'S IN THE BOX" horizontal icon grid rhythm) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h3 className="font-condensed text-2xl font-extrabold uppercase tracking-tight text-[#0F172A]">
                Vendas e Assistência Técnica Completa
              </h3>
              <p className="text-xs text-slate-500">
                Tudo em segurança eletrônica e automação residencial em um só lugar
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectServiceQuote('ambos')}
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0284C7] hover:text-[#0F172A] whitespace-nowrap self-start sm:self-auto"
            >
              <span>Orçar proteção completa</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {SOLUTIONS_STRIP.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.name}
                  className="flex flex-col items-center text-center p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 hover:border-[#0284C7]/50 transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[#0F172A] mb-2.5">
                    <Icon className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <p className="font-condensed text-sm font-bold uppercase tracking-wide text-[#0F172A] leading-tight">
                    {item.name}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-tight">{item.sub}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
