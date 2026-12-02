import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { BarChart, Bar, Cell, LabelList, LineChart, Line, Pie, PieChart, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getDashboardStats } from '../api/dashboard';
import { getLowStock } from '../../inventory/api/inventory';
import { useAuth } from '../../auth/hooks/useAuth';
import { getTopProducts, getDailySales, getSalesByPaymentMethod } from '../../reports/api/reports';
import { paymentMethodLabel } from '../../payments/lib/paymentMethods';
import { Card } from '../../../shared/ui/Card';
import { Spinner } from '../../../shared/ui/Spinner';
import { daysAgoISO, formatShortDate, monthStartISO, todayISO } from '../../../shared/utils/date';
import { formatMoney } from '../../../shared/utils/money';

const REFRESH_MS = 60_000;
const PAYMENT_COLORS = ['#1e6b52', '#16a34a', '#9333ea', '#f59e0b'];

export function DashboardPage() {
  const { user } = useAuth();
  const canSeeStock = user?.role === 'admin' || user?.role === 'manager';
  const { data: lowStock } = useQuery({
    queryKey: ['lowStock'],
    queryFn: getLowStock,
    enabled: canSeeStock,
    refetchInterval: REFRESH_MS,
  });
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: getDashboardStats,
    refetchInterval: REFRESH_MS,
  });

  const today = todayISO();
  const thirtyDaysAgo = daysAgoISO(30);
  const now = new Date();
  const monthName = now.toLocaleDateString('en-US', { month: 'long' });
  const monthStart = monthStartISO();

  const { data: topProducts } = useQuery({
    queryKey: ['topProducts', monthStart, today],
    queryFn: () => getTopProducts(monthStart, today),
    refetchInterval: REFRESH_MS,
  });

  const { data: dailySales } = useQuery({
    queryKey: ['dailySales', thirtyDaysAgo, today],
    queryFn: () => getDailySales(thirtyDaysAgo, today),
    refetchInterval: REFRESH_MS,
  });

  const { data: paymentMethods } = useQuery({
    queryKey: ['paymentMethods', thirtyDaysAgo, today],
    queryFn: () => getSalesByPaymentMethod(thirtyDaysAgo, today),
    refetchInterval: REFRESH_MS,
  });

  const paymentMix = useMemo(
    () =>
      (paymentMethods ?? []).map((entry) => ({
        method: entry.method,
        label: paymentMethodLabel(entry.method),
        count: entry.count,
        value: Number(entry.total),
      })),
    [paymentMethods],
  );

  const paymentTotal = useMemo(
    () => paymentMix.reduce((total, entry) => total + entry.value, 0),
    [paymentMix],
  );

  const salesTrend = useMemo(
    () =>
      (dailySales ?? []).map((day) => ({
        label: formatShortDate(day.date),
        date: day.date,
        sales: Number(day.total),
        transactions: day.transaction_count,
      })),
    [dailySales],
  );

  if (statsLoading) {
    return <Spinner className="h-64" />;
  }

  return (
    <div className="page">
      <section className="rounded-xl bg-ink p-5 text-white sm:p-7">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-medium text-primary-200">Sold today</p>
            <p className="mt-1 font-display text-4xl font-bold tracking-tight sm:text-5xl">
              UGX {Number(stats?.today_revenue ?? 0).toLocaleString('en-UG')}
            </p>
            <p className="mt-2 text-sm text-primary-200">
              {stats?.today_sales ?? 0} sale{stats?.today_sales === 1 ? '' : 's'} · average UGX{' '}
              {Number(stats?.average_sale_value ?? 0).toLocaleString('en-UG')}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/pos?voice=1" className="btn-voice">
              Voice sale
            </Link>
            {canSeeStock && (
              <Link
                to="/reports"
                className="btn border border-white/25 text-white hover:bg-white/10"
              >
                Daily report
              </Link>
            )}
          </div>
        </div>
      </section>

      {(stats?.low_stock_count ?? 0) + (stats?.out_of_stock_count ?? 0) > 0 && (
        <section
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-bold text-error">
                {stats?.out_of_stock_count
                  ? `${stats.out_of_stock_count} out of stock`
                  : `${stats?.low_stock_count} running low`}
                {stats?.out_of_stock_count && stats?.low_stock_count
                  ? `, ${stats.low_stock_count} running low`
                  : ''}
              </h3>
              {lowStock && lowStock.length > 0 && (
                <p className="mt-1 text-sm text-surface-600">
                  {lowStock
                    .slice(0, 4)
                    .map((item) => `${item.product_name} (${item.available_quantity})`)
                    .join(', ')}
                  {lowStock.length > 4 ? ` and ${lowStock.length - 4} more` : ''}
                </p>
              )}
            </div>
            {canSeeStock && (
              <Link to="/inventory" className="btn-danger btn-sm">
                Restock
              </Link>
            )}
          </div>
        </section>
      )}

      <div className="stat-grid-3">
        <StatCard title="This week" value={`UGX ${Number(stats?.week_revenue ?? 0).toLocaleString('en-UG')}`} subtitle={`${stats?.week_sales ?? 0} sales`} />
        <StatCard title={`${monthName}`} value={`UGX ${Number(stats?.month_revenue ?? 0).toLocaleString('en-UG')}`} subtitle={`${stats?.month_sales ?? 0} sales`} />
        <StatCard title="Gross profit" value={`UGX ${Number(stats?.gross_profit ?? 0).toLocaleString('en-UG')}`} subtitle={`${stats?.total_products ?? 0} products on your shelves`} />
      </div>

      <Card title="Sales over time" subtitle="Last 30 days">
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={salesTrend}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e8ebe5" />
            <XAxis dataKey="label" tick={{ fontSize: 12 }} minTickGap={24} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip
              labelFormatter={(_, payload) => payload?.[0]?.payload?.date ?? ''}
              formatter={(value: number) => [formatMoney(value), 'Sales']}
            />
            <Line
              type="monotone"
              dataKey="sales"
              stroke="#1e6b52"
              strokeWidth={2}
              dot={{ r: 3, fill: '#1e6b52', strokeWidth: 0 }}
              activeDot={{ r: 5, strokeWidth: 0 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      <Card title="Payment mix" subtitle="Last 30 days">
        {paymentMix.length === 0 ? (
          <p className="py-10 text-center text-sm text-surface-400">
            No paid sales in this period.
          </p>
        ) : (
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:gap-8">
            <div className="h-[200px] w-full max-w-xs self-center md:h-[220px] md:w-1/2 md:max-w-none">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={paymentMix}
                    dataKey="value"
                    nameKey="label"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={2}
                  >
                    {paymentMix.map((entry, index) => (
                      <Cell
                        key={entry.method}
                        fill={PAYMENT_COLORS[index % PAYMENT_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => [formatMoney(value), 'Sales']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-3">
              {paymentMix.map((entry, index) => (
                <div key={entry.method} className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor: PAYMENT_COLORS[index % PAYMENT_COLORS.length],
                      }}
                    />
                    <div>
                      <p className="text-sm font-medium text-surface-600">{entry.label}</p>
                      <p className="text-xs text-surface-400">{entry.count} sales</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-surface-600">
                      {formatMoney(entry.value)}
                    </p>
                    <p className="text-xs text-surface-400">
                      {paymentTotal > 0 ? ((entry.value / paymentTotal) * 100).toFixed(1) : '0.0'}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      <Card title="Top products" subtitle={`Best sellers in ${monthName}`}>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={(topProducts || []).slice(0, 5)} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#e8ebe5" />
            <XAxis type="number" tick={{ fontSize: 12 }} />
            <YAxis type="category" dataKey="product_name" tick={{ fontSize: 12 }} width={120} interval={0} tickFormatter={(value: string) => (value.length > 16 ? `${value.slice(0, 15)}…` : value)} />
            <Tooltip formatter={(value: number) => [value, 'Units sold']} />
            <Bar dataKey="quantity_sold" fill="#1e6b52">
              <LabelList dataKey="quantity_sold" position="right" fontSize={12} fill="#4b5563" />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}

function StatCard({ title, value, subtitle }: { title: string; value: string; subtitle?: string }) {
  return (
    <div className="card">
      <p className="text-sm font-medium text-surface-400">{title}</p>
      <p className="mt-1 font-display text-2xl font-bold text-ink">{value}</p>
      {subtitle && <p className="mt-1 text-xs text-surface-400">{subtitle}</p>}
    </div>
  );
}
