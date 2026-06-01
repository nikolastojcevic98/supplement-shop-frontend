import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './OrderTracking.css';

function OrderTracking({ user }) {
  const [orders, setOrders] = useState([]);
  const [orderItems, setOrderItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState({});

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { headers: { 'Authorization': `Bearer ${token}` } };
      
      const [ordersRes, itemsRes, productsRes, usersRes] = await Promise.all([
        axios.get('http://localhost:8080/api/orders', headers),
        axios.get('http://localhost:8080/api/order-items', headers),
        axios.get('http://localhost:8080/api/products'),
        axios.get('http://localhost:8080/api/users', headers)
      ]);

      let filteredOrders = ordersRes.data;
      if (user.role === 'customer') {
        filteredOrders = ordersRes.data.filter(order => order.userId === user.id);
      }

      setOrders(filteredOrders);
      setOrderItems(itemsRes.data);
      setProducts(productsRes.data);
      setUsers(usersRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Greška pri učitavanju narudžbi:', error);
      setLoading(false);
    }
  };

  const getOrderItems = (orderId) => {
    return orderItems.filter(item => item.orderId === orderId);
  };

  const getProductName = (productId) => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : 'Unknown Product';
  };

  const getUserName = (userId) => {
    const foundUser = users.find(u => u.id === userId);
    return foundUser ? `${foundUser.firstName} ${foundUser.lastName}` : 'Unknown User';
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    setUpdatingStatus({ ...updatingStatus, [orderId]: true });
    
    try {
      const token = localStorage.getItem('token');
      const headers = { headers: { 'Authorization': `Bearer ${token}` } };
      
      if (newStatus === 'SHIPPED') {
        const order = orders.find(o => o.id === orderId);
        const items = getOrderItems(orderId);
        
        for (const item of items) {
          const product = products.find(p => p.id === item.productId);
          if (product) {
            const newStock = Math.max(0, product.stock - item.quantity);
            await axios.put(`http://localhost:8080/api/products/${item.productId}/stock`, { stock: newStock });
          }
        }
      }
      
      await axios.put(`http://localhost:8080/api/orders/${orderId}/status`, { status: newStatus }, headers);
      await fetchData();
      
    } catch (error) {
      console.error('Greška pri ažuriranju statusa:', error);
      alert('Failed to update order status');
    } finally {
      setUpdatingStatus({ ...updatingStatus, [orderId]: false });
    }
  };

  const getStatusBadge = (status) => {
    const statusColors = {
      'PENDING': 'status-pending',
      'PAID': 'status-paid',
      'SHIPPED': 'status-shipped',
      'DELIVERED': 'status-delivered',
      'CANCELLED': 'status-cancelled'
    };
    return <span className={`status-badge ${statusColors[status]}`}>{status}</span>;
  };

  const getNextStatuses = (currentStatus) => {
    const statusFlow = {
      'PENDING': ['PAID', 'CANCELLED'],
      'PAID': ['SHIPPED', 'CANCELLED'],
      'SHIPPED': ['DELIVERED'],
      'DELIVERED': [],
      'CANCELLED': []
    };
    return statusFlow[currentStatus] || [];
  };

  const canChangeStatus = (userRole) => {
    return userRole === 'employee' || userRole === 'owner';
  };

  if (!user) {
    return (
      <div className="tracking-container">
        <div className="tracking-empty">
          <h2>Please login to view your orders</h2>
          <p>🔑 Login to track your orders</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return <div className="loading">Loading orders...</div>;
  }

  if (orders.length === 0) {
    return (
      <div className="tracking-container">
        <div className="tracking-empty">
          <h2>No orders yet</h2>
          <p>🛒 Start shopping to place your first order!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="tracking-container">
      <div className="tracking-header">
        <h1>ORDER TRACKING</h1>
        <p>{user.role === 'customer' ? 'Your orders' : 'All customer orders'}</p>
      </div>
      <div className="orders-list">
        {orders.map(order => (
          <div className="order-card" key={order.id}>
            <div className="order-header">
              <div>
                <h3>Order #{order.id}</h3>
                <p className="order-date">{new Date(order.orderDate).toLocaleDateString()}</p>
                {user.role !== 'customer' && (
                  <p className="order-customer">Customer: {getUserName(order.userId)}</p>
                )}
              </div>
              <div className="order-status-section">
                {getStatusBadge(order.status)}
              </div>
            </div>
            
            <div className="order-items">
              <h4>Items:</h4>
              {getOrderItems(order.id).map(item => (
                <div className="order-item" key={item.id}>
                  <span>{getProductName(item.productId)}</span>
                  <span>x{item.quantity}</span>
                  <span>{item.priceAtTime} EUR</span>
                </div>
              ))}
            </div>
            
            <div className="order-footer">
              <div className="order-total">
                <strong>Total: {order.totalAmount} EUR</strong>
              </div>
              
              {canChangeStatus(user.role) && (
                <div className="status-actions">
                  {getNextStatuses(order.status).map(nextStatus => (
                    <button
                      key={nextStatus}
                      className={`status-btn status-${nextStatus.toLowerCase()}`}
                      onClick={() => updateOrderStatus(order.id, nextStatus)}
                      disabled={updatingStatus[order.id]}
                    >
                      {updatingStatus[order.id] ? '...' : `Mark as ${nextStatus}`}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default OrderTracking;