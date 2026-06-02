const mongoose = require('mongoose');
const { getNextSequence } = require('./Counter');

const stockTransactionSchema = new mongoose.Schema({
  transactionId: { type: Number, unique: true },
  transactionDate: { type: Date, required: true },
  quantityMoved: { type: Number, required: true, min: 1 },
  transactionType: { type: String, required: true, enum: ['stockIn', 'stockOut'] },
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  productCode: { type: Number, required: true },
  productName: { type: String, required: true },
  warehouse: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true },
  warehouseCode: { type: Number, required: true },
  warehouseName: { type: String, required: true }
}, { timestamps: true });

stockTransactionSchema.pre('save', async function(next) {
  if (this.isNew) {
    this.transactionId = await getNextSequence('transactionId');
  }
  next();
});

module.exports = mongoose.model('StockTransaction', stockTransactionSchema);
