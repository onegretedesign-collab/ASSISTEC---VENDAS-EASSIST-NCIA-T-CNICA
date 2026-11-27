import { ChangeEvent, DragEvent, FormEvent, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  Eye,
  EyeOff,
  Link2,
  Minus,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Product, ProductCategory } from '../../types';
import { PRODUCT_IMAGE_PRESETS } from '../../services/storageService';
import { calculateMarginPercent, formatCurrencyBRL } from '../../utils/formatters';
import { isDataImageUrl, processUploadedImageFile } from '../../utils/imageUpload';
import { ProductImage } from '../common/ProductImage';

interface InventoryTabProps {
  products: Product[];
  onSaveProduct: (
    data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>,
    editingId?: string
  ) => void;
  onDeleteProduct: (productId: string) => void;
  onAdjustStock: (productId: string, delta: number) => void;
  onToggleVisibility: (productId: string) => void;
}

const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Câmeras',
  'Kits CFTV',
  'Concertinas',
  'DVR/NVR',
  'Cabos e Fontes',
  'Acessórios',
];

const IMAGE_PRESET_OPTIONS = [
  { label: 'Câmera Bullet', url: PRODUCT_IMAGE_PRESETS.cameraBullet },
  { label: 'Kit CFTV + DVR', url: PRODUCT_IMAGE_PRESETS.kitCftv },
  { label: 'Concertina', url: PRODUCT_IMAGE_PRESETS.concertinaDupla },
  { label: 'Câmera Wi-Fi 360°', url: PRODUCT_IMAGE_PRESETS.cameraWifi360 },
  { label: 'DVR / Fonte Colmeia', url: PRODUCT_IMAGE_PRESETS.dvrFonte },
];

const EMPTY_PRODUCT_FORM: Omit<Product, 'id' | 'createdAt' | 'updatedAt'> = {
  name: '',
  sku: '',
  category: 'Câmeras',
  costPrice: 0,
  salePrice: 0,
  stock: 5,
  minStock: 3,
  imageUrl: PRODUCT_IMAGE_PRESETS.cameraBullet,
  description: '',
  visibleOnSite: true,
};

export function InventoryTab({
  products,
  onSaveProduct,
  onDeleteProduct,
  onAdjustStock,
  onToggleVisibility,
}: InventoryTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'Todas' | ProductCategory>('Todas');
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState(EMPTY_PRODUCT_FORM);
  const [formError, setFormError] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [imageUploadError, setImageUploadError] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'Todas' && p.category !== categoryFilter) return false;
      if (q) {
        const hay = `${p.name} ${p.sku} ${p.category} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, categoryFilter, searchQuery]);

  const liveMargin = calculateMarginPercent(formData.costPrice, formData.salePrice);
  const hasProductImage = formData.imageUrl.trim().length > 0;
  const isUploadedDeviceImage = isDataImageUrl(formData.imageUrl);

  const resetImageUploadUi = () => {
    setImageUploadError('');
    setUploadedFileName('');
    setIsUploadingImage(false);
    setIsDraggingImage(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormData({
      ...EMPTY_PRODUCT_FORM,
      sku: `AST-${String(products.length + 1).padStart(3, '0')}`,
    });
    setFormError('');
    resetImageUploadUi();
    setFormOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      sku: product.sku,
      category: product.category,
      costPrice: product.costPrice,
      salePrice: product.salePrice,
      stock: product.stock,
      minStock: product.minStock,
      imageUrl: product.imageUrl,
      description: product.description,
      visibleOnSite: product.visibleOnSite,
    });
    setFormError('');
    resetImageUploadUi();
    setFormOpen(true);
  };

  const handleImageFile = async (file: File | undefined) => {
    if (!file) return;
    setImageUploadError('');
    setIsUploadingImage(true);
    try {
      const optimizedDataUrl = await processUploadedImageFile(file);
      setFormData((prev) => ({ ...prev, imageUrl: optimizedDataUrl }));
      setUploadedFileName(file.name);
    } catch (err) {
      setImageUploadError(
        err instanceof Error ? err.message : 'Não foi possível enviar a imagem selecionada.'
      );
    } finally {
      setIsUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    void handleImageFile(file);
  };

  const handleImageDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingImage(false);
    const file = e.dataTransfer.files?.[0];
    void handleImageFile(file);
  };

  const handleClearImage = () => {
    setFormData((prev) => ({ ...prev, imageUrl: '' }));
    resetImageUploadUi();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (formData.name.trim().length < 2) {
      setFormError('Informe o nome do produto.');
      return;
    }
    if (formData.sku.trim().length < 2) {
      setFormError('Informe o código / SKU do produto.');
      return;
    }
    if (formData.salePrice <= 0) {
      setFormError('O preço de venda deve ser maior que zero.');
      return;
    }

    onSaveProduct(
      {
        ...formData,
        name: formData.name.trim(),
        sku: formData.sku.trim().toUpperCase(),
        costPrice: Math.max(0, Number(formData.costPrice) || 0),
        salePrice: Math.max(0, Number(formData.salePrice) || 0),
        stock: Math.max(0, Math.floor(Number(formData.stock) || 0)),
        minStock: Math.max(0, Math.floor(Number(formData.minStock) || 0)),
        imageUrl: formData.imageUrl.trim(),
        description: formData.description.trim(),
      },
      editingProduct?.id
    );
    setFormOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <label htmlFor="inventory-search" className="sr-only">
              Buscar produto no estoque
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="inventory-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por nome ou SKU..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto">
            {(['Todas', ...PRODUCT_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  categoryFilter === cat
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Novo Produto</span>
        </button>
      </div>

      {/* Inventory Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filteredProducts.length === 0 ? (
          <div className="p-12 text-center">
            <Boxes className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="mt-3 text-base font-bold text-slate-900">Nenhum produto encontrado</h3>
            <p className="mt-1 text-sm text-slate-500">
              Ajuste os filtros ou cadastre um novo equipamento no estoque.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-3 px-5">Produto</th>
                  <th className="py-3 px-4">Categoria</th>
                  <th className="py-3 px-4 text-right">Custo / Venda</th>
                  <th className="py-3 px-4 text-right">Margem</th>
                  <th className="py-3 px-4 text-center">Estoque</th>
                  <th className="py-3 px-4 text-center">Vitrine</th>
                  <th className="py-3 px-5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredProducts.map((product) => {
                  const margin = calculateMarginPercent(product.costPrice, product.salePrice);
                  const isLow = product.stock <= product.minStock;
                  const isDeleting = deleteConfirmId === product.id;

                  return (
                    <tr key={product.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-5">
                        <div className="flex items-center gap-3 min-w-[240px]">
                          <div className="w-12 h-10 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                            <ProductImage
                              src={product.imageUrl}
                              alt={product.name}
                              category={product.category}
                              compact
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 truncate max-w-[260px]">
                              {product.name}
                            </p>
                            <p className="text-xs text-slate-500 font-mono">{product.sku}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-xs font-medium text-slate-600 whitespace-nowrap">
                        {product.category}
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <p className="font-mono tabular-nums font-bold text-slate-900">
                          {formatCurrencyBRL(product.salePrice)}
                        </p>
                        <p className="font-mono tabular-nums text-xs text-slate-500">
                          Custo: {formatCurrencyBRL(product.costPrice)}
                        </p>
                      </td>

                      <td className="py-3 px-4 text-right font-mono tabular-nums text-xs font-bold text-emerald-700 whitespace-nowrap">
                        {margin.toFixed(1)}%
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex flex-col items-center gap-1">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onAdjustStock(product.id, -1)}
                              disabled={product.stock <= 0}
                              aria-label={`Diminuir estoque de ${product.name}`}
                              className="w-7 h-7 inline-flex items-center justify-center rounded-md border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 text-slate-700"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span
                              data-testid={`stock-qty-${product.id}`}
                              className={`w-10 text-center font-mono tabular-nums font-extrabold text-sm ${
                                product.stock === 0
                                  ? 'text-red-600'
                                  : isLow
                                    ? 'text-amber-700'
                                    : 'text-slate-900'
                              }`}
                            >
                              {product.stock}
                            </span>
                            <button
                              type="button"
                              onClick={() => onAdjustStock(product.id, 1)}
                              aria-label={`Aumentar estoque de ${product.name}`}
                              className="w-7 h-7 inline-flex items-center justify-center rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-slate-700"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          {isLow && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                              <AlertTriangle className="w-3 h-3" />
                              <span>Mín: {product.minStock}</span>
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={product.visibleOnSite}
                          aria-label={`Exibir ${product.name} na vitrine do site`}
                          onClick={() => onToggleVisibility(product.id)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md border transition-colors ${
                            product.visibleOnSite
                              ? 'bg-sky-50 text-[#0284C7] border-sky-200 hover:bg-sky-100'
                              : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'
                          }`}
                        >
                          {product.visibleOnSite ? (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              <span>Visível</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              <span>Oculto</span>
                            </>
                          )}
                        </button>
                      </td>

                      <td className="py-3 px-5 text-right whitespace-nowrap">
                        {isDeleting ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteProduct(product.id);
                                setDeleteConfirmId(null);
                              }}
                              className="px-2.5 py-1 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded"
                            >
                              Confirmar
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteConfirmId(null)}
                              className="px-2 py-1 text-xs font-semibold text-slate-600 bg-slate-100 rounded"
                            >
                              Cancelar
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditModal(product)}
                              aria-label={`Editar produto ${product.name}`}
                              className="p-2 text-slate-600 hover:text-[#0284C7] hover:bg-slate-100 rounded-lg transition-colors"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteConfirmId(product.id)}
                              aria-label={`Excluir produto ${product.name}`}
                              className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Product Modal */}
      {formOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-form-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 bg-[#0F172A] text-white flex items-center justify-between">
              <h3 id="product-form-title" className="text-base font-bold">
                {editingProduct ? 'Editar Produto' : 'Cadastrar Produto no Estoque'}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label="Fechar formulário de produto"
                className="p-1.5 text-slate-300 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="prod-name" className="block text-xs font-bold text-slate-700 mb-1">
                    Nome do Produto *
                  </label>
                  <input
                    id="prod-name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ex: Câmera Dome Full HD 2MP"
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  />
                </div>

                <div>
                  <label htmlFor="prod-sku" className="block text-xs font-bold text-slate-700 mb-1">
                    Código / SKU *
                  </label>
                  <input
                    id="prod-sku"
                    type="text"
                    required
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    placeholder="AST-CAM-009"
                    className="w-full px-3.5 py-2 text-sm font-mono uppercase border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-category"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Categoria
                  </label>
                  <select
                    id="prod-category"
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value as ProductCategory })
                    }
                    className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  >
                    {PRODUCT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="prod-cost" className="block text-xs font-bold text-slate-700 mb-1">
                    Preço de Custo (R$)
                  </label>
                  <input
                    id="prod-cost"
                    type="number"
                    min={0}
                    step="0.01"
                    value={formData.costPrice}
                    onChange={(e) =>
                      setFormData({ ...formData, costPrice: Number(e.target.value) || 0 })
                    }
                    className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label htmlFor="prod-sale" className="block text-xs font-bold text-slate-700 mb-1">
                    Preço de Venda (R$) *
                  </label>
                  <input
                    id="prod-sale"
                    type="number"
                    min={0}
                    step="0.01"
                    required
                    value={formData.salePrice}
                    onChange={(e) =>
                      setFormData({ ...formData, salePrice: Number(e.target.value) || 0 })
                    }
                    className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                  />
                  <p className="mt-1 text-xs text-emerald-700 font-mono tabular-nums font-semibold">
                    Margem de lucro estimada: {liveMargin.toFixed(1)}%
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="prod-stock"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Quantidade em Estoque
                  </label>
                  <input
                    id="prod-stock"
                    type="number"
                    min={0}
                    value={formData.stock}
                    onChange={(e) =>
                      setFormData({ ...formData, stock: Math.max(0, Number(e.target.value) || 0) })
                    }
                    className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-min-stock"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Estoque Mínimo (Alerta)
                  </label>
                  <input
                    id="prod-min-stock"
                    type="number"
                    min={0}
                    value={formData.minStock}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        minStock: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="block text-xs font-bold text-slate-700">
                      Imagem do Produto (Upload do Computador/Celular ou URL)
                    </span>
                    {isUploadedDeviceImage && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Imagem enviada</span>
                      </span>
                    )}
                  </div>

                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingImage(true);
                    }}
                    onDragLeave={() => setIsDraggingImage(false)}
                    onDrop={handleImageDrop}
                    className={`rounded-xl border p-3.5 transition-colors space-y-3 ${
                      isDraggingImage
                        ? 'border-[#0284C7] bg-sky-50/70'
                        : 'border-slate-200 bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3.5">
                      <div className="relative w-24 h-20 shrink-0">
                        <div
                          className={`w-full h-full rounded-lg overflow-hidden border bg-white ${
                            hasProductImage
                              ? 'border-slate-200'
                              : 'border-dashed border-slate-300'
                          }`}
                        >
                          {hasProductImage ? (
                            <ProductImage
                              src={formData.imageUrl}
                              alt={formData.name || 'Prévia do produto'}
                              category={formData.category}
                              compact
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 text-slate-400 px-1 text-center">
                              <ProductImage
                                src=""
                                alt="Sem foto"
                                category={formData.category}
                                compact
                                className="bg-transparent"
                              />
                              <span className="text-[10px] font-semibold text-slate-400 mt-1">
                                Sem foto
                              </span>
                            </div>
                          )}
                        </div>

                        {hasProductImage && (
                          <button
                            type="button"
                            onClick={handleClearImage}
                            aria-label="Excluir foto do produto"
                            title="Excluir foto"
                            className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-white border border-red-200 text-red-600 hover:bg-red-600 hover:text-white hover:border-red-600 shadow-sm flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="flex-1 min-w-0 space-y-2">
                        <input
                          ref={fileInputRef}
                          id="prod-image-file"
                          type="file"
                          accept="image/*"
                          onChange={handleFileInputChange}
                          aria-label="Selecionar imagem do computador ou celular"
                          className="sr-only"
                        />

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={isUploadingImage}
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-white bg-[#0F172A] hover:bg-[#1E293B] disabled:opacity-60 rounded-lg transition-colors"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>
                              {isUploadingImage
                                ? 'Processando foto...'
                                : 'Enviar foto do PC ou Celular'}
                            </span>
                          </button>

                          {hasProductImage && (
                            <button
                              type="button"
                              onClick={handleClearImage}
                              className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-semibold text-red-600 hover:text-white hover:bg-red-600 bg-white border border-red-200 hover:border-red-600 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Excluir foto</span>
                            </button>
                          )}
                        </div>

                        {imageUploadError ? (
                          <p role="alert" className="text-xs font-semibold text-red-600">
                            {imageUploadError}
                          </p>
                        ) : isUploadedDeviceImage ? (
                          <p className="text-xs text-emerald-700 truncate">
                            {uploadedFileName
                              ? `Arquivo carregado: ${uploadedFileName}`
                              : 'Foto do dispositivo salva e pronta para exibição na vitrine.'}
                          </p>
                        ) : !hasProductImage ? (
                          <p className="text-xs text-slate-500">
                            Foto removida. Envie uma nova do PC/celular, cole uma URL ou escolha um
                            padrão abaixo.
                          </p>
                        ) : (
                          <p className="text-xs text-slate-500">
                            JPG, PNG ou WEBP (até 10 MB). Clique no botão acima ou arraste a foto
                            aqui.
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1 pt-2 border-t border-slate-200/80">
                      <label
                        htmlFor="prod-image-url"
                        className="block text-[11px] font-semibold text-slate-600"
                      >
                        Ou informe a URL da imagem
                      </label>
                      <div className="relative">
                        <Link2 className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="prod-image-url"
                          type="text"
                          value={isUploadedDeviceImage ? '' : formData.imageUrl}
                          onChange={(e) => {
                            setUploadedFileName('');
                            setImageUploadError('');
                            setFormData({ ...formData, imageUrl: e.target.value });
                          }}
                          placeholder={
                            isUploadedDeviceImage
                              ? 'Cole uma URL (https://...) se quiser substituir a foto enviada'
                              : 'https://... ou selecione uma foto padrão abaixo'
                          }
                          className="w-full pl-8.5 pr-9 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                        />
                        {!isUploadedDeviceImage && hasProductImage && (
                          <button
                            type="button"
                            onClick={handleClearImage}
                            aria-label="Limpar URL da imagem"
                            title="Limpar URL"
                            className="p-1 text-slate-400 hover:text-red-600 absolute right-2 top-1/2 -translate-y-1/2 rounded transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-semibold text-slate-500 mr-0.5">
                        Fotos padrão:
                      </span>
                      {IMAGE_PRESET_OPTIONS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setUploadedFileName('');
                            setImageUploadError('');
                            setFormData({ ...formData, imageUrl: preset.url });
                          }}
                          className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors ${
                            formData.imageUrl === preset.url
                              ? 'bg-[#0F172A] text-white border-[#0F172A]'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="prod-desc" className="block text-xs font-bold text-slate-700 mb-1">
                    Descrição Técnica
                  </label>
                  <textarea
                    id="prod-desc"
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Especificações técnicas, alcance do infravermelho, material, garantia..."
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2 flex items-center justify-between bg-[#F8FAFC] border border-slate-200 rounded-xl p-3.5">
                  <div>
                    <p className="text-sm font-bold text-slate-900">Exibir na Vitrine do Site</p>
                    <p className="text-xs text-slate-500">
                      Produtos ativos e com estoque maior que zero aparecem automaticamente no site
                      público.
                    </p>
                  </div>
                  <input
                    id="prod-visible"
                    type="checkbox"
                    checked={formData.visibleOnSite}
                    onChange={(e) => setFormData({ ...formData, visibleOnSite: e.target.checked })}
                    className="w-5 h-5 accent-[#0284C7] rounded cursor-pointer"
                  />
                </div>
              </div>

              {formError && (
                <p
                  role="alert"
                  className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
                >
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-bold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg"
                >
                  {editingProduct ? 'Salvar Alterações' : 'Cadastrar Produto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
