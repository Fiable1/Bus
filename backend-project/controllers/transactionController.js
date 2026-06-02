const { validationResult } = require('express-validator');
const StockTransaction = require('../models/StockTransaction');
const Product = require('../models/Product');
const Warehouse = require('../models/Warehouse');

exports.createTransaction = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg, data: null });
    }
    const { product, warehouse, transactionType, quantityMoved } = req.body;
    const productDoc = await Product.findById(product);
    if (!productDoc) {
      return res.status(404).json({ success: false, message: 'Product not found', data: null });
    }
    if (transactionType === 'stockOut' && productDoc.quantityInStock < quantityMoved) {
      return res.status(400).json({ success: false, message: 'Insufficient stock quantity', data: null });
    }
    if (transactionType === 'stockOut') {
      productDoc.quantityInStock -= quantityMoved;
    } else {
      productDoc.quantityInStock += quantityMoved;
    }
    await productDoc.save();
    const transaction = new StockTransaction(req.body);
    await transaction.save();
    res.status(201).json({ success: true, message: 'Transaction created successfully', data: transaction });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message, data: null });
  }
};

exports.getTransactions = async (req, res) => {
  try {
    const transactions = await StockTransaction.find()
      .populate('product', 'productName productCode category')
      .populate('warehouse', 'warehouseName warehouseCode location')
      .sort({ transactionId: -1 });
    res.json({ success: true, message: 'Transactions retrieved', data: transactions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message, data: null });
  }
};

exports.getTransactionById = async (req, res) => {
  try {
    const transaction = await StockTransaction.findById(req.params.id)
      .populate('product')
      .populate('warehouse');
    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found', data: null });
    }
    res.json({ success: true, message: 'Transaction retrieved', data: transaction });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message, data: null });
  }
};

exports.updateTransaction = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg, data: null });
    }
    const oldTransaction = await StockTransaction.findById(req.params.id);
    if (!oldTransaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found', data: null });
    }
    const productDoc = await Product.findById(oldTransaction.product);
    if (productDoc) {
      if (oldTransaction.transactionType === 'stockIn') {
        productDoc.quantityInStock -= oldTransaction.quantityMoved;
      } else {
        productDoc.quantityInStock += oldTransaction.quantityMoved;
      }
      const { quantityMoved, transactionType } = req.body;
      if (transactionType === 'stockOut' && productDoc.quantityInStock < quantityMoved) {
        return res.status(400).json({ success: false, message: 'Insufficient stock quantity', data: null });
      }
      if (transactionType === 'stockIn') {
        productDoc.quantityInStock += quantityMoved;
      } else {
        productDoc.quantityInStock -= quantityMoved;
      }
      await productDoc.save();
    }
    const transaction = await StockTransaction.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    res.json({ success: true, message: 'Transaction updated successfully', data: transaction });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message, data: null });
  }
};

exports.deleteTransaction = async (req, res) => {
  try {
    const transaction = await StockTransaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found', data: null });
    }
    const productDoc = await Product.findById(transaction.product);
    if (productDoc) {
      if (transaction.transactionType === 'stockIn') {
        productDoc.quantityInStock -= transaction.quantityMoved;
      } else {
        productDoc.quantityInStock += transaction.quantityMoved;
      }
      await productDoc.save();
    }
    await StockTransaction.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Transaction deleted successfully', data: null });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message, data: null });
  }
};

exports.getReportStats = async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    const totalWarehouses = await Warehouse.countDocuments();
    const totalTransactions = await StockTransaction.countDocuments();
    const stockInCount = await StockTransaction.countDocuments({ transactionType: 'stockIn' });
    const stockOutCount = await StockTransaction.countDocuments({ transactionType: 'stockOut' });
    const totalStockIn = await StockTransaction.aggregate([
      { $match: { transactionType: 'stockIn' } },
      { $group: { _id: null, total: { $sum: '$quantityMoved' } } }
    ]);
    const totalStockOut = await StockTransaction.aggregate([
      { $match: { transactionType: 'stockOut' } },
      { $group: { _id: null, total: { $sum: '$quantityMoved' } } }
    ]);
    const totalStockValue = await Product.aggregate([
      { $project: { value: { $multiply: ['$quantityInStock', '$unitPrice'] } } },
      { $group: { _id: null, total: { $sum: '$value' } } }
    ]);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const dailyActivity = await StockTransaction.aggregate([
      { $match: { transactionDate: { $gte: sevenDaysAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$transactionDate' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    const topProducts = await StockTransaction.aggregate([
      { $group: { _id: '$productName', totalMoved: { $sum: '$quantityMoved' } } },
      { $sort: { totalMoved: -1 } },
      { $limit: 3 }
    ]);
    res.json({
      success: true,
      message: 'Report stats retrieved',
      data: {
        totalProducts,
        totalWarehouses,
        totalTransactions,
        stockInCount,
        stockOutCount,
        totalStockIn: totalStockIn[0]?.total || 0,
        totalStockOut: totalStockOut[0]?.total || 0,
        totalStockValue: totalStockValue[0]?.total || 0,
        dailyActivity,
        topProducts
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message, data: null });
  }
};
