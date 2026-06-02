const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { getNextSequence } = require('./Counter');

const userSchema = new mongoose.Schema({
  userId: { type: Number, unique: true },
  username: { type: String, required: true, unique: true, trim: true },
  password: { type: String, required: true },
  phone: {
    type: String,
    required: true,
    validate: {
      validator: function(v) {
        return /^(\+2507|07)\d{8}$/.test(v);
      },
      message: props => `${props.value} is not a valid Rwandan phone number! Use +2507xxxxxxxx or 07xxxxxxxx`
    }
  }
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (this.isNew) {
    this.userId = await getNextSequence('userId');
  }
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 10);
  }
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
