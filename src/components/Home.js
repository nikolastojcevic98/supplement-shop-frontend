import React from 'react';
import './Home.css';

function Home({ setCurrentPage }) {
  return (
    <div className="home-container">
      <div className="content">
        <h1 className="title">SUPPLEMENT SHOP</h1>
        <p className="subtitle">Premium Quality. Best Prices. Worldwide Shipping.</p>
        
        <div className="features">
          <div className="feature-card">
            <h3>🏆 Top Quality</h3>
            <p>Only the finest supplements from trusted manufacturers</p>
          </div>
          <div className="feature-card">
            <h3>💪 Best Prices</h3>
            <p>Competitive prices without compromising on quality</p>
          </div>
          <div className="feature-card">
            <h3>🚚 Worldwide Shipping</h3>
            <p>Fast delivery to over 50 countries worldwide</p>
          </div>
          <div className="feature-card">
            <h3>🤝 Top Brands</h3>
            <p>Partners with MyProtein, Optimum Nutrition, Biotech USA</p>
          </div>
        </div>

        <div className="stats">
          <div className="stat">
            <h2>10,000+</h2>
            <p>Happy Customers</p>
          </div>
          <div className="stat">
            <h2>50+</h2>
            <p>Countries</p>
          </div>
          <div className="stat">
            <h2>100+</h2>
            <p>Products</p>
          </div>
          <div className="stat">
            <h2>24/7</h2>
            <p>Support</p>
          </div>
        </div>

        <button 
          className="cta-button" 
          onClick={() => setCurrentPage('products')}
        >
          Shop Now 🛒
        </button>
      </div>
    </div>
  );
}

export default Home;