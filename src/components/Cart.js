import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Cart.css';

function Cart({ user }) {
  const [cartItems, setCartItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchCart();
      fetchProducts();
    }
  }, [user]);

  const fetchCart = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8080/api/cart', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const userCart = response.data.filter(item => item.userId === user.id);
      setCartItems(userCart);
    } catch (error) {
      console.error('Greška pri učitavanju korpe:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/products');
      setProducts(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Greška pri učitavanju proizvoda:', error);
      setLoading(false);
    }
  };

  const getProductDetails = (productId) => {
    return products.find(p => p.id === productId);
  };

  const updateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:8080/api/cart/${itemId}`, { quantity: newQuantity }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchCart();
    } catch (error) {
      console.error('Greška pri ažuriranju količine:', error);
    }
  };

  const removeFromCart = async (itemId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:8080/api/cart/${itemId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchCart();
    } catch (error) {
      console.error('Greška pri brisanju iz korpe:', error);
    }
  };

  const getTotalPrice = () => {
    return cartItems.reduce((total, item) => {
      const product = getProductDetails(item.productId);
      return total + (product ? product.price * item.quantity : 0);
    }, 0).toFixed(2);
  };

  const handleCheckout = async () => {
    if (!user) {
      alert('Please login to checkout');
      return;
    }

    if (cartItems.length === 0) {
      alert('Your cart is empty');
      return;
    }

    setCheckoutLoading(true);

    try {
      const token = localStorage.getItem('token');
      const totalAmount = parseFloat(getTotalPrice());
      
      const orderResponse = await axios.post('http://localhost:8080/api/orders', {
        userId: user.id,
        totalAmount: totalAmount,
        status: 'PENDING',
        orderDate: new Date().toISOString()
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const newOrder = orderResponse.data;

      for (const item of cartItems) {
        const product = getProductDetails(item.productId);
        await axios.post('http://localhost:8080/api/order-items', {
          orderId: newOrder.id,
          productId: item.productId,
          quantity: item.quantity,
          priceAtTime: product.price
        }, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
      }

      for (const item of cartItems) {
        await axios.delete(`http://localhost:8080/api/cart/${item.id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
      }

      alert('Order placed successfully!');
      fetchCart();
      
    } catch (error) {
      console.error('Greška pri checkout-u:', error);
      alert('Failed to place order. Please try again.');
    } finally {
      setCheckoutLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="cart-container">
        <div className="cart-empty">
          <h2>Please login to view your cart</h2>
          <p>🔑 Login to add items to your cart</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return <div className="loading">Loading cart...</div>;
  }

  if (cartItems.length === 0) {
    return (
      <div className="cart-container">
        <div className="cart-empty">
          <h2>Your cart is empty</h2>
          <p>🛒 Start shopping to add items to your cart!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-container">
      <div className="cart-header">
        <h1>YOUR CART</h1>
        <p>Review and manage your items</p>
      </div>
      <div className="cart-content">
        <div className="cart-items">
          {cartItems.map(item => {
            const product = getProductDetails(item.productId);
            if (!product) return null;
            return (
              <div className="cart-item" key={item.id}>
                <div className="cart-item-info">
                  <h3>{product.name}</h3>
                  <p>{product.price} EUR</p>
                </div>
                <div className="cart-item-actions">
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => updateQuantity(item.id, parseInt(e.target.value))}
                    className="quantity-input"
                  />
                  <button onClick={() => removeFromCart(item.id)} className="remove-btn">
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <div className="cart-summary">
          <h3>Order Summary</h3>
          <div className="summary-line">
            <span>Total items:</span>
            <span>{cartItems.reduce((sum, item) => sum + item.quantity, 0)}</span>
          </div>
          <div className="summary-line">
            <span>Total price:</span>
            <span>{getTotalPrice()} EUR</span>
          </div>
          <button 
            className="checkout-btn" 
            onClick={handleCheckout}
            disabled={checkoutLoading}
          >
            {checkoutLoading ? 'Processing...' : 'Proceed to Checkout'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Cart;