import React, { useState } from 'react';
import Auth from './Auth';
import './Navbar.css';

function Navbar({ currentPage, setCurrentPage, user, setUser, onLogout }) {
  const [showAuth, setShowAuth] = useState(false);

  const handleLogout = () => {
    onLogout();
  };

  return (
    <>
      <nav className="navbar">
        <div className="nav-container">
          <div className="logo">
            <span className="logo-icon">💪</span>
            <span className="logo-text">SUPPLEMENT SHOP</span>
          </div>
          <ul className="nav-menu">
            <li className={`nav-item ${currentPage === 'home' ? 'active' : ''}`}>
              <button onClick={() => setCurrentPage('home')} className="nav-link">
                🏠 HOME
              </button>
            </li>
            <li className={`nav-item ${currentPage === 'products' ? 'active' : ''}`}>
              <button onClick={() => setCurrentPage('products')} className="nav-link">
                🛒 PRODUCTS
              </button>
            </li>
            <li className={`nav-item ${currentPage === 'reviews' ? 'active' : ''}`}>
              <button onClick={() => setCurrentPage('reviews')} className="nav-link">
                ⭐ REVIEWS
              </button>
            </li>
            <li className={`nav-item ${currentPage === 'contact' ? 'active' : ''}`}>
              <button onClick={() => setCurrentPage('contact')} className="nav-link">
                📞 CONTACT
              </button>
            </li>
            <li className={`nav-item ${currentPage === 'tracking' ? 'active' : ''}`}>
              <button onClick={() => setCurrentPage('tracking')} className="nav-link">
                📦 TRACKING
              </button>
            </li>
            {user && (user.role === 'employee' || user.role === 'owner') && (
              <li className={`nav-item ${currentPage === 'supplier' ? 'active' : ''}`}>
                <button onClick={() => setCurrentPage('supplier')} className="nav-link">
                  📦 SUPPLIER ORDER
                </button>
              </li>
            )}
          </ul>
          <div className="nav-auth">
            <button onClick={() => setCurrentPage('cart')} className="cart-nav-btn">
              🛒
            </button>
            {user ? (
              <div className="user-info">
                <span className="user-name">👋 {user.firstName}</span>
                <button onClick={handleLogout} className="logout-btn">Logout</button>
              </div>
            ) : (
              <button onClick={() => setShowAuth(true)} className="auth-nav-btn">
                🔑 Login / Register
              </button>
            )}
          </div>
        </div>
      </nav>
      <Auth isOpen={showAuth} onClose={() => setShowAuth(false)} onLoginSuccess={setUser} />
    </>
  );
}

export default Navbar;