import { useState, useEffect, useCallback } from 'react';
import { productAPI } from '../services/api';
import confetti from 'canvas-confetti';

const adjectives = ['Premium', 'Eco-Friendly', 'Professional', 'Ultra', 'Smart', 'Advanced', 'Essential', 'Deluxe', 'Compact', 'Industrial'];

function ProductForm({ onSuccess, editProduct, setEditProduct }) {
  const [form, setForm] = useState({
    productName: '', category: '', quantityInStock: '', unitPrice: '', supplierName: '', dateReceived: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editProduct) {
      setForm({
        productName: editProduct.productName || '',
        category: editProduct.category || '',
        quantityInStock: editProduct.quantityInStock?.toString() || '',
        unitPrice: editProduct.unitPrice?.toString() || '',
        supplierName: editProduct.supplierName || '',
        dateReceived: editProduct.dateReceived ? editProduct.dateReceived.split('T')[0] : ''
      });
    }
  }, [editProduct]);

  const validate = () => {
    const errs = {};
    if (!form.productName.trim()) errs.productName = 'Product name is required';
    if (!form.category.trim()) errs.category = 'Category is required';
    if (!form.quantityInStock || parseInt(form.quantityInStock) < 0) errs.quantityInStock = 'Valid quantity required';
    if (!form.unitPrice || parseFloat(form.unitPrice) < 0) errs.unitPrice = 'Valid price required';
    if (!form.supplierName.trim()) errs.supplierName = 'Supplier name is required';
    if (!form.dateReceived) errs.dateReceived = 'Date is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const sweetenName = () => {
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
    setForm({ ...form, productName: `${adj} ${form.productName || 'Product'}` });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const data = {
        ...form,
        quantityInStock: parseInt(form.quantityInStock),
        unitPrice: parseFloat(form.unitPrice)
      };
      if (editProduct) {
        await productAPI.update(editProduct._id, data);
        alert('Product updated successfully!');
      } else {
        await productAPI.create(data);
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        alert('Product created successfully! 🎉');
      }
      setForm({ productName: '', category: '', quantityInStock: '', unitPrice: '', supplierName: '', dateReceived: '' });
      setEditProduct(null);
      onSuccess();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving product');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setForm({ productName: '', category: '', quantityInStock: '', unitPrice: '', supplierName: '', dateReceived: '' });
    setEditProduct(null);
    setErrors({});
  };

  return (
    <div className="card">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">
        {editProduct ? 'Edit Product' : 'Add New Product'}
      </h2>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label className="form-label">Product Name *</label>
          <div className="flex gap-1">
            <input type="text" name="productName" value={form.productName} onChange={handleChange} className="input-field flex-1" placeholder="Enter product name" />
            <button type="button" onClick={sweetenName} className="px-2 bg-accent-100 text-accent-700 rounded-lg hover:bg-accent-200 text-sm" title="Auto-suggest name">✨</button>
          </div>
          {errors.productName && <p className="error-text">{errors.productName}</p>}
        </div>
        <div>
          <label className="form-label">Category *</label>
          <input type="text" name="category" value={form.category} onChange={handleChange} className="input-field" placeholder="e.g. Electronics" />
          {errors.category && <p className="error-text">{errors.category}</p>}
        </div>
        <div>
          <label className="form-label">Quantity in Stock *</label>
          <input type="number" name="quantityInStock" value={form.quantityInStock} onChange={handleChange} className="input-field" placeholder="0" min="0" />
          {errors.quantityInStock && <p className="error-text">{errors.quantityInStock}</p>}
        </div>
        <div>
          <label className="form-label">Unit Price *</label>
          <input type="number" name="unitPrice" value={form.unitPrice} onChange={handleChange} className="input-field" placeholder="0.00" min="0" step="0.01" />
          {errors.unitPrice && <p className="error-text">{errors.unitPrice}</p>}
        </div>
        <div>
          <label className="form-label">Supplier Name *</label>
          <input type="text" name="supplierName" value={form.supplierName} onChange={handleChange} className="input-field" placeholder="Enter supplier name" />
          {errors.supplierName && <p className="error-text">{errors.supplierName}</p>}
        </div>
        <div>
          <label className="form-label">Date Received *</label>
          <input type="date" name="dateReceived" value={form.dateReceived} onChange={handleChange} className="input-field" />
          {errors.dateReceived && <p className="error-text">{errors.dateReceived}</p>}
        </div>
        <div className="md:col-span-2 lg:col-span-3 flex gap-2">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Saving...' : editProduct ? 'Update Product' : 'Add Product'}
          </button>
          {editProduct && (
            <button type="button" onClick={handleCancel} className="btn-secondary">Cancel</button>
          )}
        </div>
      </form>
    </div>
  );
}

function ProductList({ refreshTrigger, onEdit }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = useCallback(async () => {
    try {
      const res = await productAPI.getAll();
      setProducts(res.data.data);
    } catch (err) {
      alert('Error fetching products');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts, refreshTrigger]);

  if (loading) return <p className="text-gray-500 text-center py-8">Loading products...</p>;

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <span className="text-5xl block mb-4">📦</span>
        <h3 className="text-lg font-medium text-gray-600">No Products Yet</h3>
        <p className="text-gray-400 text-sm">Add your first product using the form above.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            <th className="text-left p-3 font-medium text-gray-600">Code</th>
            <th className="text-left p-3 font-medium text-gray-600">Name</th>
            <th className="text-left p-3 font-medium text-gray-600">Category</th>
            <th className="text-right p-3 font-medium text-gray-600">Qty</th>
            <th className="text-right p-3 font-medium text-gray-600">Price</th>
            <th className="text-left p-3 font-medium text-gray-600">Supplier</th>
            <th className="text-left p-3 font-medium text-gray-600">Date</th>
            <th className="text-center p-3 font-medium text-gray-600">Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map(product => (
            <tr key={product._id} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="p-3 font-medium text-gray-800">#{product.productCode}</td>
              <td className="p-3 text-gray-700">{product.productName}</td>
              <td className="p-3"><span className="bg-primary-100 text-primary-700 px-2 py-0.5 rounded text-xs">{product.category}</span></td>
              <td className="p-3 text-right text-gray-700">{product.quantityInStock}</td>
              <td className="p-3 text-right text-gray-700">${product.unitPrice?.toFixed(2)}</td>
              <td className="p-3 text-gray-700">{product.supplierName}</td>
              <td className="p-3 text-gray-500 text-xs">{new Date(product.dateReceived).toLocaleDateString()}</td>
              <td className="p-3 text-center">
                <button onClick={() => onEdit(product)} className="text-primary-600 hover:text-primary-800 text-xs font-medium">Edit</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Products() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [editProduct, setEditProduct] = useState(null);

  const handleSuccess = () => setRefreshTrigger(prev => prev + 1);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Product Management</h1>
      <ProductForm onSuccess={handleSuccess} editProduct={editProduct} setEditProduct={setEditProduct} />
      <div className="card p-0 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800">Product List</h2>
        </div>
        <ProductList refreshTrigger={refreshTrigger} onEdit={setEditProduct} />
      </div>
    </div>
  );
}
