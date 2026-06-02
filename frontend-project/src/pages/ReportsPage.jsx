import { useState, useEffect } from 'react';
import { transactionAPI } from '../services/api';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    title: { display: false }
  },
  scales: {
    y: { beginAtZero: true, grid: { color: '#f0f0f0' } },
    x: { grid: { display: false } }
  }
};

function StatCard({ icon, label, value, color }) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-16">
      <span className="text-6xl block mb-4">📊</span>
      <h3 className="text-xl font-medium text-gray-600">No Data Available</h3>
      <p className="text-gray-400">Start by adding products and recording transactions to see reports.</p>
    </div>
  );
}

export default function ReportsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await transactionAPI.getReportStats();
        setStats(res.data.data);
      } catch (err) {
        alert('Error fetching report data');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <p className="text-gray-500 text-center py-12">Loading reports...</p>;

  if (!stats || (stats.totalProducts === 0 && stats.totalTransactions === 0)) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-800">Reports & Analytics</h1>
        <EmptyState />
      </div>
    );
  }

  const chartData = {
    labels: stats.dailyActivity?.map(d => d._id) || [],
    datasets: [{
      label: 'Transactions',
      data: stats.dailyActivity?.map(d => d.count) || [],
      backgroundColor: '#0ea5e9',
      borderRadius: 6
    }]
  };

  const topProducts = stats.topProducts || [];

  const copySummary = () => {
    const summary = [
      `StockHub Report - ${new Date().toLocaleDateString()}`,
      `Total Products: ${stats.totalProducts}`,
      `Total Warehouses: ${stats.totalWarehouses}`,
      `Total Transactions: ${stats.totalTransactions}`,
      `Stock In Count: ${stats.stockInCount}`,
      `Stock Out Count: ${stats.stockOutCount}`,
      `Total Stock Value: $${stats.totalStockValue?.toFixed(2)}`,
      `Top Products: ${topProducts.map(p => `${p._id} (${p.totalMoved})`).join(', ')}`
    ].join('\n');
    navigator.clipboard.writeText(summary);
    alert('Report summary copied to clipboard!');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Reports & Analytics</h1>
        <button onClick={copySummary} className="btn-secondary text-sm">
          📋 Copy Summary
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="📦" label="Total Products" value={stats.totalProducts} color="bg-blue-100" />
        <StatCard icon="🏭" label="Warehouses" value={stats.totalWarehouses} color="bg-purple-100" />
        <StatCard icon="📥" label="Stock In" value={stats.stockInCount} color="bg-green-100" />
        <StatCard icon="📤" label="Stock Out" value={stats.stockOutCount} color="bg-orange-100" />
        <StatCard icon="💰" label="Stock Value" value={`$${stats.totalStockValue?.toFixed(2)}`} color="bg-yellow-100" />
        <StatCard icon="📊" label="Total Transactions" value={stats.totalTransactions} color="bg-indigo-100" />
        <StatCard icon="📥" label="Total Stock In Qty" value={stats.totalStockIn} color="bg-emerald-100" />
        <StatCard icon="📤" label="Total Stock Out Qty" value={stats.totalStockOut} color="bg-rose-100" />
      </div>

      {chartData.labels.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Activity (Last 7 Days)</h3>
          <div className="h-64">
            <Bar data={chartData} options={chartOptions} />
          </div>
        </div>
      )}

      {topProducts.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Top Products by Movement</h3>
          <div className="space-y-3">
            {topProducts.map((p, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white ${
                    i === 0 ? 'bg-yellow-500' : i === 1 ? 'bg-gray-400' : 'bg-amber-600'
                  }`}>
                    {i + 1}
                  </span>
                  <span className="font-medium text-gray-700">{p._id}</span>
                </div>
                <span className="text-sm font-semibold text-primary-600">{p.totalMoved} units moved</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
