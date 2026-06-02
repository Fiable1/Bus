const { validationResult } = require('express-validator');
const Warehouse = require('../models/Warehouse');

exports.createWarehouse = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg, data: null });
    }
    const warehouse = new Warehouse(req.body);
    await warehouse.save();
    res.status(201).json({ success: true, message: 'Warehouse created successfully', data: warehouse });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message, data: null });
  }
};

exports.getWarehouses = async (req, res) => {
  try {
    const warehouses = await Warehouse.find().sort({ warehouseCode: -1 });
    res.json({ success: true, message: 'Warehouses retrieved', data: warehouses });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message, data: null });
  }
};

exports.getWarehouseById = async (req, res) => {
  try {
    const warehouse = await Warehouse.findById(req.params.id);
    if (!warehouse) {
      return res.status(404).json({ success: false, message: 'Warehouse not found', data: null });
    }
    res.json({ success: true, message: 'Warehouse retrieved', data: warehouse });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message, data: null });
  }
};

exports.updateWarehouse = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg, data: null });
    }
    const warehouse = await Warehouse.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!warehouse) {
      return res.status(404).json({ success: false, message: 'Warehouse not found', data: null });
    }
    res.json({ success: true, message: 'Warehouse updated successfully', data: warehouse });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message, data: null });
  }
};

exports.deleteWarehouse = async (req, res) => {
  try {
    const warehouse = await Warehouse.findByIdAndDelete(req.params.id);
    if (!warehouse) {
      return res.status(404).json({ success: false, message: 'Warehouse not found', data: null });
    }
    res.json({ success: true, message: 'Warehouse deleted successfully', data: null });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message, data: null });
  }
};
