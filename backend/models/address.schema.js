import { Schema } from "mongoose";
import mongoose from "mongoose";

const addressSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "Client",
    required: true
  },
  address: [
    {
      firstname: {
        type: String,
        required: true
      },
      lastname: {
        type: String,
        default: ""
      },
      email: {
        type: String,
        required: true
      },
      mobile_no: {
        type: String,
        required: true
      },
      address: {
        type: String,
        required: true
      },
      addressLine2: {
        type: String
      },
      landmark: {
        type: String
      },
      city: {
        type: String,
        required: true
      },
      state: {
        type: String,
        required: true
      },
      pincode: {
        type: String,
        required: true
      },
      country: {
        type: String,
        default: 'India'
      },
      isDefault: {
        type: Boolean,
        default: false
      }
    }
  ]
}, { timestamps: true });

export const Address = mongoose.model("Address", addressSchema);
