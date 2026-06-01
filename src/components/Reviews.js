import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Reviews.css';

function Reviews({ user }) {
  const [reviews, setReviews] = useState([]);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [newReview, setNewReview] = useState({
    productId: '',
    rating: 5,
    comment: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    setError('');
    
    try {
      // Prvo testiraj svaki API posebno
      console.log('1. Dohvatam recenzije...');
      const reviewsRes = await axios.get('http://localhost:8080/api/reviews');
      console.log('Recenzije odgovor:', reviewsRes.status, reviewsRes.data);
      
      console.log('2. Dohvatam proizvode...');
      const productsRes = await axios.get('http://localhost:8080/api/products');
      console.log('Proizvodi odgovor:', productsRes.status, productsRes.data.length);
      
      console.log('3. Dohvatam korisnike...');
      const usersRes = await axios.get('http://localhost:8080/api/users');
      console.log('Korisnici odgovor:', usersRes.status, usersRes.data.length);
      
      // Postavi podatke
      setReviews(reviewsRes.data || []);
      setProducts(productsRes.data || []);
      setUsers(usersRes.data || []);
      
    } catch (error) {
      console.error('GRESKA PRI UCITAVANJU:', error);
      console.error('Status:', error.response?.status);
      console.error('Poruka:', error.response?.data);
      setError(`Failed to load data: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const getProductName = (productId) => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : 'Unknown Product';
  };

  const getUserName = (userId) => {
    const foundUser = users.find(u => u.id === userId);
    return foundUser ? `${foundUser.firstName} ${foundUser.lastName}` : 'Unknown User';
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    
    if (!user) {
      setError('You must be logged in to submit a review');
      setTimeout(() => setError(''), 3000);
      return;
    }

    if (!newReview.productId) {
      setError('Please select a product');
      setTimeout(() => setError(''), 3000);
      return;
    }

    if (!newReview.comment.trim()) {
      setError('Please write a comment');
      setTimeout(() => setError(''), 3000);
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('token');
      const reviewData = {
        userId: user.id,
        productId: parseInt(newReview.productId),
        rating: parseInt(newReview.rating),
        comment: newReview.comment,
        reviewDate: new Date().toISOString()
      };

      console.log('Saljem recenziju:', reviewData);
      
      await axios.post('http://localhost:8080/api/reviews', reviewData, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      setSuccess('Review submitted successfully!');
      setNewReview({ productId: '', rating: 5, comment: '' });
      
      // Osveži podatke
      await fetchAllData();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Greška pri slanju recenzije:', error);
      setError('Failed to submit review. Please try again.');
      setTimeout(() => setError(''), 3000);
    } finally {
      setSubmitting(false);
    }
  };

  const renderStars = (rating) => {
    return '⭐'.repeat(rating) + '☆'.repeat(10 - rating);
  };

  if (loading) {
    return <div className="loading">Loading reviews...</div>;
  }

  return (
    <div className="reviews-container">
      <div className="reviews-header">
        <h1>CUSTOMER REVIEWS</h1>
        <p>What our customers say about us</p>
      </div>

      <div className="reviews-content">
        {/* LIJEVA KOLONA - ISTORIJA RECENZIJA */}
        <div className="reviews-list">
          <h2>Latest Reviews ({reviews.length})</h2>
          {reviews.length === 0 ? (
            <p className="no-reviews">No reviews yet. Be the first to leave a review!</p>
          ) : (
            reviews.map(review => (
              <div className="review-card" key={review.id}>
                <div className="review-header">
                  <div className="review-stars">{renderStars(review.rating)}</div>
                  <span className="review-date">
                    {new Date(review.reviewDate).toLocaleDateString()}
                  </span>
                </div>
                <p className="review-product">📦 <strong>{getProductName(review.productId)}</strong></p>
                <p className="review-comment">"{review.comment}"</p>
                <div className="review-user">
                  <span>✍️ {getUserName(review.userId)}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* DESNA KOLONA - FORMA ZA PISANJE RECENZIJE */}
        <div className="review-form-container">
          <h2>Write a Review</h2>
          
          {!user ? (
            <div className="login-required">
              <p>🔐 Please login to write a review</p>
            </div>
          ) : (
            <>
              {error && <div className="error-message">{error}</div>}
              {success && <div className="success-message">{success}</div>}
              
              <form onSubmit={handleSubmitReview}>
                <div className="form-group">
                  <label>Select Product *</label>
                  <select
                    className="form-control"
                    value={newReview.productId}
                    onChange={(e) => setNewReview({...newReview, productId: e.target.value})}
                    required
                    disabled={submitting}
                  >
                    <option value="">-- Choose a product --</option>
                    {products.map(product => (
                      <option key={product.id} value={product.id}>
                        {product.name} - {product.price} EUR
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Rating (1-10) *</label>
                  <input
                    type="number"
                    className="form-control"
                    min="1"
                    max="10"
                    value={newReview.rating}
                    onChange={(e) => setNewReview({...newReview, rating: e.target.value})}
                    required
                    disabled={submitting}
                  />
                  <small>1 = Terrible, 10 = Amazing</small>
                </div>

                <div className="form-group">
                  <label>Your Review *</label>
                  <textarea
                    className="form-control"
                    rows="4"
                    value={newReview.comment}
                    onChange={(e) => setNewReview({...newReview, comment: e.target.value})}
                    placeholder="Share your experience with our products..."
                    required
                    disabled={submitting}
                  ></textarea>
                </div>

                <button type="submit" className="submit-review-btn" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit Review ✍️'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Reviews;