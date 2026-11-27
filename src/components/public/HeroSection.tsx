import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Camera,
  Clock,
  Shield,
  ShieldCheck,
  Smartphone,
  Wrench,
} from 'lucide-react';
import { StoreSettings } from '../../types';
import { PRODUCT_IMAGE_PRESETS } from '../../services/storageService';
import { ProductImage } from '../common/ProductImage';

interface HeroSectionProps {
  visibleProductCount: number;
  settings: StoreSettings;
  onQuickWhatsApp: () => void;
}

interface HeroPngSlide {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  primarySrc: string;
  primaryAlt: string;
  secondarySrc: string;
  secondaryAlt: string;
  secondaryInFront?: boolean;
}

const HERO_PNG_SLIDES: HeroPngSlide[] = [
  {
    id: 'ptz-4k',
    tag: 'CFTV 4K ULTRA HD · 360°',
    title: 'Câmera PTZ Motorizada 4K',
    subtitle: 'Monitoramento panorâmico com acesso ao vivo no celular',
    primarySrc: PRODUCT_IMAGE_PRESETS.heroCutoutPtz,
    primaryAlt: 'Câmera PTZ 4K Ultra HD em PNG transparente Assistec Quirinópolis',
    secondarySrc: PRODUCT_IMAGE_PRESETS.heroCutoutBullet,
    secondaryAlt: 'Câmera Bullet externa IP66 em PNG transparente',
    secondaryInFront: true,
  },
  {
    id: 'concertina-nvr',
    tag: 'PROTEÇÃO PERIMETRAL + GRAVAÇÃO',
    title: 'Concertina Dupla & NVR 4K',
    subtitle: 'Bloqueio físico de alta resistência com gravação contínua 24h',
    primarySrc: PRODUCT_IMAGE_PRESETS.heroCutoutConcertinaNvr,
    primaryAlt: 'Concertina Dupla Clipada e Gravador NVR 4K em PNG transparente',
    secondarySrc: PRODUCT_IMAGE_PRESETS.heroCutoutPtz,
    secondaryAlt: 'Câmera PTZ 4K auxiliar em PNG transparente',
    secondaryInFront: true,
  },
  {
    id: 'bullet-ir',
    tag: 'VISÃO NOTURNA INTELIGENTE · IP66',
    title: 'Câmera Bullet Infravermelho',
    subtitle: 'Proteção externa contra sol e chuva para casas, empresas e fazendas',
    primarySrc: PRODUCT_IMAGE_PRESETS.heroCutoutBullet,
    primaryAlt: 'Câmera Bullet Full HD e 4K Infravermelho em PNG transparente',
    secondarySrc: PRODUCT_IMAGE_PRESETS.heroCutoutConcertinaNvr,
    secondaryAlt: 'Concertina Galvalume e NVR em PNG transparente',
    secondaryInFront: false,
  },
];

const SLIDE_INTERVAL_MS = 4200;

export function HeroSection({
  visibleProductCount,
  settings,
  onQuickWhatsApp,
}: HeroSectionProps) {
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % HERO_PNG_SLIDES.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, []);

  const activeSlide = HERO_PNG_SLIDES[activeSlideIndex];

  return (
    <section id="inicio" className="w-full bg-[#060B14] text-white">
      {/* TOP: 100vh Full-Screen Dark-Overlay Security Monitoring Hero with Rotating PNG Cutouts */}
      <div className="relative -mt-16 pt-16 w-full min-h-screen flex items-center overflow-hidden bg-[#060B14]">
        {/* High-Quality Security Monitoring Control Center Backdrop */}
        <div className="absolute inset-0 pointer-events-none">
          <img
            src={PRODUCT_IMAGE_PRESETS.heroMonitoringCenter}
            alt="Central de monitoramento eletrônico CFTV de alta definição Assistec Quirinópolis"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center scale-[1.02]"
          />
          {/* Multi-layer Dark Overlay for depth & high-contrast typography */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#050A14]/95 via-[#091326]/84 to-[#050A14]/72" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1018] via-transparent to-[#050A14]/65" />
          {/* Subtle architectural lighting accent behind the PNG product stage */}
          <div className="absolute right-[8%] top-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full bg-[#0284C7]/18 blur-[110px]" />
        </div>

        {/* Top-Right Dark Architectural 4K Badge Tab anchored cleanly under the sticky header */}
        <div className="hidden sm:flex flex-col items-center justify-center absolute top-16 right-6 sm:right-10 lg:right-14 z-20 bg-[#0F172A]/95 border-x border-b border-slate-700/80 text-white px-5 py-3.5 rounded-b-xl shadow-xl backdrop-blur-md">
          <span className="font-condensed text-4xl font-extrabold leading-none tracking-tight text-white">
            4K
          </span>
          <span className="text-[10px] font-bold tracking-widest uppercase text-slate-200 mt-1">
            ULTRA HD
          </span>
          <span className="text-[10px] tracking-widest uppercase text-[#38BDF8]">
            CFTV
          </span>
        </div>

        {/* Hero Main Content Grid */}
        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-14 py-10 sm:py-12 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Column: Brand Logo, Headline, Value Prop, CTAs, Trust Strip */}
            <div className="lg:col-span-6 xl:col-span-6 space-y-3.5 sm:space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#38BDF8]">
                <span className="w-2 h-2 rounded-full bg-[#38BDF8]" />
                <span>Segurança Eletrônica · Quirinópolis - GO</span>
              </div>

              {/* Prominent White Assistec Logo above headline (+40% larger) */}
              <div className="pt-1 pb-1">
                <img
                  src={PRODUCT_IMAGE_PRESETS.logoBranca}
                  alt="Assistec Quirinópolis — Sistemas de Segurança"
                  className="h-20 sm:h-[90px] lg:h-[100px] xl:h-[112px] w-auto max-w-full object-contain object-left drop-shadow-[0_8px_28px_rgba(2,132,199,0.3)]"
                />
              </div>

              <h1 className="font-condensed text-2xl sm:text-[2rem] lg:text-[2.2rem] xl:text-[2.45rem] font-extrabold leading-[1.08] tracking-tight uppercase">
                <span className="block text-white">• PROTEÇÃO INTELIGENTE</span>
                <span className="block text-[#38BDF8]">• MONITORAMENTO TOTAL.</span>
              </h1>

              <div className="space-y-2 max-w-xl">
                <p className="text-base sm:text-lg lg:text-[1.1rem] font-bold text-slate-100 leading-snug">
                  Proteção para sua Casa, Empresa ou Fazenda em Quirinópolis e Região.
                </p>
                <p className="text-[13px] sm:text-sm text-slate-300 leading-relaxed">
                  Especialistas em Câmeras de Segurança (CFTV) de alta definição e instalação de
                  Concertinas de alta resistência com acesso remoto pelo celular.
                </p>
              </div>

              {/* Primary & Secondary Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#produtos"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors whitespace-nowrap shadow-lg shadow-[#0284C7]/25"
                >
                  <span>Ver Produtos e Kits</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <a
                  href="#simulador"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-white bg-[#F97316] hover:bg-[#EA580C] rounded-lg transition-colors whitespace-nowrap shadow-lg shadow-[#F97316]/20"
                >
                  <span>Pedir Orçamento Grátis</span>
                </a>
              </div>

              <div>
                <button
                  type="button"
                  onClick={onQuickWhatsApp}
                  className="text-xs sm:text-[13px] font-mono tabular-nums text-slate-300 hover:text-[#38BDF8] underline-offset-4 hover:underline"
                >
                  {settings.whatsappPhone} · {visibleProductCount} itens disponíveis em estoque
                </button>
              </div>

              {/* 3-Column Icon Feature Strip with vertical hairline dividers */}
              <div className="pt-4 border-t border-slate-700/70 grid grid-cols-3 divide-x divide-slate-700/80 max-w-lg">
                <div className="pr-3 sm:pr-5 flex flex-col items-start gap-1.5">
                  <Smartphone className="w-5 h-5 text-[#38BDF8]" strokeWidth={1.75} />
                  <span className="font-condensed text-xs sm:text-[13px] font-bold uppercase leading-tight tracking-wide text-slate-100">
                    Monitoramento pelo Celular
                  </span>
                </div>

                <div className="px-3 sm:px-5 flex flex-col items-start gap-1.5">
                  <Wrench className="w-5 h-5 text-[#38BDF8]" strokeWidth={1.75} />
                  <span className="font-condensed text-xs sm:text-[13px] font-bold uppercase leading-tight tracking-wide text-slate-100">
                    Instalação Profissional
                  </span>
                </div>

                <div className="pl-3 sm:pl-5 flex flex-col items-start gap-1.5">
                  <ShieldCheck className="w-5 h-5 text-[#38BDF8]" strokeWidth={1.75} />
                  <span className="font-condensed text-xs sm:text-[13px] font-bold uppercase leading-tight tracking-wide text-slate-100">
                    Garantia e Suporte Local
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Simultaneously Alternating Transparent PNG Security Equipment Stage */}
            <div className="lg:col-span-6 xl:col-span-6 flex flex-col items-center justify-center">
              <div
                data-testid="hero-png-showcase"
                className="relative w-full max-w-[560px] h-[320px] sm:h-[420px] lg:h-[480px] flex items-center justify-center"
              >
                {/* Companion Secondary PNG (switches simultaneously with primary PNG) */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`secondary-${activeSlide.id}`}
                    initial={{ opacity: 0, x: 26, scale: 0.88 }}
                    animate={{
                      opacity: activeSlide.secondaryInFront ? 1 : 0.72,
                      x: 0,
                      scale: 1,
                    }}
                    exit={{ opacity: 0, x: -20, scale: 0.88 }}
                    transition={{ duration: 0.55, ease: 'easeOut' }}
                    className={`hidden sm:block absolute -right-2 top-4 w-[180px] sm:w-[215px] lg:w-[235px] pointer-events-none select-none ${
                      activeSlide.secondaryInFront ? 'z-30' : 'z-10'
                    }`}
                  >
                    <img
                      src={activeSlide.secondarySrc}
                      alt={activeSlide.secondaryAlt}
                      referrerPolicy="no-referrer"
                      className="w-full h-auto object-contain drop-shadow-[0_22px_36px_rgba(0,0,0,0.75)]"
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Primary Hero PNG (foreground focal equipment) */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`primary-${activeSlide.id}`}
                    initial={{ opacity: 0, y: 20, scale: 0.93 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -18, scale: 0.95 }}
                    transition={{ duration: 0.55, ease: 'easeOut' }}
                    className="relative z-20 w-[260px] sm:w-[340px] lg:w-[400px] xl:w-[430px] flex items-center justify-center"
                  >
                    <img
                      src={activeSlide.primarySrc}
                      alt={activeSlide.primaryAlt}
                      referrerPolicy="no-referrer"
                      className="w-full max-h-[300px] sm:max-h-[370px] lg:max-h-[420px] object-contain drop-shadow-[0_32px_52px_rgba(0,0,0,0.85)]"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Synchronized Caption + Slide Switcher Controls */}
              <div className="w-full max-w-[520px] mt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-700/70 pt-4">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#38BDF8]">
                    {activeSlide.tag}
                  </p>
                  <p className="font-condensed text-xl sm:text-2xl font-bold uppercase tracking-wide text-white leading-tight mt-0.5">
                    {activeSlide.title}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                    {activeSlide.subtitle}
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Alternar equipamentos em destaque"
                  className="flex items-center gap-2 shrink-0"
                >
                  {HERO_PNG_SLIDES.map((slide, idx) => {
                    const isActive = idx === activeSlideIndex;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`Exibir ${slide.title}`}
                        onClick={() => setActiveSlideIndex(idx)}
                        className={`h-2.5 rounded-full transition-all cursor-pointer ${
                          isActive
                            ? 'w-9 bg-[#38BDF8]'
                            : 'w-2.5 bg-slate-600 hover:bg-slate-400'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* BAND 2: Full-Width, Enlarged Dark 5-Column Technical Feature Banner */}
      <div className="w-full bg-[#13171D] text-white border-t border-slate-800">
        <div className="py-5 sm:py-6 px-6 text-center border-b border-slate-800 bg-[#0D1016]">
          <p className="font-condensed text-2xl sm:text-3xl font-extrabold tracking-[0.16em] uppercase text-white">
            Recursos Inteligentes para Máxima Segurança
          </p>
        </div>

        <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-800">
          {/* Column 1: CFTV Alta Definição */}
          <div className="flex flex-col justify-between bg-[#181D25]">
            <div className="p-6 sm:p-7 xl:p-9 space-y-3.5">
              <div className="flex items-start gap-3">
                <Camera className="w-7 h-7 text-[#38BDF8] shrink-0 mt-0.5" />
                <h2 className="font-condensed text-2xl xl:text-[1.7rem] font-extrabold uppercase leading-tight tracking-wide text-white">
                  CFTV Full HD &amp; 4K
                </h2>
              </div>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Câmeras internas e externas com visão noturna colorida e nitidez impecável.
              </p>
            </div>
            <div className="h-52 sm:h-60 xl:h-68 overflow-hidden border-t border-slate-800 bg-[#0F172A]">
              <ProductImage
                src={PRODUCT_IMAGE_PRESETS.hero}
                alt="Câmeras 4K CFTV Assistec"
                className="w-full h-full object-cover opacity-95"
              />
            </div>
          </div>

          {/* Column 2: 24H Typographic Metric Card */}
          <div className="flex flex-col justify-between bg-[#12161C] p-6 sm:p-7 xl:p-9">
            <div className="space-y-3.5">
              <div className="flex items-start gap-3">
                <Clock className="w-7 h-7 text-[#38BDF8] shrink-0 mt-0.5" />
                <h2 className="font-condensed text-2xl xl:text-[1.7rem] font-extrabold uppercase leading-tight tracking-wide text-white">
                  Gravação Contínua
                </h2>
              </div>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Armazenamento seguro em HD dedicado com acesso rápido às gravações anteriores.
              </p>
            </div>

            <div className="py-8 xl:py-10 text-center">
              <p className="font-condensed text-6xl sm:text-7xl xl:text-8xl font-extrabold tracking-tight text-white font-mono tabular-nums leading-none">
                24<span className="text-3xl sm:text-4xl text-[#38BDF8] ml-1">H</span>
              </p>
              <p className="font-condensed text-base sm:text-lg font-bold tracking-widest uppercase text-slate-200 mt-2">
                Monitoramento Ativo
              </p>
              <p className="text-sm text-slate-400 mt-3 leading-relaxed">
                Acesso via aplicativo iOS e Android em tempo real.
              </p>
            </div>
          </div>

          {/* Column 3: Concertinas */}
          <div className="flex flex-col justify-between bg-[#181D25]">
            <div className="p-6 sm:p-7 xl:p-9 space-y-3.5">
              <div className="flex items-start gap-3">
                <Shield className="w-7 h-7 text-[#F97316] shrink-0 mt-0.5" />
                <h2 className="font-condensed text-2xl xl:text-[1.7rem] font-extrabold uppercase leading-tight tracking-wide text-white">
                  Concertina Galvalume
                </h2>
              </div>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Simples, Dupla Clipada, Flat e Eletrificada para bloqueio total de muros.
              </p>
            </div>
            <div className="h-52 sm:h-60 xl:h-68 overflow-hidden border-t border-slate-800 bg-slate-900">
              <ProductImage
                src={PRODUCT_IMAGE_PRESETS.concertinaDupla}
                alt="Concertina Dupla Clipada instalada"
                category="Concertinas"
                className="w-full h-full object-cover opacity-95"
              />
            </div>
          </div>

          {/* Column 4: Wi-Fi 360° & Alertas */}
          <div className="flex flex-col justify-between bg-[#181D25]">
            <div className="p-6 sm:p-7 xl:p-9 space-y-3.5">
              <div className="flex items-start gap-3">
                <Smartphone className="w-7 h-7 text-[#38BDF8] shrink-0 mt-0.5" />
                <h2 className="font-condensed text-2xl xl:text-[1.7rem] font-extrabold uppercase leading-tight tracking-wide text-white">
                  Câmeras Wi-Fi 360°
                </h2>
              </div>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Rotação motorizada, áudio bidirecional e alertas instantâneos de movimento.
              </p>
            </div>
            <div className="h-52 sm:h-60 xl:h-68 overflow-hidden border-t border-slate-800 bg-slate-200">
              <ProductImage
                src={PRODUCT_IMAGE_PRESETS.cameraWifi360}
                alt="Câmera Wi-Fi 360 graus externa"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Column 5: Kits & Manutenção */}
          <div className="flex flex-col justify-between bg-[#181D25]">
            <div className="p-6 sm:p-7 xl:p-9 space-y-3.5">
              <div className="flex items-start gap-3">
                <Wrench className="w-7 h-7 text-[#F97316] shrink-0 mt-0.5" />
                <h2 className="font-condensed text-2xl xl:text-[1.7rem] font-extrabold uppercase leading-tight tracking-wide text-white">
                  Kits &amp; Manutenção
                </h2>
              </div>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Configuração de DVR/NVR, fontes estabilizadas e suporte local especializado.
              </p>
            </div>
            <div className="h-52 sm:h-60 xl:h-68 overflow-hidden border-t border-slate-800 bg-slate-200">
              <ProductImage
                src={PRODUCT_IMAGE_PRESETS.dvrFonte}
                alt="DVR 8 canais e Fonte Colmeia 12V"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
