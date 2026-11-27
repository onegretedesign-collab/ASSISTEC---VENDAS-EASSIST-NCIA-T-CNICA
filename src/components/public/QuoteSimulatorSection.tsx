import { FormEvent, useEffect, useState } from 'react';
import { Camera, CheckCircle2, MessageCircle, Shield, ShieldCheck } from 'lucide-react';
import { ConcertinaType, QuoteRequest, QuoteServiceChoice } from '../../types';

interface QuoteSimulatorSectionProps {
  preselectedService: QuoteServiceChoice | null;
  onSubmitQuote: (quote: QuoteRequest) => void;
}

const CAMERA_OPTIONS: Array<{ value: '2' | '4' | '8' | '8+'; label: string; desc: string }> = [
  { value: '2', label: '2 câmeras', desc: 'Frente e fundos / entrada' },
  { value: '4', label: '4 câmeras', desc: 'Residência padrão ou loja' },
  { value: '8', label: '8 câmeras', desc: 'Imóvel amplo ou empresa' },
  { value: '8+', label: '+ de 8 câmeras', desc: 'Fazenda, galpão ou condomínio' },
];

const CONCERTINA_TYPES: ConcertinaType[] = ['Simples', 'Dupla Clipada', 'Flat', 'Eletrificada'];

export function QuoteSimulatorSection({
  preselectedService,
  onSubmitQuote,
}: QuoteSimulatorSectionProps) {
  const [serviceType, setServiceType] = useState<QuoteServiceChoice>('ambos');
  const [cameraCount, setCameraCount] = useState<'2' | '4' | '8' | '8+'>('4');
  const [wallMeters, setWallMeters] = useState<string>('30');
  const [concertinaType, setConcertinaType] = useState<ConcertinaType>('Dupla Clipada');
  const [customerName, setCustomerName] = useState('');
  const [neighborhoodCity, setNeighborhoodCity] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<{
    customerName?: string;
    neighborhoodCity?: string;
    wallMeters?: string;
  }>({});

  useEffect(() => {
    if (preselectedService) {
      setServiceType(preselectedService);
    }
  }, [preselectedService]);

  const showCameras = serviceType === 'cameras' || serviceType === 'ambos';
  const showConcertina = serviceType === 'concertina' || serviceType === 'ambos';
  const numericMeters = Math.max(0, Number(wallMeters) || 0);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: typeof errors = {};

    if (customerName.trim().length < 2) {
      nextErrors.customerName = 'Informe seu nome para prepararmos o atendimento.';
    }
    if (neighborhoodCity.trim().length < 2) {
      nextErrors.neighborhoodCity = 'Informe seu bairro ou cidade (ex: Centro - Quirinópolis).';
    }
    if (showConcertina && (!Number.isFinite(numericMeters) || numericMeters < 1)) {
      nextErrors.wallMeters = 'Informe a metragem aproximada do muro (mínimo 1 metro).';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onSubmitQuote({
      serviceType,
      cameraCount,
      wallMeters: numericMeters,
      concertinaType,
      customerName: customerName.trim(),
      neighborhoodCity: neighborhoodCity.trim(),
      notes: notes.trim() || undefined,
    });
  };

  return (
    <section id="simulador" className="py-12 lg:py-16 bg-[#F4F6F9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#16191D] text-white rounded-2xl overflow-hidden border border-slate-800 grid grid-cols-1 lg:grid-cols-12">
          {/* Left Pitch + Live Scope Summary */}
          <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between space-y-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#38BDF8]">
                Simulador Rápido de Orçamento
              </p>
              <h2 className="mt-2 font-condensed text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold uppercase leading-[0.96] tracking-tight text-white">
                Monte seu Projeto em Menos de 1 Minuto
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
                Escolha os equipamentos desejados e receba um atendimento técnico direto pelo
                WhatsApp da Assistec com recomendação de kit e visita técnica em Quirinópolis e
                região.
              </p>
            </div>

            {/* Live Scope Preview Card */}
            <div className="bg-[#1E232A] border border-slate-700/80 rounded-xl p-5 space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#38BDF8]">
                Resumo da sua simulação
              </p>

              <dl className="space-y-3 text-sm">
                <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-700/80">
                  <dt className="text-slate-400">Modalidade</dt>
                  <dd className="font-semibold text-white text-right">
                    {serviceType === 'cameras' && 'Câmeras de Segurança (CFTV)'}
                    {serviceType === 'concertina' && 'Concertina Perimetral'}
                    {serviceType === 'ambos' && 'Proteção Completa (CFTV + Concertina)'}
                  </dd>
                </div>

                {showCameras && (
                  <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-700/80">
                    <dt className="text-slate-400">Pontos de Câmera</dt>
                    <dd className="font-mono tabular-nums font-semibold text-white">
                      {cameraCount === '8+' ? 'Mais de 8 câmeras' : `${cameraCount} câmeras`}
                    </dd>
                  </div>
                )}

                {showConcertina && (
                  <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-700/80">
                    <dt className="text-slate-400">Concertina</dt>
                    <dd className="font-semibold text-white text-right">
                      {concertinaType} ·{' '}
                      <span className="font-mono tabular-nums">{numericMeters}m</span>
                    </dd>
                  </div>
                )}

                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-400">Atendimento</dt>
                  <dd className="text-emerald-400 font-medium inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Orçamento sem compromisso</span>
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Right Interactive Form */}
          <div className="lg:col-span-7 bg-white text-[#0F172A] p-6 sm:p-8 lg:p-10">
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {/* Step 1: Service Type */}
              <div>
                <span className="block text-sm font-bold text-[#0F172A] mb-3">
                  1. Do que você precisa hoje?
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    {
                      id: 'cameras' as const,
                      label: 'Preciso de Câmeras',
                      sub: 'CFTV e acesso no celular',
                      icon: Camera,
                    },
                    {
                      id: 'concertina' as const,
                      label: 'Preciso de Concertina',
                      sub: 'Proteção para muros',
                      icon: Shield,
                    },
                    {
                      id: 'ambos' as const,
                      label: 'Ambos (Proteção Completa)',
                      sub: 'Câmeras + Concertina',
                      icon: ShieldCheck,
                    },
                  ].map((option) => {
                    const Icon = option.icon;
                    const active = serviceType === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setServiceType(option.id)}
                        aria-pressed={active}
                        className={`text-left p-4 rounded-xl border transition-colors ${
                          active
                            ? 'bg-[#14171A] text-white border-[#14171A]'
                            : 'bg-[#F8FAFC] text-slate-800 border-slate-200 hover:border-[#0284C7]'
                        }`}
                      >
                        <Icon
                          className={`w-5 h-5 mb-2 ${active ? 'text-[#F97316]' : 'text-[#0284C7]'}`}
                        />
                        <p className="text-sm font-bold leading-snug">{option.label}</p>
                        <p className={`text-xs mt-0.5 ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                          {option.sub}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Conditional Step: Cameras */}
              {showCameras && (
                <div>
                  <span className="block text-sm font-bold text-[#0F172A] mb-3">
                    Quantidade aproximada de câmeras
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {CAMERA_OPTIONS.map((opt) => {
                      const active = cameraCount === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setCameraCount(opt.value)}
                          aria-pressed={active}
                          className={`p-3 rounded-xl border text-left transition-colors ${
                            active
                              ? 'bg-[#0284C7] text-white border-[#0284C7]'
                              : 'bg-white text-slate-800 border-slate-200 hover:border-[#0284C7]'
                          }`}
                        >
                          <p className="text-sm font-bold font-mono tabular-nums">{opt.label}</p>
                          <p
                            className={`text-[11px] mt-0.5 ${
                              active ? 'text-sky-100' : 'text-slate-500'
                            }`}
                          >
                            {opt.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Conditional Step: Concertina */}
              {showConcertina && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label
                      htmlFor="quote-wall-meters"
                      className="block text-sm font-bold text-[#0F172A] mb-1.5"
                    >
                      Metragem aproximada do muro (metros lineares)
                    </label>
                    <input
                      id="quote-wall-meters"
                      type="number"
                      min={1}
                      max={2000}
                      value={wallMeters}
                      onChange={(e) => {
                        setWallMeters(e.target.value);
                        if (errors.wallMeters)
                          setErrors((prev) => ({ ...prev, wallMeters: undefined }));
                      }}
                      className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                    />
                    {errors.wallMeters && (
                      <p className="mt-1 text-xs text-red-600 font-medium">{errors.wallMeters}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="quote-concertina-type"
                      className="block text-sm font-bold text-[#0F172A] mb-1.5"
                    >
                      Tipo de Concertina
                    </label>
                    <select
                      id="quote-concertina-type"
                      value={concertinaType}
                      onChange={(e) => setConcertinaType(e.target.value as ConcertinaType)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                    >
                      {CONCERTINA_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Contact Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
                <div>
                  <label
                    htmlFor="quote-customer-name"
                    className="block text-sm font-bold text-[#0F172A] mb-1.5"
                  >
                    Seu Nome ou Empresa *
                  </label>
                  <input
                    id="quote-customer-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (errors.customerName)
                        setErrors((prev) => ({ ...prev, customerName: undefined }));
                    }}
                    placeholder="Ex: João Paulo / Fazenda Santa Rita"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  />
                  {errors.customerName && (
                    <p className="mt-1 text-xs text-red-600 font-medium">{errors.customerName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="quote-neighborhood-city"
                    className="block text-sm font-bold text-[#0F172A] mb-1.5"
                  >
                    Bairro / Cidade *
                  </label>
                  <input
                    id="quote-neighborhood-city"
                    type="text"
                    required
                    value={neighborhoodCity}
                    onChange={(e) => {
                      setNeighborhoodCity(e.target.value);
                      if (errors.neighborhoodCity)
                        setErrors((prev) => ({ ...prev, neighborhoodCity: undefined }));
                    }}
                    placeholder="Ex: Centro - Quirinópolis"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  />
                  {errors.neighborhoodCity && (
                    <p className="mt-1 text-xs text-red-600 font-medium">
                      {errors.neighborhoodCity}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="quote-notes"
                  className="block text-sm font-bold text-[#0F172A] mb-1.5"
                >
                  Observações adicionais (opcional)
                </label>
                <input
                  id="quote-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ex: Preciso de instalação em portão eletrônico ou acesso em zona rural"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-base font-bold text-white bg-[#F97316] hover:bg-[#EA580C] rounded-xl transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Enviar Solicitação no WhatsApp</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
