import {
    ArrowLeft,
    CheckCircle,
    ChevronDown,
    ChevronUp,
    Clock,
    CreditCard,
    DollarSign,
    MapPin,
    Package,
    Truck,
    X,
    XCircle,
  } from "lucide-react";
  import React, { useEffect, useState, useMemo } from "react";
  import axios from "axios";
  import Navbar from "./Navbar";
  import Footer from "./Footer";
  
  const API_BASE = "http://localhost:4000";
  
  const MyOrders = () => {
    const [orders, setOrders] = useState([]);
    const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
    const [selectedOrder, setSelectedOrder] = useState(null);
  
    // 🧾 Status badge definitions
    const statusOptions = [
      {
        value: "pending",
        label: "Pending",
        icon: Clock,
        color: "bg-yellow-100 text-yellow-800",
        iconColor: "text-yellow-500",
      },
      {
        value: "processing",
        label: "Processing",
        icon: Package,
        color: "bg-blue-100 text-blue-800",
        iconColor: "text-blue-500",
      },
      {
        value: "shipped",
        label: "Shipped",
        icon: Truck,
        color: "bg-indigo-100 text-indigo-800",
        iconColor: "text-indigo-500",
      },
      {
        value: "delivered",
        label: "Delivered",
        icon: CheckCircle,
        color: "bg-green-100 text-green-800",
        iconColor: "text-green-500",
      },
      {
        value: "cancelled",
        label: "Cancelled",
        icon: XCircle,
        color: "bg-red-100 text-red-800",
        iconColor: "text-red-500",
      },
    ];
  
    // 📦 Fetch user orders
    useEffect(() => {
      const fetchOrders = async () => {
        try {
          const token = localStorage.getItem("authToken");
          const { data } = await axios.get(`${API_BASE}/api/order/user`, {
            headers: { Authorization: `Bearer ${token}` },
          });
  
          // ✅ Auto-handle both possible backend formats
          const ordersData = Array.isArray(data)
            ? data
            : Array.isArray(data.orders)
            ? data.orders
            : [];
  
          setOrders(ordersData);
          console.log("✅ User Orders:", ordersData);
        } catch (err) {
          console.error("❌ Failed to load user order", err);
          setOrders([]); // fallback
        }
      };
      fetchOrders();
    }, []);
  
    // 🔄 Sorting
    const handleSort = (key) => {
      setSortConfig((prev) => ({
        key,
        direction:
          prev.key === key && prev.direction === "asc" ? "desc" : "asc",
      }));
    };
  
    // 🧠 Safely sort orders
    const sortedOrders = useMemo(() => {
      if (!Array.isArray(orders)) return [];
      if (!sortConfig.key) return orders;
      return [...orders].sort((a, b) => {
        let aVal = a[sortConfig.key];
        let bVal = b[sortConfig.key];
        if (sortConfig.key === "placedAt") {
          aVal = new Date(aVal);
          bVal = new Date(bVal);
        }
        if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
        if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
        return 0;
      });
    }, [orders, sortConfig]);
  
    // 🏷️ Status badge
    const StatusBadge = ({ status }) => {
      const opt = statusOptions.find(
        (o) => o.value.toLowerCase() === status?.toLowerCase()
      );
      if (!opt) return null;
      const Icon = opt.icon;
      return (
        <div
          className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${opt.color}`}
        >
          <Icon className={`w-4 h-4 ${opt.iconColor}`} />
          <span>{opt.label}</span>
        </div>
      );
    };
  
    // 🔍 View order details
    const viewDetails = async (orderId) => {
      try {
        const { data } = await axios.get(`${API_BASE}/api/order/${orderId}`);
        setSelectedOrder(data);
      } catch (err) {
        console.error("Failed to load order details", err);
      }
    };
  
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gradient-to-br pt-28 from-[#43C6AC]/90 to-[#2B5876]/90 py-8">
          <div className="max-w-7xl mx-auto px-4">
            {/* Header */}
            <div className="flex items-center mb-8">
              <button
                onClick={() => window.history.back()}
                className="flex items-center text-[#1A237E] hover:text-[#43C6AC] transition-colors"
              >
                <ArrowLeft className="w-5 h-5 mr-2" /> Back
              </button>
              <h1 className="text-3xl font-bold text-center flex-1 bg-white bg-clip-text text-transparent">
                My Orders
              </h1>
            </div>
  
            {/* Orders Table */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gradient-to-r from-[#1A237E] to-[#43C6AC] text-white">
                    <tr>
                      {[
                        { key: "orderId", label: "Order ID" },
                        { key: "placedAt", label: "Date" },
                        { key: "finalAmount", label: "Amount" },
                        { key: null, label: "Payment" },
                        { key: null, label: "Status" },
                        { key: null, label: "Actions" },
                      ].map((col) => (
                        <th
                          key={col.key || col.label}
                          className="px-6 py-4 text-left cursor-pointer"
                          onClick={() => col.key && handleSort(col.key)}
                        >
                          <div className="flex items-center">
                            {col.label}
                            {col.key &&
                              sortConfig.key === col.key &&
                              (sortConfig.direction === "asc" ? (
                                <ChevronUp className="ml-1" />
                              ) : (
                                <ChevronDown className="ml-1" />
                              ))}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {Array.isArray(sortedOrders) && sortedOrders.length > 0 ? (
                      sortedOrders.map((o) => (
                        <tr key={o._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 font-medium text-gray-900">
                            {o.orderId}
                          </td>
                          <td className="px-6 py-4 text-gray-500">
                            {new Date(o.placedAt).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 font-medium text-gray-900">
                            ₹{o.finalAmount?.toFixed(2)}
                          </td>
                          <td className="px-6 py-4">
                            <div
                              className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
                                o.paymentMethod === "Online Payment"
                                  ? "bg-purple-100 text-purple-800"
                                  : "bg-orange-100 text-orange-800"
                              }`}
                            >
                              {o.paymentMethod === "Online Payment" ? (
                                <CreditCard className="w-4 h-4" />
                              ) : (
                                <DollarSign className="w-4 h-4" />
                              )}
                              <span>
                                {o.paymentMethod === "Online Payment"
                                  ? "Online"
                                  : "COD"}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <StatusBadge status={o.orderStatus} />
                          </td>
                          <td className="px-6 py-4">
                            <button
                              onClick={() => viewDetails(o._id)}
                              className="px-3 py-1.5 bg-gradient-to-r from-[#1A237E] to-[#43C6AC] text-white rounded-lg text-xs hover:opacity-90 transition-opacity"
                            >
                              View Details
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="text-center py-12">
                          <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                            <Package className="text-gray-400 w-8 h-8" />
                          </div>
                          <h3 className="text-lg font-medium text-gray-900 mb-1">
                            No orders found
                          </h3>
                          <p className="text-gray-500 text-sm">
                            You haven't placed any orders yet.
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
  
          {/* Order Details Modal */}
          {selectedOrder && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-xl shadow-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                <div className="border-b p-6 flex justify-between items-center">
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">
                      Order Details: {selectedOrder.orderId}
                    </h2>
                    <p className="text-gray-600 text-sm mt-1">
                      Ordered on{" "}
                      {new Date(selectedOrder.placedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
  
                {/* Modal content */}
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Shipping */}
                  <div className="border rounded-xl p-5">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                      <MapPin className="w-5 h-5 mr-2 text-[#43C6AC]" />
                      Shipping Information
                    </h3>
                    <p className="text-gray-600">
                      {selectedOrder.shippingAddress?.street},{" "}
                      {selectedOrder.shippingAddress?.city},{" "}
                      {selectedOrder.shippingAddress?.state}{" "}
                      {selectedOrder.shippingAddress?.zipCode}
                    </p>
                  </div>
  
                  {/* Order Summary */}
                  <div className="border rounded-xl p-5">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                      <Package className="w-5 h-5 mr-2 text-[#43C6AC]" />
                      Order Summary
                    </h3>
                    {selectedOrder.books?.map((book, i) => (
                      <div
                        key={i}
                        className="flex items-start space-x-4 border-b pb-4 mb-4"
                      >
                        <img
                          src={`${API_BASE}${book.image}`}
                          alt={book.title}
                          className="w-16 h-20 object-cover rounded"
                        />
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">
                            {book.title}
                          </p>
                          <p className="text-sm text-gray-600">
                            Author: {book.author}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">Qty: {book.quantity}</p>
                          <p className="text-gray-500 text-sm">
                            ₹{book.price.toFixed(2)} each
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
  
                <div className="border-t p-6 flex justify-end">
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
        <Footer />
      </>
    );
  };
  
  export default MyOrders;
  