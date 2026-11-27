import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, MessageCircle, PackageX, Search } from 'lucide-react';
import { CatalogFilterCategory, Product } from '../../types';
import { formatCurrencyBRL } from '../../utils/formatters';
import { filterCatalogProducts } from '../../utils/inventoryLogic';
import { ProductImage } from '../common/ProductImage';

interface CatalogSectionProps {
  products: Product[];
  onBuyProductWhatsApp: (product: Product) => void;
}

const CATEGORIES: CatalogFilterCategory[] = [
  'Todos',
  'Câmeras',
  'Kits CFTV',
  'Concertinas',
  'DVR/NVR',
  'Acessórios',
];

export function CatalogSection({ products, onBuyProductWhatsApp }: CatalogSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<CatalogFilterCategory>('Todos');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProducts = useMemo(
    () => filterCatalogProducts(products, selectedCategory, searchQuery),
    [products, selectedCategory, searchQuery]
  );

  return (
    <section id="produtos" className="py-12 lg:py-16 bg-white border-y border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Search */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#0284C7]">
              Catálogo em Tempo Real · Estoque Local
            </p>
            <h2 className="mt-1.5 font-condensed text-3xl sm:text-4xl lg:text-5xl font-extrabold uppercase text-[#0F172A] tracking-tight leading-none">
              Equipamentos e Kits Prontos para Instalação
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600">
              Todos os itens exibidos abaixo estão disponíveis em nosso estoque em Quirinópolis com
              garantia e opção de instalação técnica.
            </p>
          </div>

          <div className="w-full lg:w-80">
            <label htmlFor="catalog-search" className="sr-only">
              Buscar produto no catálogo
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="catalog-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar câmera, kit, concertina..."
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F8FAFC] border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0284C7] focus:bg-white"
              />
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filtrar produtos por categoria"
          className="mt-7 flex items-center gap-1.5 overflow-x-auto pb-2"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#14171A] text-white'
                    : 'bg-[#F4F6F9] text-slate-600 border border-slate-200 hover:bg-slate-200/70 hover:text-slate-900'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="mt-8 bg-[#F8FAFC] border border-slate-200 rounded-2xl p-12 text-center">
            <PackageX className="w-10 h-10 text-slate-400 mx-auto" />
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              Nenhum produto encontrado nesta busca
            </h3>
            <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
              Tente outro termo ou selecione a categoria &ldquo;Todos&rdquo; para ver todos os
              equipamentos disponíveis em estoque.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('Todos');
                setSearchQuery('');
              }}
              className="mt-5 px-4 py-2 text-sm font-semibold text-white bg-[#14171A] hover:bg-[#0284C7] rounded-lg transition-colors"
            >
              Limpar Filtros
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredProducts.map((product) => {
              const isLowStock = product.stock <= product.minStock;
              return (
                <article
                  key={product.id}
                  data-testid={`catalog-card-${product.id}`}
                  className="bg-[#F8FAFC] border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[#0F172A]/40 hover:bg-white transition-colors"
                >
                  <div>
                    <div className="aspect-4/3 bg-white overflow-hidden border-b border-slate-200/80">
                      <ProductImage
                        src={product.imageUrl}
                        alt={product.name}
                        category={product.category}
                        className={`w-full h-full object-cover transition-transform duration-300 ${
                          product.sku === 'AST-DVR-8CHHD'
                            ? 'object-left scale-110'
                            : product.sku === 'AST-FON-12V10A'
                              ? 'object-right scale-115'
                              : product.sku === 'AST-CON-30SP'
                                ? 'object-right scale-110'
                                : ''
                        }`}
                      />
                    </div>

                    <div className="p-5">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-bold text-[#0284C7]">{product.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{product.sku}</span>
                      </div>

                      <h3 className="mt-2 font-condensed text-xl font-bold uppercase tracking-tight text-[#0F172A] leading-tight line-clamp-2">
                        {product.name}
                      </h3>

                      <p className="mt-2 text-xs text-slate-600 leading-relaxed line-clamp-3">
                        {product.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3 border-t border-slate-200/80 space-y-3">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs text-slate-500 whitespace-nowrap">À vista ou parcelado</p>
                        <div
                          className={`inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                            isLowStock ? 'text-amber-700' : 'text-emerald-700'
                          }`}
                        >
                          {isLowStock ? (
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          )}
                          <span className="tabular-nums">
                            {isLowStock
                              ? `Últimas ${product.stock} un.`
                              : `Em estoque (${product.stock})`}
                          </span>
                        </div>
                      </div>
                      <p className="text-xl font-extrabold text-[#0F172A] font-mono tabular-nums whitespace-nowrap">
                        {formatCurrencyBRL(product.salePrice)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onBuyProductWhatsApp(product)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#14171A] hover:bg-[#0284C7] rounded-lg transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" />
                      <span>Comprar / Orçar no WhatsApp</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
