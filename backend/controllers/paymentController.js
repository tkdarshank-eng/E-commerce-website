const Razorpay = require("razorpay");
const crypto = require("crypto");
const Order = require("../models/order");

// @desc    Create Razorpay Order
// @route   POST /api/payments/order
// @access  Private
const createRazorpayOrder = async (req, res) => {
  try {
    const { amount } = req.body;

    const instance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_V0Pq90VnFhZ5tq", // standard Razorpay test keys fallback
      key_secret: process.env.RAZORPAY_KEY_SECRET || "g9bWdDqYkG3Y56kE2l8lR0p5",
    });

    const options = {
      amount: Math.round(amount * 100), // Razorpay accepts amount in paisa
      currency: "INR",
      receipt: `receipt_order_${Date.now()}`,
    };

    const order = await instance.orders.create(options);

    res.status(201).json({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      key: process.env.RAZORPAY_KEY_ID || "rzp_test_V0Pq90VnFhZ5tq",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify Razorpay Signature and mark Order as Paid
// @route   POST /api/payments/verify
// @access  Private
const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;

    const key_secret = process.env.RAZORPAY_KEY_SECRET || "g9bWdDqYkG3Y56kE2l8lR0p5";

    // Create signature hash check
    const hmac = crypto.createHmac("sha256", key_secret);
    hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
    const generated_signature = hmac.digest("hex");

    if (generated_signature === razorpay_signature) {
      // Find our order in database and update it
      const order = await Order.findById(orderId);

      if (order) {
        order.isPaid = true;
        order.paidAt = Date.now();
        order.status = "Paid";
        order.paymentResult = {
          id: razorpay_payment_id,
          status: "COMPLETED",
          update_time: new Date().toISOString(),
          email_address: req.user.email,
        };

        const updatedOrder = await order.save();
        res.json({ success: true, order: updatedOrder });
      } else {
        res.status(404).json({ message: "Order not found" });
      }
    } else {
      res.status(400).json({ message: "Payment verification failed. Invalid signature." });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createRazorpayOrder,
  verifyPayment,
};
