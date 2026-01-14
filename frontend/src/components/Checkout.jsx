import { ArrowLeft, CheckCircle, CreditCard, MapPin, ShoppingCart, DollarSign } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Navbar from './Navbar';
import { useCart } from '../CartContext/CartContext';

const API_BASE = 'http://localhost:4000';
const IMG_BASE = API_BASE.replace('/api', '');

const Checkout = () => {
  const { cart, clearCart } = useCart();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    paymentMethod: 'cod',
  });
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [orderTotal, setOrderTotal] = useState(0);
  const [images, setImages] = useState({});

  // 🖼️ Load book images
  useEffect(() => {
    axios
      .get(`${API_BASE}/api/book`)
      .then(({ data }) => {
        const books = Array.isArray(data) ? data : data.books || [];
        const map = {};
        books.forEach((b) => {
          if (b._id && b.image) map[b._id] = b.image;
        });
        setImages(map);
      })
      .catch((err) => console.error('Could not load book images:', err));
  }, []);

  // 🧮 Calculate totals
  const subtotal = cart.items.reduce((t, i) => t + i.price * i.quantity, 0);
  const tax = subtotal * 0.05;
  const total = subtotal + tax;

  // 🖊️ Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // 🚀 Handle order submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('authToken');
      if (!token) throw new Error('Not authenticated.');

      console.log('🟢 Placing order...');
      const items = cart.items.map((item) => ({
        id: item.id || item._id,
        name: item.title,
        price: item.price,
        quantity: item.quantity || 1,
      }));

      // Common payload for both payment methods
      const payload = {
        customer: {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: {
            street: formData.address,
            city: formData.city,
            state: formData.state,
            zip: formData.zip,
          },
        },
        items,
        totalAmount: total,
        paymentMethod:
          formData.paymentMethod === 'cod'
            ? 'Cash on Delivery'
            : 'Online Payment',
        paymentStatus:
          formData.paymentMethod === 'online' ? 'Initiated' : 'Pending',
      };

      // COD — direct confirmation
      if (formData.paymentMethod === 'cod') {
        const { data } = await axios.post(`${API_BASE}/api/order`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log('✅ COD Order created:', data);
        setOrderTotal(total);
        clearCart();
        setOrderId(data?.order?.orderId || 'ORD-' + Date.now());
        setOrderPlaced(true);
        return;
      }

      // 💳 ONLINE PAYMENT — create Razorpay order
      const { data } = await axios.post(`${API_BASE}/api/order`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const { order } = data;
      if (!order) throw new Error('Razorpay order not created.');

      // 🔑 Razorpay integration
      const options = {
        key: 'rzp_test_RcNQ6vKz4gXJts', 
        amount: order.amount,
        currency: order.currency,
        name: 'BOOKSHELL',
        description: 'Book Purchase',
        order_id: order.id,
        handler: async function (response) {
          try {
            const { data } = await axios.post(`${API_BASE}/api/order`, payload, {
                headers: { Authorization: `Bearer ${token}` },
            });

            // ✅ Create confirmed order after payment success
            const confirmPayload = {
              ...payload,
              paymentStatus: 'Paid',
            };
            const { data: orderData } = await axios.post(`${API_BASE}/api/order`, confirmPayload, {
              headers: { Authorization: `Bearer ${token}` },
            });

            clearCart();
            setOrderTotal(total);
            setOrderId(orderData?.order?.orderId || 'ORD-' + Date.now());
            setOrderPlaced(true);
          } catch (verifyErr) {
            console.error('Payment verification failed:', verifyErr);
            alert('Payment verification failed. Please contact support.');
          }
        },
        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone,
        },
        theme: { color: '#43C6AC' },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error('❌ Order submitting error:', err);
    }
  };

  // ✅ Order confirmation page
  if (orderPlaced) {
    const paymentLabel =
      formData.paymentMethod === 'online'
        ? 'Online Payment'
        : 'Cash on Delivery';

    return (
      <div className="min-h-screen bg-gradient-to-br from-[#43C6AC] to-[#F8FFAE] py-16 px-4">
        <Navbar />
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 rounded-full mb-6 mx-auto">
              <CheckCircle className="w-12 h-12 text-green-500" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-[#1A237E] to-[#43C6AC] bg-clip-text text-transparent mb-3">
              Order Confirmed!
            </h1>
            <p className="text-gray-600 mb-8">
              Thank you for your purchase. Your order has been placed successfully.
            </p>
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 md:p-6 text-left mb-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">Order ID</p>
                  <p className="font-semibold text-gray-900 break-all">{orderId}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">Payment Method</p>
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                      paymentLabel === 'Online Payment'
                        ? 'bg-purple-100 text-purple-800'
                        : 'bg-orange-100 text-orange-800'
                    }`}
                  >
                    {paymentLabel}
                  </span>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">Total Amount</p>
                  <p className="text-[#1A237E] font-bold text-lg">
                    ₹{Number(orderTotal || 0).toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
            <p className="text-gray-600 mb-6">
              We&apos;ve sent a confirmation email to{' '}
              <span className="font-medium">{formData.email || 'your email'}</span>. Your order will
              be shipped to:
            </p>
            <div className="bg-white border border-gray-200 rounded-xl p-4 mb-8 max-w-xl mx-auto text-left">
              <p className="text-gray-800">{formData.name}</p>
              <p className="text-gray-600">{formData.address}</p>
              <p className="text-gray-600">
                {[formData.city, formData.state, formData.zip].filter(Boolean).join(', ')}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/books"
                className="px-6 py-3 rounded-lg text-white font-medium bg-[#1A237E] hover:opacity-90 transition-opacity"
              >
                Continue Shopping
              </Link>
              <Link
                to="/orders"
                className="px-6 py-3 rounded-lg font-medium bg-white border border-[#43C6AC] text-[#1A237E] hover:bg-[#43C6AC]/10 transition-colors"
              >
                View Order Details
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 🛒 Checkout form page
  const paymentMethods = [
    {
      id: 'cod',
      label: 'Cash on Delivery',
      description: 'Pay when you receive the order',
      icon: DollarSign,
      iconColor: 'text-orange-500',
    },
    {
      id: 'online',
      label: 'Online Payment',
      description: 'Pay with credit/debit card',
      icon: CreditCard,
      iconColor: 'text-purple-500',
    },
  ];

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-br pt-28 from-[#43C6AC] to-[#F8FFAE] py-12">
        <div className="container mx-auto px-4">
          <Link
            to="/cart"
            className="inline-flex items-center text-[#1A237E] font-medium hover:underline"
          >
            <ArrowLeft className="w-5 h-5 mr-2" /> Back to Cart
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {/* LEFT SIDE */}
            <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Checkout Details</h2>
              <p className="text-gray-600 mb-6">
                Please enter your information to complete the order
              </p>

              <form onSubmit={handleSubmit}>
                {/* Shipping Info */}
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex item-center">
                  <MapPin className="w-5 h-5 mr-2 text-[#43C6AC]" /> Shipping Address
                </h3>

                {[
                  ['name', 'Full Name', 'text'],
                  ['email', 'Email', 'email'],
                  ['phone', 'Phone Number', 'tel'],
                  ['city', 'City', 'text'],
                  ['address', 'Street Address', 'text'],
                  ['state', 'State', 'text'],
                  ['zip', 'ZIP Code', 'text'],
                ].map(([name, label, type]) => (
                  <div key={name} className="mb-4">
                    <label className="block text-gray-700 mb-2">{label}</label>
                    <input
                      type={type}
                      name={name}
                      value={formData[name]}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#43C6AC] focus:border-transparent"
                    />
                  </div>
                ))}

                {/* Payment Method */}
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <CreditCard className="w-5 h-5 mr-2 text-[#43C6AC]" /> Payment Method
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                  {paymentMethods.map((method) => (
                    <label
                      key={method.id}
                      htmlFor={method.id}
                      className={`block p-4 border-2 rounded-lg cursor-pointer ${
                        formData.paymentMethod === method.id
                          ? 'border-[#43C6AC] bg-[#43C6AC]/10'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <input
                        type="radio"
                        id={method.id}
                        name="paymentMethod"
                        value={method.id}
                        checked={formData.paymentMethod === method.id}
                        onChange={handleChange}
                        className="hidden"
                      />
                      <div className="flex items-center">
                        <method.icon className={`w-6 h-6 mr-3 ${method.iconColor}`} />
                        <div>
                          <span className="block font-medium text-gray-900">{method.label}</span>
                          <span className="block text-sm text-gray-600">{method.description}</span>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>

                <button
                  type="submit"
                  className="w-full py-4 bg-gradient-to-r from-[#1A237E] to-[#43C6AC] text-white font-bold rounded-lg hover:opacity-90 transition-opacity"
                >
                  Place Order
                </button>
              </form>
            </div>

            {/* RIGHT SIDE */}
            <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 h-fit">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                <ShoppingCart className="w-6 h-6 mr-2 text-[#43C6AC]" /> Order Summary
              </h2>
              <div className="border-b border-gray-200 pb-4 mb-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Your Items</h3>
                <div className="space-y-4">
                  {cart.items.length > 0 ? (
                    cart.items.map((item) => (
                      <div key={item.id} className="flex items-center">
                        <img
                          src={
                            images[item.id]
                              ? `${IMG_BASE}${images[item.id]}`
                              : '/placeholder.png'
                          }
                          alt={item.title}
                          className="w-16 h-16 object-cover rounded-xl mr-4"
                        />
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{item.title}</h4>
                          <p className="text-gray-600 text-sm">by {item.author}</p>
                        </div>
                        <div className="ml-4 text-right">
                          <p className="font-medium text-gray-900">
                            ₹{item.price.toFixed(2)}
                          </p>
                          <p className="text-gray-600 text-sm">Qty: {item.quantity}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-600">Your cart is empty</p>
                  )}
                </div>
              </div>
              <div className="border-b border-gray-200 pb-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Order Details</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="text-gray-900">₹{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Shipping</span>
                    <span className="text-gray-900">FREE</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tax</span>
                    <span className="text-gray-900">₹{tax.toFixed(2)}</span>
                  </div>
                </div>
              </div>
              <div className="flex justify-between items-center mb-8">
                <span className="text-lg font-bold text-gray-800">Total</span>
                <span className="text-xl font-bold text-[#1A237E]">₹{total.toFixed(2)}</span>
              </div>
              <div className="bg-gradient-to-r from-[#43C6AC]/10 to-[#F8FFAE]/10 rounded-xl p-4">
                <h3 className="font-medium text-gray-800 mb-2">Delivery Estimate</h3>
                <p className="text-gray-600">
                  Your order will be delivered within 3–5 business days after processing.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Checkout;
