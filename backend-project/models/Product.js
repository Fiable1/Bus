const mongoose = require('mongoose');
const { getNextSequence } = require('./Counter');

const productSchema = new mongoose.Schema({
  productCode: { type: Number, unique: true },
  productName: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  quantityInStock: { type: Number, required: true, min: 0 },
  unitPrice: { type: Number, required: true, min: 0 },
  supplierName: { type: String, required: true, trim: true },
  dateReceived: { type: Date, required: true }
}, { timestamps: true });

productSchema.index({ productName: 1 });
productSchema.index({ category: 1 });

productSchema.pre('save', async function(next) {
  if (this.isNew) {
    this.productCode = await getNextSequence('productCode');
  }
  next();
});

module.exports = mongoose.model('Product', productSchema);
