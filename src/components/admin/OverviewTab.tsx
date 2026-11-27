import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AdminTab, Customer, Product, Sale } from '../../types';
import { formatCurrencyBRL, formatDateBR } from '../../utils/formatters';
import {
  buildMonthlySalesChartData,
  buildWeeklySalesChartData,
  computeDashboardKpis,
  getLowStockProducts,
} from '../../utils/inventoryLogic';

interface OverviewTabProps {
  sales: Sale[];
  customers: Customer[];
  products: Product[];
  onNavigateTab: (tab: AdminTab) => void;
}

export function OverviewTab({ sales, customers, products, onNavigateTab }: OverviewTabProps) {
  const [chartPeriod, setChartPeriod] = useState<'mensal' | 'semanal'>('mensal');

  const kpis = useMemo(
    () => computeDashboardKpis(sales, customers, products),
    [sales, customers, products]
  );

  const chartData = useMemo(
    () =>
      chartPeriod === 'mensal'
        ? buildMonthlySalesChartData(sales)
        : buildWeeklySalesChartData(sales),
    [sales, chartPeriod]
  );

  const recentSales = useMemo(
    () => [...sales].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5),
    [sales]
  );

  const lowStockProducts = useMemo(() => getLowStockProducts(products), [products]);

  return (
    <div className="space-y-6">
      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Faturamento Total</span>
            <DollarSign className="w-4 h-4 text-[#0284C7]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#0F172A] font-mono tabular-nums">
            {formatCurrencyBRL(kpis.totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            Mês atual: {formatCurrencyBRL(kpis.monthlyRevenue)}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Vendas Realizadas</span>
            <ShoppingBag className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#0F172A] font-mono tabular-nums">
            {kpis.completedSalesCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {kpis.totalSalesCount} atendimentos no total (incl. orçamentos)
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Clientes Cadastrados</span>
            <Users className="w-4 h-4 text-[#0284C7]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#0F172A] font-mono tabular-nums">
            {kpis.customersCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Residências, empresas e fazendas</p>
        </div>

        <div
          className={`rounded-xl p-5 border ${
            kpis.lowStockCount > 0
              ? 'bg-amber-50 border-amber-300'
              : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-semibold ${
                kpis.lowStockCount > 0 ? 'text-amber-900' : 'text-slate-500'
              }`}
            >
              Alertas de Estoque Baixo
            </span>
            <AlertTriangle
              className={`w-4 h-4 ${kpis.lowStockCount > 0 ? 'text-red-600' : 'text-slate-400'}`}
            />
          </div>
          <p
            className={`mt-2 text-2xl font-extrabold font-mono tabular-nums ${
              kpis.lowStockCount > 0 ? 'text-red-700' : 'text-[#0F172A]'
            }`}
          >
            {kpis.lowStockCount}
          </p>
          <p
            className={`mt-1 text-xs ${
              kpis.lowStockCount > 0 ? 'text-amber-800 font-medium' : 'text-slate-500'
            }`}
          >
            {kpis.lowStockCount > 0
              ? 'Itens no limite mínimo de reposição'
              : 'Todos os produtos acima do mínimo'}
          </p>
        </div>
      </div>

      {/* Main Chart + Low Stock Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sales Chart */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#0284C7]" />
                <span>Desempenho de Vendas</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Faturamento realizado (vendas pagas e concluídas)
              </p>
            </div>

            <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start">
              <button
                type="button"
                onClick={() => setChartPeriod('mensal')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  chartPeriod === 'mensal'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Por Mês
              </button>
              <button
                type="button"
                onClick={() => setChartPeriod('semanal')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  chartPeriod === 'semanal'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Por Semana
              </button>
            </div>
          </div>

          <div className="h-72 w-full">
            {chartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">
                Nenhuma venda concluída registrada para exibir no gráfico.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#64748B', fontSize: 12 }}
                    axisLine={{ stroke: '#CBD5E1' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#64748B', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `R$ ${Number(v).toLocaleString('pt-BR')}`}
                    width={84}
                  />
                  <Tooltip
                    formatter={(value) => [
                      formatCurrencyBRL(Number(value ?? 0)),
                      'Faturamento',
                    ]}
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      border: 'none',
                      borderRadius: '10px',
                      color: '#F8FAFC',
                      fontSize: '12px',
                    }}
                    itemStyle={{ color: '#38BDF8' }}
                  />
                  <Bar dataKey="faturamento" fill="#0284C7" radius={[6, 6, 0, 0]} maxBarSize={52} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Low Stock Alert List */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-base font-bold text-[#0F172A]">
                Produtos Precisando de Reposição
              </h2>
              <button
                type="button"
                onClick={() => onNavigateTab('inventory')}
                className="text-xs font-semibold text-[#0284C7] hover:underline whitespace-nowrap"
              >
                Abrir Estoque
              </button>
            </div>

            {lowStockProducts.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500">
                Estoque saudável. Nenhum produto atingiu o nível mínimo.
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {lowStockProducts.map((product) => {
                  const critical = product.stock === 0;
                  return (
                    <li key={product.id} className="py-3 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {product.name}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {product.category} · Mínimo:{' '}
                          <span className="font-mono tabular-nums">{product.minStock} un.</span>
                        </p>
                      </div>
                      <span
                        className={`text-xs font-mono tabular-nums font-bold shrink-0 ${
                          critical ? 'text-red-600' : 'text-amber-700'
                        }`}
                      >
                        {critical ? 'Esgotado (0)' : `${product.stock} un.`}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('inventory')}
            className="mt-4 w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            <span>Gerenciar Reposição</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Recent Sales Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h2 className="text-base font-bold text-[#0F172A]">Últimas Vendas</h2>
          <button
            type="button"
            onClick={() => onNavigateTab('sales')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] hover:underline whitespace-nowrap"
          >
            <span>Ver histórico completo</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-slate-200 text-xs font-semibold text-slate-500">
                <th className="py-3 px-6">Pedido</th>
                <th className="py-3 px-4">Cliente</th>
                <th className="py-3 px-4">Data</th>
                <th className="py-3 px-4">Pagamento</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-6 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {recentSales.map((sale) => (
                <tr key={sale.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-6 font-mono text-xs font-semibold text-slate-700 whitespace-nowrap">
                    {sale.code}
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-900">{sale.customerName}</td>
                  <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                    {formatDateBR(sale.date)}
                  </td>
                  <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                    {sale.paymentMethod}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span
                      className={`text-xs font-semibold ${
                        sale.status === 'Concluído/Instalado'
                          ? 'text-emerald-700'
                          : sale.status === 'Pago'
                            ? 'text-[#0284C7]'
                            : sale.status === 'Pendente'
                              ? 'text-amber-700'
                              : 'text-slate-600'
                      }`}
                    >
                      {sale.status}
                    </span>
                  </td>
                  <td className="py-3 px-6 text-right font-mono tabular-nums font-bold text-slate-900 whitespace-nowrap">
                    {formatCurrencyBRL(sale.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
