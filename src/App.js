import React, { useState, useEffect } from 'react';
import Home from './components/Home';
import ProductList from './components/ProductList';
import Reviews from './components/Reviews';
import Contact from './components/Contact';
import Cart from './components/Cart';
import OrderTracking from './components/OrderTracking';
import SupplierOrder from './components/SupplierOrder';
import Navbar from './components/Navbar';

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [user, setUser] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (savedUser && token) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    setCurrentPage('home');
  };

  return (
    <div>
      <Navbar 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage} 
        user={user} 
        setUser={setUser}
        onLogout={handleLogout}
      />
      {currentPage === 'home' && <Home setCurrentPage={setCurrentPage} />}
      {currentPage === 'products' && <ProductList user={user} />}
      {currentPage === 'reviews' && <Reviews user={user} />}
      {currentPage === 'contact' && <Contact />}
      {currentPage === 'cart' && <Cart user={user} />}
      {currentPage === 'tracking' && <OrderTracking user={user} />}
      {currentPage === 'supplier' && <SupplierOrder user={user} />}
    </div>
  );
}

export default App;