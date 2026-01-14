import React, { useEffect, useState, useMemo } from 'react'
import styles from '../assets/dummyStyles'
import { 
  Search, ChevronDown, ChevronUp, Truck, CreditCard, DollarSign, 
  CheckCircle, Clock, AlertCircle, BookOpen, User, MapPin, 
  Mail, Phone, Edit, X, Package, RefreshCw 
} from "lucide-react";
import axios from 'axios';

 const API_BASE = 'http://localhost:4000';


const statusOptions = [
  {
    value: "Pending",
    label: "Pending",
    icon: Clock,
    color: "bg-yellow-100 text-yellow-800",
    iconColor: "text-yellow-500",
  },
  {
    value: "Processing",
    label: "Processing",
    icon: RefreshCw,
    color: "bg-blue-100 text-blue-800",
    iconColor: "text-blue-500",
  },
  {
    value: "Shipped",
    label: "Shipped",
    icon: Truck,
    color: "bg-indigo-100 text-indigo-800",
    iconColor: "text-indigo-500",
  },
  {
    value: "Delivered",
    label: "Delivered",
    icon: CheckCircle,
    color: "bg-green-100 text-green-800",
    iconColor: "text-green-500",
  },
  {
    value: "Cancelled",
    label: "Cancelled",
    icon: AlertCircle,
    color: "bg-red-100 text-red-800",
    iconColor: "text-red-500",
  },
];

const tabs = [
  {id: 'all', label: 'All orders'},
  ...statusOptions.map(o => ({id: o.value, label: o.label})),
];



const Orders = () => {

  const [orders, setOrders] = useState([]);
  const [counts, setCounts] = useState({ totalOrders: 0, pending: 0, processing: 0, shipped: 0, delivered: 0, cancelled: 0, pendingPayment: 0 });
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const params = {...(searchTerm && {search: searchTerm}),
        ...(activeTab !== 'all' && {status: activeTab}),
      };
      const {data} = await axios.get(`${API_BASE}/api/order`, {params});
      setOrders(data.orders);
      setCounts(data.counts);
      } catch (err) {
        console.error('Failed to fetch orders:', err);        
      }
    };
    fetchOrders();
  }, [searchTerm, activeTab]);

    const sortedOrders = useMemo(() => {
    if (!sortConfig.key) return orders;
    return [...orders].sort((a, b) => {
      const aVal = sortConfig.key === "date" ? new Date(a[sortConfig.key]) : a[sortConfig.key];
      const bVal = sortConfig.key === "date" ? new Date(b[sortConfig.key]) : b[sortConfig.key];
      return sortConfig.direction === "asc" ? aVal > bVal ? 1 : -1 : aVal > bVal ? -1 : 1;
    });
  }, [orders, sortConfig]);

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  // VIEW A PARTICULAR ORDER
  const viewOrder = async (orderId) => {
    try {
      const {data} = await axios.get(`${API_BASE}/api/order/${orderId}`);
      setSelectedOrder(data);
    } catch (err) {
      console.error('Failed to fetch order details:', err);
    }
  };

  // UPDATE ORDER DETAILS
  const updateStatus = async (id, newStatus) => {
    try {
      await axios.put(`${API_BASE}/api/order/${id}`, {orderStatus: newStatus});
        const params = {...(searchTerm && {search: searchTerm}),
        ...(activeTab !== 'all' && {status: activeTab}),
      };
      const {data} = await axios.get(`${API_BASE}/api/order`, {params});
      setOrders(data.orders);
      setCounts(data.counts);

      if(selectedOrder?._id === id) {
        const {data: fresh} = await axios.get(`${API_BASE}/api/order/${id}`);
        setSelectedOrder(fresh) 
      }
    } catch (err) {
      console.error('Failed to update order status:', err);
    }
  };

    const StatusBadge = ({ status }) => {
    const opt = statusOptions.find(o => o.value === status);
    if (!opt) return null;
    const Icon = opt.icon;
    return (
      <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${opt.color}`}>
        <Icon className={`w-4 h-4 ${opt.iconColor}`} />
        <span>{opt.label}</span>
      </div>
    );
  };

  const stats = [
    { label: "Total Orders", value: counts.totalOrders, icon: Package, color: "bg-indigo-100", iconColor: "text-[#43C6AC]" },
    { label: "Processing", value: counts.processing, icon: RefreshCw, color: "bg-blue-100", iconColor: "text-blue-600" },
    { label: "Delivered", value: counts.delivered, icon: CheckCircle, color: "bg-green-100", iconColor: "text-green-600" },
    { label: "Pending Payment", value: counts.pendingPayment, icon: CreditCard, color: "bg-purple-100", iconColor: "text-purple-600" }
  ];
  return (
    <div className={styles.pageBackground}>
      <div className={styles.container}>
        <div className=" mb-8">
          <h1 className={styles.headerTitle}>Order Management</h1>
          <p className={styles.headerSubtitle}>
            Track and manage all customer orders
          </p>
        </div>

        <div className=' grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 '>
          {stats.map((stat, i) => (
            <div key={i} className={styles.statsCard}>
              <div className={styles.statsCardContent}>
                <div>
                  <p className={styles.statsCardLabel}>{stat.label}</p>
                  <p className={styles.statsCardValue}>{stat.value}</p>
                </div>
                <div className={styles.statsIconContainer(stat.color)}>
                  <stat.icon className={styles.statsIcon(stat.iconColor)} />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className={styles.controlsContainer}>
          <div className={styles.controlsInner}>
            <div className={styles.tabsContainer}>
              {tabs.map(tab => (
                <button key={tab.id} className={styles.tabButton(activeTab === tab.id)}
                onClick={() => setActiveTab(tab.id)}>
                  {tab.label}
                </button>
              ))}
            </div>

            <div className={styles.searchContainer}>
              <div className={styles.searchIcon}>
                <Search className=' w-4 h-4 text-grey-400'/> 
              </div>
              <input type='text' placeholder="Search orders, customers, or books..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={styles.searchInput}/>
            </div>
          </div>
        </div>

        <div className={styles.ordersTableContainer}>
          <div className='overflow-x-auto'>
            <table className={styles.table}>
              <thead className={styles.tableHead}>
                <tr>
                  {['id', 'customer', 'date', 'amount'].map(key => (
                    <th key={key} className={styles.tableHeader} onClick={() => handleSort(key)}>
                      <div className={styles.tableHeaderContent}>
                        {key === 'id' ? 'Order ID' : key.charAt(0).toUpperCase() + key.slice(1)}

                        <span className='ml-1 opacity-0 group-hover:opacity-100 transition-opacity'>
                          {sortConfig.key === key ? (sortConfig.direction === 'asc' ? <ChevronUp className=" w-4 h-4"/>
                          : <ChevronDown className=" w-4 h-4 text-grey-400"/>) : (<ChevronDown className=" w-4 h-4 text-grey-400"/>)}
                        </span>
                      </div>
                    </th>
                  ))}
                  <th className={styles.tableHeader}>Payment</th>
                  <th className={styles.tableHeader}>Status</th>
                  <th className={`${styles.tableHeader} text-right`}>Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200">
                {sortedOrders.map(order => (
                  <tr key={order._id} className={styles.tableRow}>
                    <td className={`${styles.tableCell} ${styles.idCell}`}>{order.orderId}</td>
                    <td className={`${styles.tableCell} ${styles.customerCell}`}>{order.shippingAddress.fullName}</td>
                    <td className={`${styles.tableCell} ${styles.dateCell}`}>
                      {new Date(order.placedAt).toLocaleDateString()}
                    </td>
                    <td className={`${styles.tableCell} ${styles.amountCell}`}>₹{order.finalAmount.toFixed(2)}</td>
                    <td className={styles.tableCell}>
                      <div className={styles.paymentBadge(order.paymentMethod === "Online Payment")}>
                        {order.paymentMethod === "Online Payment" ? 
                          <CreditCard className="w-4 h-4" /> : 
                          <DollarSign className="w-4 h-4" />
                        }
                        <span>{order.paymentMethod === "Online Payment" ? "Online" : "COD"}</span>
                      </div>
                    </td>
                    <td className={styles.tableCell}>
                      <StatusBadge status={order.orderStatus} />
                    </td>
                    <td className={`${styles.tableCell} text-right`}>
                      <button onClick={() => viewOrder(order._id)} className={styles.viewButton}>
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {!sortedOrders.length && (
              <div className={styles.emptyState}>
                <div className={styles.emptyIcon}>
                  <BookOpen className={styles.emptyIcon}/>
                </div>
                <h3 className={styles.emptyTitle}>No orders found</h3>
                <p className={styles.emptyMessage}>Try adjusting your search or filters</p>
              </div>
            )}

            <div className={styles.tableFooter}>
              <div className={styles.footerText}>
                Showing <span className="font-medium">{sortedOrders.length}</span> of {' '}
                <span className="font-medium">{counts.totalOrders}</span> orders
              </div>

              <div className={styles.footerLegend}>
                {[
                   { label: "Online Payment", color: "bg-purple-500" },
                   { label: "Cash on Delivery", color: "bg-orange-500" }
                ].map((i, idx) => (
                  <div key={idx} className={styles.legendItem}>
                    <div className={styles.legendDot(i.color)}>
                    </div>
                    <span className={styles.legendLabel}>{i.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-5xl max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 rounded-t-lg flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Order Details: {selectedOrder.orderId}</h2>
                <p className="text-sm text-gray-500 mt-1">
                  Ordered on {new Date(selectedOrder.placedAt).toLocaleDateString()}
                </p>
              </div>
              <button 
                onClick={() => setSelectedOrder(null)} 
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Content - 2x2 Grid */}
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Customer Information - Top Left */}
              <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <User className="w-5 h-5 text-gray-600" />
                  Customer Information
                </h3>
                <div className="space-y-4">
                  {[
                    { icon: User, label: "Customer", value: selectedOrder.shippingAddress.fullName },
                    { icon: Mail, label: "Email", value: selectedOrder.shippingAddress.email },
                    { icon: Phone, label: "Phone", value: selectedOrder.shippingAddress.phoneNumber },
                    { 
                      icon: MapPin, 
                      label: "Address", 
                      value: `${selectedOrder.shippingAddress.street}, ${selectedOrder.shippingAddress.city}, ${selectedOrder.shippingAddress.state} ${selectedOrder.shippingAddress.zipCode}` 
                    }
                  ].map((it, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <it.icon className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">{it.label}</p>
                        <p className="text-sm text-gray-900 break-words">{it.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Summary - Top Right */}
              <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-gray-600" />
                  Order Summary
                </h3>
                <div className="space-y-4">
                  {/* Book Items */}
                  {selectedOrder.books.map((bk, i) => (
                    <div key={i} className="flex items-start gap-4 pb-4 border-b border-gray-100 last:border-b-0">
                      <img 
                        src={`${API_BASE}${bk.image}`} 
                        alt={bk.title} 
                        className="w-16 h-20 object-cover rounded border border-gray-200 flex-shrink-0" 
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 mb-1">{bk.title}</p>
                        <p className="text-sm text-gray-600 mb-1">Author: {bk.author}</p>
                        <p className="text-xs text-gray-400">ID: {bk.book}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm text-gray-600 mb-1">Qty: {bk.quantity}</p>
                        <p className="text-sm text-gray-600">₹{bk.price.toFixed(2)} each</p>
                      </div>
                    </div>
                  ))}

                  {/* Financial Breakdown */}
                  <div className="pt-4 space-y-2 border-t border-gray-200">
                    {[
                      { label: "Subtotal:", value: `₹${selectedOrder.totalAmount.toFixed(2)}` },
                      { label: "Shipping:", value: `₹${selectedOrder.shippingCharge.toFixed(2)}` },
                      { label: "Tax (5%):", value: `₹${selectedOrder.taxAmount.toFixed(2)}` }
                    ].map((it, i) => (
                      <div key={i} className="flex justify-between items-center text-sm">
                        <span className="text-gray-600">{it.label}</span>
                        <span className="text-gray-900 font-medium">{it.value}</span>
                      </div>
                    ))}
                    <div className="flex justify-between items-center pt-2 border-t border-gray-200 mt-2">
                      <span className="text-base font-semibold text-gray-900">Total:</span>
                      <span className="text-lg font-bold text-[#43C6AC]">₹{selectedOrder.finalAmount.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Information - Bottom Left */}
              <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-gray-600" />
                  Payment Information
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600">Method:</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      selectedOrder.paymentMethod === "Online Payment" 
                        ? "bg-purple-100 text-purple-800" 
                        : "bg-orange-100 text-orange-800"
                    }`}>
                      {selectedOrder.paymentMethod}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600">Status:</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      selectedOrder.paymentStatus === "Paid" 
                        ? "bg-green-100 text-green-800" 
                        : selectedOrder.paymentStatus === "Pending"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                    }`}>
                      {selectedOrder.paymentStatus}
                    </span>
                  </div>
                </div>
              </div>

              {/* Update Order Status - Bottom Right */}
              <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Edit className="w-5 h-5 text-gray-600" />
                  Update Order Status
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Order Status</label>
                    <select 
                      value={selectedOrder.orderStatus} 
                      onChange={(e) => {
                        const newStatus = e.target.value;
                        setSelectedOrder({...selectedOrder, orderStatus: newStatus});
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#43C6AC] focus:border-transparent"
                    >
                      {statusOptions.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 rounded-b-lg flex items-center justify-end gap-3">
              <button 
                onClick={() => setSelectedOrder(null)} 
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Close
              </button>
              <button 
                onClick={async () => {
                  await updateStatus(selectedOrder._id, selectedOrder.orderStatus);
                  setSelectedOrder(null);
                }}
                className="px-4 py-2 text-sm font-medium text-white bg-[#43C6AC] rounded-lg hover:bg-[#3ab89a] transition-colors"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders