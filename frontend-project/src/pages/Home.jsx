import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-primary-600 to-accent-600 rounded-2xl p-8 md:p-12 text-white">
        <h1 className="text-3xl md:text-4xl font-bold mb-4">Welcome to StockHub</h1>
        <p className="text-lg text-white/90 max-w-2xl">
          Your comprehensive stock management solution. Track products, manage warehouses, 
          record transactions, and generate insightful reports effortlessly.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Link to="/products" className="card group">
          <div className="text-4xl mb-3">📦</div>
          <h3 className="text-lg font-semibold text-gray-800 group-hover:text-primary-600 transition-colors">Products</h3>
          <p className="text-sm text-gray-500 mt-1">Manage your product inventory with detailed records</p>
        </Link>

        <Link to="/warehouses" className="card group">
          <div className="text-4xl mb-3">🏭</div>
          <h3 className="text-lg font-semibold text-gray-800 group-hover:text-primary-600 transition-colors">Warehouses</h3>
          <p className="text-sm text-gray-500 mt-1">Track warehouse locations and storage details</p>
        </Link>

        <Link to="/transactions" className="card group">
          <div className="text-4xl mb-3">🔄</div>
          <h3 className="text-lg font-semibold text-gray-800 group-hover:text-primary-600 transition-colors">Transactions</h3>
          <p className="text-sm text-gray-500 mt-1">Record stock in and stock out movements</p>
        </Link>

        <Link to="/reports" className="card group">
          <div className="text-4xl mb-3">📊</div>
          <h3 className="text-lg font-semibold text-gray-800 group-hover:text-primary-600 transition-colors">Reports</h3>
          <p className="text-sm text-gray-500 mt-1">View analytics and generate inventory reports</p>
        </Link>
      </div>
    </div>
  );
}
