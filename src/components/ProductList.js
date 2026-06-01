import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './ProductList.css';

function ProductList({ user }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState({});

  const getProductImage = (productName, categoryId) => {
    const name = productName.toLowerCase();
    if (name.includes('gold')) return '/images/gold.jpg';
    if (name.includes('impact')) return '/images/impact.jpg';
    if (name.includes('creatine') || name.includes('kreatin')) return '/images/pure.jpg';
    if (name.includes('bcaa')) return '/images/bcaa.jpg';
    if (name.includes('vegan')) return '/images/vegan.jpg';
    if (name.includes('glutamine')) return '/images/glutamin.jpg';
    if (name.includes('collagen')) return '/images/kolagen.jpg';
    if (name.includes('glucosamine')) return '/images/gluk.jpg';
    return 'https://via.placeholder.com/150/808080/FFFFFF?text=SUPPLEMENT';
  };

  useEffect(() => {
    fetchProducts();
  }, []);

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

  const addToCart = async (productId) => {
    if (!user) {
      alert('Please login first to add items to cart!');
      return;
    }

    setAddingToCart({ ...addingToCart, [productId]: true });

    try {
      const token = localStorage.getItem('token');
      
      const cartResponse = await axios.get('http://localhost:8080/api/cart', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      const existingItem = cartResponse.data.find(
        item => item.userId === user.id && item.productId === productId
      );

      if (existingItem) {
        await axios.put(`http://localhost:8080/api/cart/${existingItem.id}`, {
          ...existingItem,
          quantity: existingItem.quantity + 1
        }, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        alert('Quantity increased in cart!');
      } else {
        await axios.post('http://localhost:8080/api/cart', {
          userId: user.id,
          productId: productId,
          quantity: 1,
          addedDate: new Date().toISOString()
        }, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        alert('Product added to cart!');
      }
    } catch (error) {
      console.error('Greška pri dodavanju u korpu:', error);
      alert('Failed to add to cart. Please try again.');
    } finally {
      setAddingToCart({ ...addingToCart, [productId]: false });
    }
  };

  if (loading) {
    return <div className="loading">Učitavanje proizvoda...</div>;
  }

  return (
    <div className="products-container">
      <div className="products-header">
        <h1>OUR PRODUCTS</h1>
        <p>Premium supplements for your fitness journey</p>
      </div>
      <div className="products-grid">
        {products.map(product => (
          <div className="product-card" key={product.id}>
            <div className="product-image">
              <img 
                src={getProductImage(product.name, product.categoryId)} 
                alt={product.name}
              />
            </div>
            <div className="product-info">
              <h3>{product.name}</h3>
              <p className="product-desc">{product.description}</p>
              <p className="product-price">{product.price} EUR</p>
              <p className="product-stock">In stock: {product.stock}</p>
              <button 
                className="add-to-cart" 
                onClick={() => addToCart(product.id)}
                disabled={addingToCart[product.id]}
              >
                {addingToCart[product.id] ? 'Adding...' : 'Add to Cart 🛒'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ProductList;