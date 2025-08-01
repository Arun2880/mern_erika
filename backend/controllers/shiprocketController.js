// controllers/shiprocketController.js

import axios from "axios";
import { Order } from "../models/order.schema.js";
import { ShiprocketOrder } from "../models/ShiprocketOrder.schema.js";
import { getShiprocketToken } from "../utils/getShiprocketToken.js";

export const createShiprocketOrder = async (req, res) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findById(orderId).populate("user");
    if (!order) return res.status(404).json({ message: "Order not found" });

    const addr = order.shippingAddress;
    if (
      !addr ||
      !addr.firstname ||
      !addr.address ||
      !addr.city ||
      !addr.pincode ||
      !addr.state ||
      !addr.mobile_no
    ) {
      return res.status(400).json({
        message:
          "Incomplete shipping/billing address. Please check the order address.",
      });
    }

    const token = await getShiprocketToken();

    const totalWeightInKg = order.items.reduce((acc, item) => {
      return acc + ((item.weight || 0) * item.quantity) / 1000;
    }, 0);

    const payload = {
      order_id: order._id.toString(),
      order_date: new Date().toISOString().slice(0, 10),
      pickup_location: "Home",
      channel_id: "",
      billing_customer_name: addr.firstname,
      billing_last_name: addr.lastname || "",
      billing_address: addr.address,
      billing_city: addr.city,
      billing_pincode: addr.pincode,
      billing_state: addr.state,
      billing_country: "India",
      billing_email: order.user?.email,
      billing_phone: addr.mobile_no,
      shipping_is_billing: false,
      shipping_customer_name: addr.firstname,
      shipping_last_name: addr.lastname || "",
      shipping_address: addr.address,
      shipping_city: addr.city,
      shipping_pincode: addr.pincode,
      shipping_state: addr.state,
      shipping_country: "India",
      shipping_email: order.user?.email,
      shipping_phone: addr.mobile_no,
      order_items: order.items.map((item) => ({
        name: item.title,
        sku: item.sku_id,
        units: item.quantity,
        selling_price: item.selling_price,
        discount: 0,
        tax: 0,
      })),
      payment_method: order.paymentStatus === "paid" ? "Prepaid" : "COD",
      sub_total: order.amount,
      length: 10,
      breadth: 10,
      height: 10,
      weight: totalWeightInKg,
    };

    const response = await axios.post(
      "https://apiv2.shiprocket.in/v1/external/orders/create/adhoc",
      payload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const shiprocketOrder = await ShiprocketOrder.create({
      order: order._id,
      shiprocket_order_id: response.data.order_id,
      shipment_id: response.data.shipment_id,
      awb_code: response.data.awb_code,
      courier_company_id: response.data.courier_company_id,
      courier_name: response.data.courier_name,
      manifest_url: response.data.manifest_url,
      label_url: response.data.label_url,
      invoice_url: response.data.invoice_url,
      tracking_data: response.data,
    });

    return res.status(200).json({
      message: "Shiprocket order created",
      shiprocketOrder,
    });
  } catch (err) {
    console.error("Shiprocket Order Creation Error:", err.response?.data || err.message);
    return res.status(500).json({ message: "Failed to create Shiprocket order" });
  }
};

export const assignCourierToOrder = async (req, res) => {
  try {
    const { orderId } = req.body;
    const shiprocketOrder = await ShiprocketOrder.findOne({ order: orderId });
    if (!shiprocketOrder)
      return res.status(404).json({ message: "Shiprocket order not found" });

    const token = await getShiprocketToken();

    const response = await axios.post(
      `https://apiv2.shiprocket.in/v1/external/courier/assign/awb`,
      {
        shipment_id: shiprocketOrder.shipment_id,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return res.status(200).json({ message: "Courier assigned", data: response.data });
  } catch (err) {
    console.error("Courier Assignment Error:", err.response?.data || err.message);
    return res.status(500).json({ message: "Failed to assign courier" });
  }
};

export const generateAwb = async (req, res) => {
  try {
    const { orderId } = req.body;
    const shiprocketOrder = await ShiprocketOrder.findOne({ order: orderId });

    if (!shiprocketOrder)
      return res.status(404).json({ message: "Shiprocket order not found" });

    const token = await getShiprocketToken();

    const response = await axios.post(
      `https://apiv2.shiprocket.in/v1/external/courier/assign/awb`,
      {
        shipment_id: shiprocketOrder.shipment_id,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    // ✅ Update the existing ShiprocketOrder with AWB and tracking data
    shiprocketOrder.awb_code = response.data.awb_code;
    shiprocketOrder.tracking_data = response.data;
    await shiprocketOrder.save();

    return res.status(200).json({
      message: "AWB generated and saved",
      awb_code: response.data.awb_code,
      data: response.data,
    });
  } catch (err) {
    console.error("AWB Generation Error:", err.response?.data || err.message);
    return res.status(500).json({ message: "Failed to generate AWB" });
  }
};

export const trackShiprocketOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const shiprocketOrder = await ShiprocketOrder.findOne({ order: orderId });
    if (!shiprocketOrder)
      return res.status(404).json({ message: "Shiprocket order not found" });

    const token = await getShiprocketToken();

    const response = await axios.get(
      `https://apiv2.shiprocket.in/v1/external/courier/track/shipment/${shiprocketOrder.shipment_id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return res.status(200).json({ message: "Tracking info fetched", tracking: response.data });
  } catch (err) {
    console.error("Tracking Error:", err.response?.data || err.message);
    return res.status(500).json({ message: "Failed to track shipment" });
  }
};


export const getShiprocketOrderByOrderId = async (req, res) => {
  try {
    const { orderId } = req.params;

    const shiprocketOrder = await ShiprocketOrder.findOne({ order: orderId });

    if (!shiprocketOrder) {
      return res.status(404).json({ message: "Shiprocket order not found" });
    }

    return res.status(200).json({ success: true, shiprocketOrder });
  } catch (err) {
    console.error("Error fetching Shiprocket order:", err.message);
    return res.status(500).json({ message: "Internal server error" });
  }
};

