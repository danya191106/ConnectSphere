import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

function Register() {
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('https://connectsphere-backend-xvh5.onrender.com/api/auth/register', formData);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h3 className="text-center mb-4 text-white fw-bold">Create Account</h3>
        <p className="text-center text-light mb-4">Join ConnectSphere</p>
        {error && <div className="alert alert-danger py-2">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="text-light mb-1">Username</label>
            <input type="text" name="username" className="form-control bg-dark text-white border-secondary" onChange={handleChange} required />
          </div>
          <div className="mb-3">
            <label className="text-light mb-1">Email</label>
            <input type="email" name="email" className="form-control bg-dark text-white border-secondary" onChange={handleChange} required />
          </div>
          <div className="mb-4">
            <label className="text-light mb-1">Password</label>
            <input type="password" name="password" className="form-control bg-dark text-white border-secondary" onChange={handleChange} required />
          </div>
          <button type="submit" className="btn btn-primary w-100 py-2 fs-5 rounded-pill">Register</button>
        </form>
        <p className="text-center mt-4 text-light">Already have an account? <Link to="/login" className="text-info text-decoration-none">Login</Link></p>
      </div>
    </div>
  );
}

export default Register;