import { useState, useEffect, useCallback } from 'react';
import { transactionAPI, productAPI, warehouseAPI } from '../services/api';
import confetti from 'canvas-confetti';

function TransactionForm({ onSuccess, editTransaction, setEditTransaction }) {
  const [form, setForm] = useState({
    transactionDate: '', quantityMoved: '', transactionType: 'stockIn',
    product: '', productCode: '', productName: '',
    warehouse: '', warehouseCode: '', warehouseName: ''
  });
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pRes, wRes] = await Promise.all([productAPI.getAll(), warehouseAPI.getAll()]);
        setProducts(pRes.data.data);
        setWarehouses(wRes.data.data);
      } catch (err) {
        alert('Error loading products/warehouses');
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (editTransaction) {
      setForm({
        transactionDate: editTransaction.transactionDate ? editTransaction.transactionDate.split('T')[0] : '',
        quantityMoved: editTransaction.quantityMoved?.toString() || '',
        transactionType: editTransaction.transactionType || 'stockIn',
        product: editTransaction.product?._id || editTransaction.product || '',
        productCode: editTransaction.productCode || '',
        productName: editTransaction.productName || '',
        warehouse: editTransaction.warehouse?._id || editTransaction.warehouse || '',
        warehouseCode: editTransaction.warehouseCode || '',
        warehouseName: editTransaction.warehouseName || ''
      });
    }
  }, [editTransaction]);

  const handleProductSelect = (e) => {
    const productId = e.target.value;
    const product = products.find(p => p._id === productId);
    setForm({
      ...form,
      product: productId,
      productCode: product ? product.productCode : '',
      productName: product ? product.productName : ''
    });
    if (product) {
      alert(`Template applied: ${product.productName} - you can still edit fields.`);
    }
  };

  const handleWarehouseSelect = (e) => {
    const warehouseId = e.target.value;
    const warehouse = warehouses.find(w => w._id === warehouseId);
    setForm({
      ...form,
      warehouse: warehouseId,
      warehouseCode: warehouse ? warehouse.warehouseCode : '',
      warehouseName: warehouse ? warehouse.warehouseName : ''
    });
    if (warehouse) {
      alert(`Warehouse selected: ${warehouse.warehouseName}`);
    }
  };

  const validate = () => {
    const errs = {};
    if (!form.transactionDate) errs.transactionDate = 'Date is required';
    if (!form.quantityMoved || parseInt(form.quantityMoved) < 1) errs.quantityMoved = 'Quantity must be at least 1';
    if (!form.product) errs.product = 'Select a product';
    if (!form.warehouse) errs.warehouse = 'Select a warehouse';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const data = {
        ...form,
        quantityMoved: parseInt(form.quantityMoved)
      };
      if (editTransaction) {
        await transactionAPI.update(editTransaction._id, data);
        alert('Transaction updated successfully!');
      } else {
        await transactionAPI.create(data);
        confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
        alert('Transaction created successfully! 🎉');
      }
      setForm({
        transactionDate: '', quantityMoved: '', transactionType: 'stockIn',
        product: '', productCode: '', productName: '',
        warehouse: '', warehouseCode: '', warehouseName: ''
      });
      setEditTransaction(null);
      onSuccess();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving transaction');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setForm({
      transactionDate: '', quantityMoved: '', transactionType: 'stockIn',
      product: '', productCode: '', productName: '',
      warehouse: '', warehouseCode: '', warehouseName: ''
    });
    setEditTransaction(null);
    setErrors({});
  };

  return (
    <div className="card">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">
        {editTransaction ? 'Edit Transaction' : 'New Stock Transaction'}
      </h2>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label className="form-label">Product *</label>
          <select name="product" value={form.product} onChange={handleProductSelect} className="input-field">
            <option value="">-- Select Product --</option>
            {products.map(p => (
              <option key={p._id} value={p._id}>#{p.productCode} - {p.productName} (Qty: {p.quantityInStock})</option>
            ))}
          </select>
          {errors.product && <p className="error-text">{errors.product}</p>}
        </div>
        <div>
          <label className="form-label">Product Code (Auto-filled)</label>
          <input type="text" value={form.productCode} className="input-field bg-gray-50" readOnly placeholder="Auto-filled" />
        </div>
        <div>
          <label className="form-label">Product Name (Auto-filled)</label>
          <input type="text" value={form.productName} className="input-field bg-gray-50" readOnly placeholder="Auto-filled" />
        </div>

        <div>
          <label className="form-label">Warehouse *</label>
          <select name="warehouse" value={form.warehouse} onChange={handleWarehouseSelect} className="input-field">
            <option value="">-- Select Warehouse --</option>
            {warehouses.map(w => (
              <option key={w._id} value={w._id}>#{w.warehouseCode} - {w.warehouseName}</option>
            ))}
          </select>
          {errors.warehouse && <p className="error-text">{errors.warehouse}</p>}
        </div>
        <div>
          <label className="form-label">Warehouse Code (Auto-filled)</label>
          <input type="text" value={form.warehouseCode} className="input-field bg-gray-50" readOnly placeholder="Auto-filled" />
        </div>
        <div>
          <label className="form-label">Warehouse Name (Auto-filled)</label>
          <input type="text" value={form.warehouseName} className="input-field bg-gray-50" readOnly placeholder="Auto-filled" />
        </div>

        <div>
          <label className="form-label">Transaction Date *</label>
          <input type="date" name="transactionDate" value={form.transactionDate} onChange={handleChange} className="input-field" />
          {errors.transactionDate && <p className="error-text">{errors.transactionDate}</p>}
        </div>
        <div>
          <label className="form-label">Quantity Moved *</label>
          <input type="number" name="quantityMoved" value={form.quantityMoved} onChange={handleChange} className="input-field" placeholder="0" min="1" />
          {errors.quantityMoved && <p className="error-text">{errors.quantityMoved}</p>}
        </div>
        <div>
          <label className="form-label">Transaction Type *</label>
          <select name="transactionType" value={form.transactionType} onChange={handleChange} className="input-field">
            <option value="stockIn">Stock In</option>
            <option value="stockOut">Stock Out</option>
          </select>
        </div>

        <div className="md:col-span-2 lg:col-span-3 flex gap-2">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Saving...' : editTransaction ? 'Update Transaction' : 'Add Transaction'}
          </button>
          {editTransaction && (
            <button type="button" onClick={handleCancel} className="btn-secondary">Cancel</button>
          )}
        </div>
      </form>
    </div>
  );
}

function TransactionList({ refreshTrigger, onEdit }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTransactions = useCallback(async () => {
    try {
      const res = await transactionAPI.getAll();
      setTransactions(res.data.data);
    } catch (err) {
      alert('Error fetching transactions');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchTransactions(); }, [fetchTransactions, refreshTrigger]);

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this transaction? Stock will be adjusted.')) return;
    try {
      await transactionAPI.delete(id);
      alert('Transaction deleted successfully');
      fetchTransactions();
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting transaction');
    }
  };

  if (loading) return <p className="text-gray-500 text-center py-8">Loading transactions...</p>;

  if (transactions.length === 0) {
    return (
      <div className="text-center py-12">
        <span className="text-5xl block mb-4">🔄</span>
        <h3 className="text-lg font-medium text-gray-600">No Transactions Yet</h3>
        <p className="text-gray-400 text-sm">Record your first stock movement above.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            <th className="text-left p-3 font-medium text-gray-600">ID</th>
            <th className="text-left p-3 font-medium text-gray-600">Date</th>
            <th className="text-left p-3 font-medium text-gray-600">Product</th>
            <th className="text-left p-3 font-medium text-gray-600">Warehouse</th>
            <th className="text-center p-3 font-medium text-gray-600">Type</th>
            <th className="text-right p-3 font-medium text-gray-600">Qty</th>
            <th className="text-center p-3 font-medium text-gray-600">Actions</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map(tx => (
            <tr key={tx._id} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="p-3 font-medium text-gray-800">#{tx.transactionId}</td>
              <td className="p-3 text-gray-700">{new Date(tx.transactionDate).toLocaleDateString()}</td>
              <td className="p-3 text-gray-700">{tx.productName}</td>
              <td className="p-3 text-gray-700">{tx.warehouseName}</td>
              <td className="p-3 text-center">
                <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                  tx.transactionType === 'stockIn' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {tx.transactionType === 'stockIn' ? 'IN' : 'OUT'}
                </span>
              </td>
              <td className="p-3 text-right text-gray-700">{tx.quantityMoved}</td>
              <td className="p-3 text-center">
                <div className="flex justify-center gap-2">
                  <button onClick={() => onEdit(tx)} className="text-primary-600 hover:text-primary-800 text-xs font-medium">Edit</button>
                  <button onClick={() => handleDelete(tx._id)} className="text-red-500 hover:text-red-700 text-xs font-medium">Delete</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Transactions() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [editTransaction, setEditTransaction] = useState(null);

  const handleSuccess = () => setRefreshTrigger(prev => prev + 1);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Transaction Management</h1>
      <TransactionForm onSuccess={handleSuccess} editTransaction={editTransaction} setEditTransaction={setEditTransaction} />
      <div className="card p-0 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800">Transaction History</h2>
        </div>
        <TransactionList refreshTrigger={refreshTrigger} onEdit={setEditTransaction} />
      </div>
    </div>
  );
}
