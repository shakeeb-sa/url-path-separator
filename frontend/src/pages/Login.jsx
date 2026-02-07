import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext.jsx';
import { LogIn, Mail, Lock, ArrowRight, ShieldCheck } from 'lucide-react';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const { setToken, setUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post('/auth/login', formData);
      setToken(data.token);
      setUser(data);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data));
      navigate('/');
    } catch (err) {
      alert(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', background: '#F4F6F8' }}>
      <div style={{ background: 'white', padding: '40px', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', width: '100%', maxWidth: '420px', border: '1px solid #DCE0E5' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div style={{ background: '#0073F1', color: 'white', width: '48px', height: '48px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <ShieldCheck size={28} />
            </div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#1E2633', letterSpacing: '-0.5px' }}>PathSeparator Pro</h2>
            <p style={{ color: '#66758C', fontSize: '0.9rem', marginTop: '4px' }}>Sign in to access your SEO link inventory</p>
        </div>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', marginBottom: '8px', color: '#1E2633', textTransform: 'uppercase' }}>Email Address</label>
            <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#97A0AF' }} />
                <input 
                  type="email" required placeholder="name@company.com"
                  style={{ width: '100%', padding: '12px 12px 12px 40px', borderRadius: '6px', border: '1px solid #DCE0E5', outline: 'none' }}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
            </div>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', marginBottom: '8px', color: '#1E2633', textTransform: 'uppercase' }}>Password</label>
            <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#97A0AF' }} />
                <input 
                  type="password" required placeholder="••••••••"
                  style={{ width: '100%', padding: '12px 12px 12px 40px', borderRadius: '6px', border: '1px solid #DCE0E5', outline: 'none' }}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                />
            </div>
          </div>
          <button type="submit" className="btn-primary" style={{ height: '48px', width: '100%', marginTop: '10px' }}>
            Enter Workspace <ArrowRight size={18} style={{ marginLeft: '8px' }} />
          </button>
        </form>
        <p style={{ marginTop: '24px', textAlign: 'center', fontSize: '0.9rem', color: '#66758C' }}>
          Don't have an account? <Link to="/register" style={{ color: '#0073F1', fontWeight: '700', textDecoration: 'none' }}>Create Account</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;