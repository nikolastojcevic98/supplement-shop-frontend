import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './SupplierOrder.css';

function SupplierOrder({ user }) {
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [supplierOrders, setSupplierOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [orderItems, setOrderItems] = useState([]);
  const [selectedBrand, setSelectedBrand] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (user && (user.role === 'employee' || user.role === 'owner')) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { headers: { 'Authorization': `Bearer ${token}` } };
      
      const [productsRes, brandsRes, ordersRes] = await Promise.all([
        axios.get('http://localhost:8080/api/products'),
        axios.get('http://localhost:8080/api/brands', headers),
        axios.get('http://localhost:8080/api/supplier-orders', headers)
      ]);
      setProducts(productsRes.data);
      setBrands(brandsRes.data);
      setSupplierOrders(ordersRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Greška pri učitavanju podataka:', error);
      setLoading(false);
    }
  };

  const getFilteredProducts = () => {
    if (!selectedBrand) return [];
    return products.filter(product => product.brandId === parseInt(selectedBrand));
  };

  const addOrderItem = () => {
    setOrderItems([...orderItems, { productId: '', quantity: 1, unitCost: 0 }]);
  };

  const removeOrderItem = (index) => {
    const newItems = [...orderItems];
    newItems.splice(index, 1);
    setOrderItems(newItems);
  };

  const updateOrderItem = (index, field, value) => {
    const newItems = [...orderItems];
    
    if (field === 'productId') {
      const selectedProduct = products.find(p => p.id === parseInt(value));
      const costPrice = selectedProduct?.costPrice || (selectedProduct?.price * 0.6);
      newItems[index].productId = parseInt(value);
      newItems[index].unitCost = parseFloat(costPrice.toFixed(2));
    } else if (field === 'quantity') {
      newItems[index].quantity = parseInt(value);
    }
    
    setOrderItems(newItems);
  };

  const handleBrandChange = (brandId) => {
    setSelectedBrand(brandId);
    setOrderItems([]);
  };

  const calculateTotal = () => {
    return orderItems.reduce((total, item) => {
      return total + (item.quantity * (item.unitCost || 0));
    }, 0).toFixed(2);
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    
    if (orderItems.length === 0) {
      alert('Please add at least one product to order');
      return;
    }

    if (!selectedBrand) {
      alert('Please select a brand');
      return;
    }

    for (const item of orderItems) {
      if (!item.productId || item.quantity <= 0) {
        alert('Please fill all product fields correctly');
        return;
      }
    }

    setSubmitting(true);

    try {
      const token = localStorage.getItem('token');
      const headers = { headers: { 'Authorization': `Bearer ${token}` } };
      
      const orderResponse = await axios.post('http://localhost:8080/api/supplier-orders', {
        brandId: parseInt(selectedBrand),
        totalAmount: parseFloat(calculateTotal()),
        status: 'ORDERED',
        expectedDeliveryDate: new Date(Date.now() + 7*24*60*60*1000).toISOString().split('T')[0],
        note: note
      }, headers);

      const newOrder = orderResponse.data;

      for (const item of orderItems) {
        await axios.post('http://localhost:8080/api/supplier-order-items', {
          supplierOrderId: newOrder.id,
          productId: item.productId,
          quantityOrdered: item.quantity,
          unitCost: item.unitCost,
          quantityReceived: item.quantity
        }, headers);

        const product = products.find(p => p.id === item.productId);
        if (product) {
          const newStock = product.stock + item.quantity;
          await axios.put(`http://localhost:8080/api/products/${item.productId}/stock`, { stock: newStock });
        }
      }

      alert(`Order placed successfully!\nTotal: ${calculateTotal()} EUR`);
      
      setOrderItems([]);
      setSelectedBrand('');
      setNote('');
      fetchData();
      
    } catch (error) {
      console.error('Greška pri naručivanju:', error);
      alert('Failed to place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user || (user.role !== 'employee' && user.role !== 'owner')) {
    return (
      <div className="supplier-container">
        <div className="supplier-empty">
          <h2>Access Denied</h2>
          <p>🔒 Only employees and owners can access this page.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  const filteredProducts = getFilteredProducts();

  return (
    <div className="supplier-container">
      <div className="supplier-header">
        <h1>SUPPLIER ORDER</h1>
        <p>Order products from brands and automatically update stock</p>
      </div>

      <div className="supplier-content">
        <div className="order-form">
          <h2>New Order</h2>
          <form onSubmit={handleSubmitOrder}>
            <div className="form-group">
              <label>Select Brand *</label>
              <select
                className="form-control"
                value={selectedBrand}
                onChange={(e) => handleBrandChange(e.target.value)}
                required
                disabled={submitting}
              >
                <option value="">-- Choose a brand --</option>
                {brands.map(brand => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="order-items-section">
              <h3>Order Items</h3>
              {!selectedBrand && (
                <p className="text-muted">⚠️ Please select a brand first</p>
              )}
              {selectedBrand && orderItems.length === 0 && (
                <p className="text-muted">No products added yet. Click "Add Product" to start.</p>
              )}
              {orderItems.map((item, index) => {
                const selectedProduct = products.find(p => p.id === item.productId);
                return (
                  <div className="order-item-row" key={index}>
                    <select
                      className="form-control"
                      value={item.productId}
                      onChange={(e) => updateOrderItem(index, 'productId', e.target.value)}
                      required
                      disabled={submitting || !selectedBrand}
                    >
                      <option value="">Select product</option>
                      {filteredProducts.map(product => (
                        <option key={product.id} value={product.id}>
                          {product.name} (Stock: {product.stock})
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      className="form-control"
                      placeholder="Quantity"
                      value={item.quantity}
                      onChange={(e) => updateOrderItem(index, 'quantity', e.target.value)}
                      required
                      disabled={submitting}
                    />
                    <input
                      type="text"
                      className="form-control cost-display"
                      value={item.unitCost ? `${item.unitCost} EUR` : 'Auto...'}
                      disabled
                      readOnly
                    />
                    <button 
                      type="button" 
                      className="remove-item-btn" 
                      onClick={() => removeOrderItem(index)}
                      disabled={submitting}
                    >
                      ❌
                    </button>
                  </div>
                );
              })}
              {selectedBrand && (
                <button 
                  type="button" 
                  className="add-item-btn" 
                  onClick={addOrderItem}
                  disabled={submitting}
                >
                  + Add Product
                </button>
              )}
            </div>

            <div className="form-group">
              <label>Note (optional)</label>
              <textarea
                className="form-control"
                rows="2"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Additional notes for this order..."
                disabled={submitting}
              />
            </div>

            <div className="order-total">
              <strong>Total: {calculateTotal()} EUR</strong>
            </div>

            <button type="submit" className="submit-order-btn" disabled={submitting}>
              {submitting ? 'Processing...' : 'Place Order 📦'}
            </button>
          </form>
        </div>

        <div className="recent-orders">
          <h2>Recent Supplier Orders</h2>
          {supplierOrders.length === 0 ? (
            <p>No supplier orders yet.</p>
          ) : (
            supplierOrders.slice(-5).reverse().map(order => {
              const brand = brands.find(b => b.id === order.brandId);
              return (
                <div className="recent-order-card" key={order.id}>
                  <div className="recent-order-header">
                    <strong>Order #{order.id}</strong>
                    <span className={`status-badge-supplier status-${order.status.toLowerCase()}`}>
                      {order.status}
                    </span>
                  </div>
                  <p><strong>Brand:</strong> {brand ? brand.name : 'Unknown'}</p>
                  <p><strong>Total:</strong> {order.totalAmount} EUR</p>
                  <p><strong>Date:</strong> {new Date(order.orderDate).toLocaleDateString()}</p>
                  {order.note && <p><strong>Note:</strong> {order.note}</p>}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default SupplierOrder;