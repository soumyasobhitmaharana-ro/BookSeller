import Order from "../models/orderModel.js";
import Book from "../models/bookModel.js";
import Razorpay from "razorpay";          
import { v4 as uuidv4 } from "uuid";

// ✅ Correct Razorpay initialization
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,        
  key_secret: process.env.RAZORPAY_SECRET_KEY
});

// CREATE ORDER
export const createOrder = async (req, res, next) => {
  try {
    const { customer, items, paymentMethod, notes, deliveryDate } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Invalid or empty items array." });
    }

    const normalizedPM = ["Cash on Delivery", "Online Payment"].includes(paymentMethod)
      ? paymentMethod
      : "Online Payment";

    const orderId = `ORD-${uuidv4()}`;

    // Calculate amounts
    const totalAmount = items.reduce((sum, i) => sum + Number(i.price) * Number(i.quantity), 0);
    const taxAmount = +((totalAmount * 0.05).toFixed(2));
    const shippingCharge = 0;

    // Customer shipping address
    const shippingAddress = {
      fullName: customer.name,
      email: customer.email,
      phoneNumber: customer.phone,
      street: customer.address.street,
      city: customer.address.city,
      state: customer.address.state,
      zipCode: customer.address.zip,
    };

    // Map book data
    const orderItems = await Promise.all(
      items.map(async (i) => {
        // Handle book identifiers: 'book', 'id', or '_id'
        const bookIdentifier = i.book || i.id || i._id;
        
        if (!bookIdentifier) {
          throw new Error(`Book identifier missing. Expected 'book', 'id', or '_id' field in item: ${JSON.stringify(i)}`);
        }
        
        const bookDoc = await Book.findById(bookIdentifier).lean();
        if (!bookDoc) {
          throw new Error(`Book not found with identifier: ${bookIdentifier}`);
        }
        return {
          book: bookDoc._id,
          title: bookDoc.title,
          author: bookDoc.author,
          image: bookDoc.image,
          price: Number(i.price),
          quantity: Number(i.quantity),
        };
      })
    );

    const baseOrderData = {
      orderId,
      user: req.user._id,
      shippingAddress,
      books: orderItems,
      shippingCharge,
      totalAmount,
      taxAmount,
      paymentMethod: normalizedPM,
      notes,
      deliveryDate,
    };

    // ONLINE PAYMENT via Razorpay
    if (normalizedPM === "Online Payment") {
      const options = {
        amount: Math.round(totalAmount * 100), 
        currency: "INR",
        receipt: orderId,
        notes: { customerEmail: customer.email },
      };

      // ✅ Razorpay order creation
      const razorOrder = await razorpay.orders.create(options);

      const newOrder = new Order({
        ...baseOrderData,
        paymentStatus: "Unpaid",
        razorpayOrderId: razorOrder.id,
      });

      await newOrder.save();

      return res.status(201).json({
        order: newOrder,
        razorpayOrderId: razorOrder.id,
        amount: razorOrder.amount,
        currency: razorOrder.currency,
      });
    }

    // CASH ON DELIVERY
    const newOrder = new Order({ ...baseOrderData, paymentStatus: "Pending" });
    await newOrder.save();

    return res.status(201).json({ order: newOrder });
  } catch (err) {
    console.error("Create Order Error:", err);
    next(err);
  }
};

// CONFIRM PAYMENT (verify Razorpay signature)
export const confirmPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: "Missing payment verification fields" });
    }

    const crypto = await import("crypto");
    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_SECRET_KEY)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (generatedSignature !== razorpay_signature) {
      return res.status(400).json({ message: "Invalid payment signature" });
    }

    const order = await Order.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id },
      { paymentStatus: "Paid" },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

// ==========================================
// GET ALL ORDERS
// ==========================================
export const getOrders = async (req, res, next) => {
  try {
    const { search = "", status } = req.query; // ✅ corrected 'query'
    const filter = {};

    if (status) filter.orderStatus = status;

    if (search) {
      const regex = new RegExp(search, "i");
      filter.$or = [
        { orderId: regex },
        { "shippingAddress.fullName": regex },
        { "shippingAddress.email": regex },
        { "books.title": regex },
      ];
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 }).lean();

    const counts = orders.reduce(
      (acc, o) => {
        acc.totalOrders++;
        acc[o.orderStatus] = (acc[o.orderStatus] || 0) + 1;
        if (o.paymentStatus === "Unpaid") acc.pendingPayment++;
        return acc;
      },
      { totalOrders: 0, pendingPayment: 0 }
    );

    res.json({
      counts: {
        totalOrders: counts.totalOrders,
        pending: counts.Pending || 0,
        processing: counts.Processing || 0,
        shipped: counts.Shipped || 0,
        delivered: counts.Delivered || 0,
        cancelled: counts.Cancelled || 0,
        pendingPayment: counts.pendingPayment,
      },
      orders,
    });
  } catch (err) {
    next(err);
  }
};

// ==========================================
// GET ORDER BY ID
// ==========================================
export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).lean();
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    res.json(order);
  } catch (err) {
    next(err);
  }
};

// ==========================================
// GET USER ORDERS
// ==========================================
export const getUserOrder = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate("books.book")
      .sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (err) {
    console.error("Get user order error:", err);
    res.status(500).json({ error: "Failed to fetch user orders" });
  }
};

// ==========================================
// UPDATE ORDER
// ==========================================
export const updateOrder = async (req, res, next) => {
  try {
    const allowed = ["orderStatus", "paymentStatus", "deliveryDate", "notes"];
    const updateData = {};

    allowed.forEach((field) => {
      if (req.body[field] !== undefined) updateData[field] = req.body[field];
    });

    const updated = await Order.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    }).lean();

    if (!updated) {
      return res.status(404).json({ message: "Order not found." });
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

// ==========================================
// DELETE ORDER
// ==========================================
export const deleteOrder = async (req, res, next) => {
  try {
    const deleted = await Order.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      return res.status(404).json({ message: "Order not found." });
    }
    res.json({ message: "Order deleted successfully." });
  } catch (err) {
    next(err);
  }
};
