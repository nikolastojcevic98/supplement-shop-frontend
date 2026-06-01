import React, { useState } from 'react';
import axios from 'axios';
import './Auth.css';

function Auth({ isOpen, onClose, onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  
  const [registerData, setRegisterData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    country: 'Serbia',
    addressStreet: '',
    addressCity: '',
    addressPostalCode: '',
    passwordHash: '',
    role: 'customer'
  });

  if (!isOpen) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const response = await axios.post('http://localhost:8080/api/auth/login', {
        email: loginEmail,
        password: loginPassword
      });
      
      const { token, user } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      onLoginSuccess(user);
      onClose();
      setLoginEmail('');
      setLoginPassword('');
      
    } catch (err) {
      console.error('Login error:', err);
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    
    try {
      const existingUsers = await axios.get('http://localhost:8080/api/users');
      const emailExists = existingUsers.data.some(u => u.email === registerData.email);
      
      if (emailExists) {
        setError('Email already exists. Please use a different email or login.');
        setLoading(false);
        return;
      }
      
      await axios.post('http://localhost:8080/api/auth/register', {
        ...registerData,
        role: 'customer'
      });
      
      setSuccess('Registration successful! Please login.');
      
      setRegisterData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        country: 'Serbia',
        addressStreet: '',
        addressCity: '',
        addressPostalCode: '',
        passwordHash: '',
        role: 'customer'
      });
      
      setTimeout(() => {
        setIsLogin(true);
        setSuccess('');
      }, 2000);
      
    } catch (err) {
      console.error('Registration error:', err);
      setError('Registration failed. Please check your data and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-modal" onClick={onClose}>
      <div className="auth-container" onClick={(e) => e.stopPropagation()}>
        <span className="close-btn" onClick={onClose}>&times;</span>
        <h2>{isLogin ? 'Login' : 'Register'}</h2>
        
        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}
        
        {isLogin ? (
          <form className="auth-form" onSubmit={handleLogin}>
            <div className="form-group">
              <label>Email</label>
              <input 
                type="email" 
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required 
                disabled={loading}
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input 
                type="password" 
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required 
                disabled={loading}
              />
            </div>
            <button type="submit" className="auth-btn" disabled={loading}>
              {loading ? 'Loading...' : 'Login'}
            </button>
          </form>
        ) : (
          <form className="auth-form" onSubmit={handleRegister}>
            <div className="form-group">
              <label>First Name *</label>
              <input 
                type="text" 
                value={registerData.firstName}
                onChange={(e) => setRegisterData({...registerData, firstName: e.target.value})}
                required 
                disabled={loading}
              />
            </div>
            <div className="form-group">
              <label>Last Name *</label>
              <input 
                type="text" 
                value={registerData.lastName}
                onChange={(e) => setRegisterData({...registerData, lastName: e.target.value})}
                required 
                disabled={loading}
              />
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input 
                type="email" 
                value={registerData.email}
                onChange={(e) => setRegisterData({...registerData, email: e.target.value})}
                required 
                disabled={loading}
              />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input 
                type="text" 
                value={registerData.phone}
                onChange={(e) => setRegisterData({...registerData, phone: e.target.value})}
                disabled={loading}
              />
            </div>
            <div className="form-group">
              <label>Country *</label>
              <select 
                value={registerData.country}
                onChange={(e) => setRegisterData({...registerData, country: e.target.value})}
                required
                disabled={loading}
              >
                <option value="Serbia">Serbia</option>
                <option value="Croatia">Croatia</option>
                <option value="Bosnia">Bosnia</option>
                <option value="Montenegro">Montenegro</option>
                <option value="Germany">Germany</option>
                <option value="Austria">Austria</option>
                <option value="USA">USA</option>
              </select>
            </div>
            <div className="form-group">
              <label>Address Street</label>
              <input 
                type="text" 
                value={registerData.addressStreet}
                onChange={(e) => setRegisterData({...registerData, addressStreet: e.target.value})}
                disabled={loading}
              />
            </div>
            <div className="form-group">
              <label>City</label>
              <input 
                type="text" 
                value={registerData.addressCity}
                onChange={(e) => setRegisterData({...registerData, addressCity: e.target.value})}
                disabled={loading}
              />
            </div>
            <div className="form-group">
              <label>Postal Code</label>
              <input 
                type="text" 
                value={registerData.addressPostalCode}
                onChange={(e) => setRegisterData({...registerData, addressPostalCode: e.target.value})}
                disabled={loading}
              />
            </div>
            <div className="form-group">
              <label>Password *</label>
              <input 
                type="password" 
                value={registerData.passwordHash}
                onChange={(e) => setRegisterData({...registerData, passwordHash: e.target.value})}
                required 
                disabled={loading}
              />
            </div>
            <button type="submit" className="auth-btn" disabled={loading}>
              {loading ? 'Creating account...' : 'Register'}
            </button>
          </form>
        )}
        
        <div className="switch-auth">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button type="button" onClick={() => {
            setIsLogin(!isLogin);
            setError('');
            setSuccess('');
          }}>
            {isLogin ? 'Register' : 'Login'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Auth;