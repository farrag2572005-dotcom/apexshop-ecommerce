const Order = require('../models/Order');
const Item = require('../models/Item');
const Category = require('../models/Category');
const { sendOrderConfirmation } = require('../utils/mailer');
const stripeService = require('../src/services/stripeService');

const normalizeManagerNotes = (value, fallbackDate) => {
  const entries = Array.isArray(value) ? value : (value ? [value] : []);

  return entries.map((entry) => {
    const note = String(entry?.note ?? entry?.text ?? (typeof entry === 'string' ? entry : '')).trim();
    const parsedDate = new Date(entry?.createdAt || fallbackDate || Date.now());

    return {
      note,
      createdAt: Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate
    };
  }).filter((entry) => entry.note);
};

// @desc    Create new order (Placed by public user on "Buy" page)
// @route   POST /api/orders
// @access  Public
exports.createOrder = async (req, res) => {
  try {
    const { customer, items, paymentMethod, successUrl, cancelUrl } = req.body;

    if (!customer || !customer.fullName || !customer.phone || !customer.email || !customer.address) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all customer details: fullName, phone, email, and address'
      });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const normalizedEmail = customer.email.trim().toLowerCase();
    if (!emailPattern.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address'
      });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order must contain at least one item'
      });
    }

    let calculatedTotal = 0;
    const orderItems = [];

    // Verify items and calculate total securely from DB
    for (const cartItem of items) {
      const dbItem = await Item.findById(cartItem.itemId || cartItem._id || cartItem.item);
      if (!dbItem) {
        return res.status(404).json({
          success: false,
          message: `Item with id ${cartItem.itemId || cartItem._id} not found`
        });
      }

      const qty = Number(cartItem.quantity) || 1;
      const subtotal = dbItem.price * qty;
      calculatedTotal += subtotal;

      orderItems.push({
        item: dbItem._id,
        name: dbItem.name,
        price: dbItem.price,
        quantity: qty,
        subtotal
      });

      if (!dbItem.isAvailable || dbItem.quantity < qty) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${dbItem.name}`
        });
      }
    }

    const order = await Order.create({
      customer: {
        fullName: customer.fullName.trim(),
        phone: customer.phone.trim(),
        email: normalizedEmail,
        address: customer.address.trim(),
        customerNotes: customer.customerNotes ? customer.customerNotes.trim() : ''
      },
      items: orderItems,
      totalAmount: calculatedTotal,
      status: paymentMethod === 'stripe' ? 'pending' : 'opened',
      paymentMethod: paymentMethod === 'stripe' ? 'stripe' : 'cod',
      paymentStatus: paymentMethod === 'stripe' ? 'pending' : 'pending',
      deliveryMethod: paymentMethod === 'stripe'
        ? 'Stripe Hosted Checkout'
        : 'Phone Call Confirmation & Cash On Delivery'
    });

    if (paymentMethod === 'stripe') {
      const baseUrl = String(successUrl || 'http://127.0.0.1:4200/buy').replace(/\/buy.*$/, '/buy');
      const finalSuccessUrl = String(successUrl || `${baseUrl}?orderId=${order._id}&session_id={CHECKOUT_SESSION_ID}`)
        .replace('{ORDER_ID}', String(order._id));
      const finalCancelUrl = String(cancelUrl || `${baseUrl}?orderId=${order._id}&cancelled=true`)
        .replace('{ORDER_ID}', String(order._id));
      const session = await stripeService.createCheckoutSession({
        orderId: order._id,
        amount: calculatedTotal,
        items: orderItems,
        customer,
        successUrl: finalSuccessUrl,
        cancelUrl: finalCancelUrl
      });

      order.stripeDetails = {
        sessionId: session.id,
        paymentIntentId: '',
        customerEmail: normalizedEmail
      };
      await order.save();

      return res.status(201).json({
        success: true,
        message: 'Stripe Checkout session created',
        data: order,
        checkoutUrl: session.url
      });
    }

    for (const orderItem of orderItems) {
      await Item.findByIdAndUpdate(orderItem.item, { $inc: { quantity: -orderItem.quantity } });
    }

    try {
      await sendOrderConfirmation(order);
    } catch (emailError) {
      console.error(`Confirmation email failed for ${order.customer.email}: ${emailError.message}`);
    }

    res.status(201).json({
      success: true,
      message: 'Order placed successfully. Our team will contact you via phone to confirm delivery!',
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc Verify a Stripe Checkout session after customer return
// @route GET /api/orders/:id/status?session_id=...
// @access Public
exports.getOrderPaymentStatus = async (req, res) => {
  try {
    const { session_id: sessionId } = req.query;
    if (!sessionId) return res.status(400).json({ success: false, message: 'session_id is required' });

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.stripeDetails?.sessionId !== sessionId) {
      return res.status(400).json({ success: false, message: 'Stripe session does not belong to this order' });
    }

    const session = await stripeService.retrieveCheckoutSession(sessionId);
    if (session.metadata?.orderId !== String(order._id)) {
      return res.status(400).json({ success: false, message: 'Stripe session metadata is invalid' });
    }

    if (session.payment_status === 'paid' && order.paymentStatus !== 'paid') {
      await markStripeOrderPaid(order, session);
    } else if (
      session.payment_status !== 'paid' &&
      order.paymentStatus !== 'paid' &&
      session.status === 'expired'
    ) {
      order.paymentStatus = 'failed';
      await order.save();
    } else if (session.status === 'open' && order.paymentStatus !== 'pending') {
      order.paymentStatus = 'pending';
      await order.save();
    }

    res.status(200).json({
      success: true,
      data: {
        order,
        stripe: {
          sessionStatus: session.status,
          paymentStatus: session.payment_status
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

async function markStripeOrderPaid(order, session) {
  if (order.paymentStatus === 'paid') return;
  for (const orderItem of order.items) {
    await Item.findByIdAndUpdate(orderItem.item, { $inc: { quantity: -orderItem.quantity } });
  }
  order.paymentStatus = 'paid';
  order.status = 'opened';
  order.stripeDetails.paymentIntentId = session.payment_intent || '';
  order.stripeDetails.customerEmail = session.customer_details?.email || order.customer.email;
  await order.save();
  try {
    await sendOrderConfirmation(order);
  } catch (emailError) {
    console.error(`Confirmation email failed for ${order.customer.email}: ${emailError.message}`);
  }
}

exports.handleStripeWebhook = async (req, res) => {
  try {
    const signature = req.headers['stripe-signature'];
    stripeService.verifyWebhookSignature(req.body, signature);
    const event = JSON.parse(Buffer.isBuffer(req.body) ? req.body.toString('utf8') : req.body);

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const orderId = session.metadata?.orderId || session.client_reference_id;
      if (!orderId) return res.status(400).json({ success: false, message: 'Order ID missing from Stripe session' });
      const order = await Order.findById(orderId);
      if (order && session.payment_status === 'paid') await markStripeOrderPaid(order, session);
    }

    res.status(200).json({ received: true });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Protected (Manager)
exports.getOrders = async (req, res) => {
  try {
    const { status } = req.query;
    const query = {};

    if (status && ['opened', 'closed'].includes(status)) {
      query.status = status;
    }

    const orders = await Order.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single order by ID
// @route   GET /api/orders/:id
// @access  Protected (Manager)
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update order status (opened / closed) and manager notes
// @route   PATCH /api/orders/:id
// @access  Protected (Manager)
exports.updateOrder = async (req, res) => {
  try {
    const { status, managerNotes, deleteManagerNoteIndex } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (status) {
      if (!['opened', 'closed'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Status must be either "opened" or "closed"'
        });
      }
      order.status = status;
    }

    if (deleteManagerNoteIndex !== undefined) {
      const normalizedNotes = normalizeManagerNotes(order.managerNotes, order.updatedAt);
      const index = Number(deleteManagerNoteIndex);
      if (Number.isInteger(index) && index >= 0 && index < normalizedNotes.length) {
        normalizedNotes.splice(index, 1);
      }
      order.managerNotes = normalizedNotes;
    }

    if (managerNotes !== undefined) {
      let noteText = '';
      let createdAt = new Date();

      if (Array.isArray(managerNotes)) {
        noteText = String(managerNotes[managerNotes.length - 1]?.note || managerNotes[managerNotes.length - 1]?.text || '').trim();
        createdAt = managerNotes[managerNotes.length - 1]?.createdAt || new Date();
      } else if (typeof managerNotes === 'object' && managerNotes !== null) {
        noteText = String(managerNotes.note !== undefined ? managerNotes.note : (managerNotes.text || '')).trim();
        createdAt = managerNotes.createdAt || new Date();
      } else {
        noteText = String(managerNotes || '').trim();
      }

      if (noteText) {
        const normalizedNotes = normalizeManagerNotes(order.managerNotes, order.updatedAt);
        normalizedNotes.push({ note: noteText, createdAt });
        order.managerNotes = normalizedNotes;
      }
    }

    await order.save();

    res.status(200).json({
      success: true,
      message: 'Order updated successfully',
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get manager dashboard summary stats
// @route   GET /api/orders/stats/summary
// @access  Protected (Manager)
exports.getDashboardStats = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const openOrders = await Order.countDocuments({ status: 'opened' });
    const closedOrders = await Order.countDocuments({ status: 'closed' });
    const totalItems = await Item.countDocuments();
    const totalCategories = await Category.countDocuments();

    // Calculate total revenue from closed orders
    const revenueAgg = await Order.aggregate([
      { $match: { status: 'closed' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    const totalRevenue = revenueAgg.length > 0 ? revenueAgg[0].total : 0;

    res.status(200).json({
      success: true,
      data: {
        totalOrders,
        openOrders,
        closedOrders,
        totalItems,
        totalCategories,
        totalRevenue
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
