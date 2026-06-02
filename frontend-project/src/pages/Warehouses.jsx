import { useState, useEffect, useCallback } from 'react';
import { warehouseAPI } from '../services/api';
import confetti from 'canvas-confetti';

function WarehouseForm({ onSuccess, editWarehouse, setEditWarehouse }) {
  const [form, setForm] = useState({ warehouseName: '', warehouseLocation: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editWarehouse) {
      setForm({
        warehouseName: editWarehouse.warehouseName || '',
        warehouseLocation: editWarehouse.warehouseLocation || ''
      });
    }
  }, [editWarehouse]);

  const validate = () => {
    const errs = {};
    if (!form.warehouseName.trim()) errs.warehouseName = 'Warehouse name is required';
    if (!form.warehouseLocation.trim()) errs.warehouseLocation = 'Location is required';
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
      if (editWarehouse) {
        await warehouseAPI.update(editWarehouse._id, form);
        alert('Warehouse updated successfully!');
      } else {
        await warehouseAPI.create(form);
        confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
        alert('Warehouse created successfully! 🎉');
      }
      setForm({ warehouseName: '', warehouseLocation: '' });
      setEditWarehouse(null);
      onSuccess();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving warehouse');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setForm({ warehouseName: '', warehouseLocation: '' });
    setEditWarehouse(null);
    setErrors({});
  };

  return (
    <div className="card">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">
        {editWarehouse ? 'Edit Warehouse' : 'Add New Warehouse'}
      </h2>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="form-label">Warehouse Name *</label>
          <input type="text" name="warehouseName" value={form.warehouseName} onChange={handleChange} className="input-field" placeholder="e.g. Main Warehouse" />
          {errors.warehouseName && <p className="error-text">{errors.warehouseName}</p>}
        </div>
        <div>
          <label className="form-label">Location *</label>
          <input type="text" name="warehouseLocation" value={form.warehouseLocation} onChange={handleChange} className="input-field" placeholder="e.g. Kigali" />
          {errors.warehouseLocation && <p className="error-text">{errors.warehouseLocation}</p>}
        </div>
        <div className="md:col-span-2 flex gap-2">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Saving...' : editWarehouse ? 'Update Warehouse' : 'Add Warehouse'}
          </button>
          {editWarehouse && (
            <button type="button" onClick={handleCancel} className="btn-secondary">Cancel</button>
          )}
        </div>
      </form>
    </div>
  );
}

function WarehouseList({ refreshTrigger, onEdit }) {
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWarehouses = useCallback(async () => {
    try {
      const res = await warehouseAPI.getAll();
      setWarehouses(res.data.data);
    } catch (err) {
      alert('Error fetching warehouses');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchWarehouses(); }, [fetchWarehouses, refreshTrigger]);

  if (loading) return <p className="text-gray-500 text-center py-8">Loading warehouses...</p>;

  if (warehouses.length === 0) {
    return (
      <div className="text-center py-12">
        <span className="text-5xl block mb-4">🏭</span>
        <h3 className="text-lg font-medium text-gray-600">No Warehouses Yet</h3>
        <p className="text-gray-400 text-sm">Add your first warehouse using the form above.</p>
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
            <th className="text-left p-3 font-medium text-gray-600">Location</th>
            <th className="text-center p-3 font-medium text-gray-600">Actions</th>
          </tr>
        </thead>
        <tbody>
          {warehouses.map(wh => (
            <tr key={wh._id} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="p-3 font-medium text-gray-800">#{wh.warehouseCode}</td>
              <td className="p-3 text-gray-700">{wh.warehouseName}</td>
              <td className="p-3 text-gray-700">{wh.warehouseLocation}</td>
              <td className="p-3 text-center">
                <button onClick={() => onEdit(wh)} className="text-primary-600 hover:text-primary-800 text-xs font-medium">Edit</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Warehouses() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [editWarehouse, setEditWarehouse] = useState(null);

  const handleSuccess = () => setRefreshTrigger(prev => prev + 1);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Warehouse Management</h1>
      <WarehouseForm onSuccess={handleSuccess} editWarehouse={editWarehouse} setEditWarehouse={setEditWarehouse} />
      <div className="card p-0 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800">Warehouse List</h2>
        </div>
        <WarehouseList refreshTrigger={refreshTrigger} onEdit={setEditWarehouse} />
      </div>
    </div>
  );
}
