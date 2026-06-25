const Razorpay = require("razorpay");

const Order = require("../models/Order");
const Course = require("../models/Course");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});


const createOrder = async (req, res) => {
  try {
    const { courseId } = req.body;

    // Validate Course ID
    if (!courseId) {
      return res.status(400).json({
        message: "Course ID is required",
      });
    }

    // Find Course
    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        message: "Course not found",
      });
    }

    // Create Razorpay Order
    const razorpayOrder = await razorpay.orders.create({
      amount: course.price * 100, // paise
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    });

    // Save Order in MongoDB
    const order = await Order.create({
      student: req.user._id,
      course: course._id,
      amount: course.price,
      razorpayOrderId: razorpayOrder.id,
      status: "Pending",
    });

    res.status(200).json({
      success: true,
      key: process.env.RAZORPAY_KEY_ID,
      order,
    });
  } catch (error) {
    console.error("Create Order Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create order",
    });
  }
};

// =======================
// Verify Payment
// =======================
const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_payment_id,
      razorpay_order_id,
    } = req.body;

    // Validate Data
    if (!razorpay_payment_id || !razorpay_order_id) {
      return res.status(400).json({
        message: "Payment details missing",
      });
    }

    // Find Order
    const order = await Order.findOne({
      razorpayOrderId: razorpay_order_id,
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    // Update Order
    order.paymentId = razorpay_payment_id;
    order.status = "Success";

    await order.save();

    res.status(200).json({
      success: true,
      message: "Payment Successful",
    });
  } catch (error) {
    console.error("Verify Payment Error:", error);

    res.status(500).json({
      success: false,
      message: "Payment verification failed",
    });
  }
};

module.exports = {
  createOrder,
  verifyPayment,
};