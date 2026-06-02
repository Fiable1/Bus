const mongoose = require('mongoose');
const { getNextSequence } = require('./Counter');

const warehouseSchema = new mongoose.Schema({
  warehouseCode: { type: Number, unique: true },
  warehouseName: { type: String, required: true, trim: true },
  warehouseLocation: { type: String, required: true, trim: true }
}, { timestamps: true });

warehouseSchema.pre('save', async function(next) {
  if (this.isNew) {
    this.warehouseCode = await getNextSequence('warehouseCode');
  }
  next();
});

module.exports = mongoose.model('Warehouse', warehouseSchema);
