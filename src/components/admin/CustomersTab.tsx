import { FormEvent, useMemo, useState } from 'react';
import {
  MapPin,
  MessageCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { Customer, Sale } from '../../types';
import {
  formatCpfCnpj,
  formatCurrencyBRL,
  formatDateBR,
  formatPhoneBR,
} from '../../utils/formatters';

interface CustomersTabProps {
  customers: Customer[];
  sales: Sale[];
  onSaveCustomer: (
    data: Omit<Customer, 'id' | 'createdAt'>,
    editingId?: string
  ) => void;
  onDeleteCustomer: (customerId: string) => void;
  onContactCustomerWhatsApp: (customer: Customer) => void;
}

const EMPTY_FORM: Omit<Customer, 'id' | 'createdAt'> = {
  name: '',
  document: '',
  phone: '',
  email: '',
  street: '',
  number: '',
  neighborhood: '',
  city: 'Quirinópolis - GO',
  technicalNotes: '',
};

export function CustomersTab({
  customers,
  sales,
  onSaveCustomer,
  onDeleteCustomer,
  onContactCustomerWhatsApp,
}: CustomersTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return customers.filter((c) => {
      if (!q) return true;
      const hay = `${c.name} ${c.document} ${c.phone} ${c.neighborhood} ${c.city} ${c.technicalNotes}`.toLowerCase();
      return hay.includes(q);
    });
  }, [customers, searchQuery]);

  const customerSalesMap = useMemo(() => {
    const map = new Map<string, Sale[]>();
    for (const sale of sales) {
      const list = map.get(sale.customerId) ?? [];
      list.push(sale);
      map.set(sale.customerId, list);
    }
    return map;
  }, [sales]);

  const openCreateModal = () => {
    setEditingCustomer(null);
    setFormData(EMPTY_FORM);
    setFormError('');
    setFormOpen(true);
  };

  const openEditModal = (customer: Customer) => {
    setEditingCustomer(customer);
    setFormData({
      name: customer.name,
      document: customer.document,
      phone: customer.phone,
      email: customer.email,
      street: customer.street,
      number: customer.number,
      neighborhood: customer.neighborhood,
      city: customer.city,
      technicalNotes: customer.technicalNotes,
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (formData.name.trim().length < 2) {
      setFormError('Informe o nome completo ou razão social do cliente.');
      return;
    }
    if (formData.phone.replace(/\D/g, '').length < 8) {
      setFormError('Informe um número de telefone/WhatsApp válido.');
      return;
    }

    onSaveCustomer(
      {
        ...formData,
        name: formData.name.trim(),
        email: formData.email.trim(),
        street: formData.street.trim(),
        number: formData.number.trim(),
        neighborhood: formData.neighborhood.trim(),
        city: formData.city.trim() || 'Quirinópolis - GO',
        technicalNotes: formData.technicalNotes.trim(),
      },
      editingCustomer?.id
    );
    setFormOpen(false);
  };

  const selectedCustomerSales = selectedCustomer
    ? [...(customerSalesMap.get(selectedCustomer.id) ?? [])].sort((a, b) =>
        b.date.localeCompare(a.date)
      )
    : [];

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <label htmlFor="customers-search" className="sr-only">
            Pesquisar clientes
          </label>
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="customers-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Pesquisar por nome, CPF/CNPJ, bairro ou observação..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
          />
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Novo Cliente</span>
        </button>
      </div>

      {/* Customers Grid / List */}
      {filteredCustomers.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <Users className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="mt-3 text-base font-bold text-slate-900">Nenhum cliente encontrado</h3>
          <p className="mt-1 text-sm text-slate-500">
            Cadastre seus clientes de Quirinópolis e região para acompanhar instalações e compras.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-3 px-5">Cliente / Empresa</th>
                  <th className="py-3 px-4">Contato</th>
                  <th className="py-3 px-4">Endereço da Instalação</th>
                  <th className="py-3 px-4">Observações Técnicas</th>
                  <th className="py-3 px-4 text-right">Compras</th>
                  <th className="py-3 px-5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredCustomers.map((customer) => {
                  const linkedSales = customerSalesMap.get(customer.id) ?? [];
                  const isDeleting = deleteConfirmId === customer.id;
                  return (
                    <tr key={customer.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-5">
                        <button
                          type="button"
                          onClick={() => setSelectedCustomer(customer)}
                          className="text-left group"
                        >
                          <p className="font-bold text-[#0F172A] group-hover:text-[#0284C7] transition-colors">
                            {customer.name}
                          </p>
                          <p className="text-xs text-slate-500 font-mono tabular-nums">
                            {customer.document || 'CPF/CNPJ não informado'}
                          </p>
                        </button>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className="font-mono tabular-nums text-xs font-semibold text-slate-800">
                          {customer.phone}
                        </p>
                        <p className="text-xs text-slate-500 truncate max-w-[190px]">
                          {customer.email || '—'}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 max-w-[220px]">
                        <p className="truncate">
                          {customer.street ? `${customer.street}, ${customer.number || 'S/N'}` : '—'}
                        </p>
                        <p className="text-slate-500 truncate">
                          {[customer.neighborhood, customer.city].filter(Boolean).join(' · ')}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 max-w-[240px]">
                        <p className="line-clamp-2">{customer.technicalNotes || '—'}</p>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs font-bold text-slate-700 whitespace-nowrap">
                        {linkedSales.length} {linkedSales.length === 1 ? 'venda' : 'vendas'}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        {isDeleting ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteCustomer(customer.id);
                                setDeleteConfirmId(null);
                                if (selectedCustomer?.id === customer.id) setSelectedCustomer(null);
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
                              onClick={() => onContactCustomerWhatsApp(customer)}
                              aria-label={`Chamar ${customer.name} no WhatsApp`}
                              className="p-2 text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                              title="Chamar no WhatsApp"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(customer)}
                              aria-label={`Editar cliente ${customer.name}`}
                              className="p-2 text-slate-600 hover:text-[#0284C7] hover:bg-slate-100 rounded-lg transition-colors"
                              title="Editar"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteConfirmId(customer.id)}
                              aria-label={`Excluir cliente ${customer.name}`}
                              className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Excluir"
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
        </div>
      )}

      {/* Customer Detail + Purchase History Modal */}
      {selectedCustomer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="customer-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="px-6 py-4 bg-[#0F172A] text-white flex items-center justify-between">
              <div>
                <h3 id="customer-detail-title" className="text-base font-bold">
                  {selectedCustomer.name}
                </h3>
                <p className="text-xs text-slate-300 font-mono tabular-nums">
                  {selectedCustomer.document || 'Sem CPF/CNPJ'} · {selectedCustomer.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                aria-label="Fechar ficha do cliente"
                className="p-1.5 text-slate-300 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-1.5">
                  <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#0284C7]" />
                    <span>Endereço da Instalação</span>
                  </p>
                  <p className="text-slate-900 font-medium">
                    {selectedCustomer.street
                      ? `${selectedCustomer.street}, ${selectedCustomer.number || 'S/N'}`
                      : 'Endereço não cadastrado'}
                  </p>
                  <p className="text-xs text-slate-600">
                    {[selectedCustomer.neighborhood, selectedCustomer.city]
                      .filter(Boolean)
                      .join(' — ')}
                  </p>
                </div>

                <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-1.5">
                  <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                    <Wrench className="w-3.5 h-3.5 text-[#0284C7]" />
                    <span>Observações Técnicas</span>
                  </p>
                  <p className="text-slate-800 text-xs leading-relaxed">
                    {selectedCustomer.technicalNotes || 'Nenhuma observação técnica registrada.'}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold text-[#0F172A] mb-3">
                  Histórico de Vendas e Instalações ({selectedCustomerSales.length})
                </h4>
                {selectedCustomerSales.length === 0 ? (
                  <p className="text-sm text-slate-500 bg-[#F8FAFC] border border-slate-200 rounded-xl p-4">
                    Este cliente ainda não possui vendas vinculadas.
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                    {selectedCustomerSales.map((sale) => (
                      <li
                        key={sale.id}
                        className="p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            <span className="font-mono text-xs text-slate-500 mr-2">
                              {sale.code}
                            </span>
                            {sale.status}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {formatDateBR(sale.date)} · {sale.paymentMethod} ·{' '}
                            {sale.items.map((i) => `${i.quantity}x ${i.productName}`).join(', ')}
                          </p>
                        </div>
                        <span className="font-mono tabular-nums font-extrabold text-[#0F172A] shrink-0">
                          {formatCurrencyBRL(sale.total)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="px-6 py-4 bg-[#F8FAFC] border-t border-slate-200 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onContactCustomerWhatsApp(selectedCustomer)}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chamar no WhatsApp</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Customer Modal */}
      {formOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="customer-form-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 bg-[#0F172A] text-white flex items-center justify-between">
              <h3 id="customer-form-title" className="text-base font-bold">
                {editingCustomer ? 'Editar Cliente' : 'Cadastrar Novo Cliente'}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label="Fechar formulário de cliente"
                className="p-1.5 text-slate-300 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="cli-name" className="block text-xs font-bold text-slate-700 mb-1">
                    Nome Completo ou Empresa *
                  </label>
                  <input
                    id="cli-name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ex: Fazenda Rio Claro ou Marcos Antônio"
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  />
                </div>

                <div>
                  <label htmlFor="cli-doc" className="block text-xs font-bold text-slate-700 mb-1">
                    CPF / CNPJ
                  </label>
                  <input
                    id="cli-doc"
                    type="text"
                    value={formData.document}
                    onChange={(e) =>
                      setFormData({ ...formData, document: formatCpfCnpj(e.target.value) })
                    }
                    placeholder="000.000.000-00"
                    className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label htmlFor="cli-phone" className="block text-xs font-bold text-slate-700 mb-1">
                    Telefone / WhatsApp *
                  </label>
                  <input
                    id="cli-phone"
                    type="text"
                    required
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: formatPhoneBR(e.target.value) })
                    }
                    placeholder="(64) 99999-9999"
                    className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="cli-email" className="block text-xs font-bold text-slate-700 mb-1">
                    E-mail
                  </label>
                  <input
                    id="cli-email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="cliente@email.com.br"
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label htmlFor="cli-street" className="block text-xs font-bold text-slate-700 mb-1">
                    Rua / Logradouro
                  </label>
                  <input
                    id="cli-street"
                    type="text"
                    value={formData.street}
                    onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                    placeholder="Rua Prof. Glicério da Cunha"
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label htmlFor="cli-number" className="block text-xs font-bold text-slate-700 mb-1">
                    Número
                  </label>
                  <input
                    id="cli-number"
                    type="text"
                    value={formData.number}
                    onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                    placeholder="78"
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cli-neighborhood"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Bairro
                  </label>
                  <input
                    id="cli-neighborhood"
                    type="text"
                    value={formData.neighborhood}
                    onChange={(e) => setFormData({ ...formData, neighborhood: e.target.value })}
                    placeholder="Centro"
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label htmlFor="cli-city" className="block text-xs font-bold text-slate-700 mb-1">
                    Cidade
                  </label>
                  <input
                    id="cli-city"
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="Quirinópolis - GO"
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="cli-notes" className="block text-xs font-bold text-slate-700 mb-1">
                    Observações Técnicas
                  </label>
                  <textarea
                    id="cli-notes"
                    rows={3}
                    value={formData.technicalNotes}
                    onChange={(e) => setFormData({ ...formData, technicalNotes: e.target.value })}
                    placeholder='Ex: "Muro de 30m", "DVR Intelbras 8 canais instalado", "Acesso rural"'
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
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
                  {editingCustomer ? 'Salvar Alterações' : 'Cadastrar Cliente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
