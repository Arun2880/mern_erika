import mongoose from 'mongoose';

const shiprocketOrderSchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true
  },
  shiprocket_order_id: {
    type: Number,
    required: true
  },
  shipment_id: {
    type: Number,
    required: true
  },
  awb_code: String,
  courier_company_id: Number,
  courier_name: String,
  status: {
    type: String,
    default: 'processing',
    enum: ['processing', 'shipped', 'delivered', 'cancelled', 'returned']
  },
  manifest_url: String,
  label_url: String,
  invoice_url: String,
  tracking_data: mongoose.Schema.Types.Mixed, // for storing full tracking API response (optional)
}, {
  timestamps: true
});

export const ShiprocketOrder = mongoose.model('ShiprocketOrder', shiprocketOrderSchema);
