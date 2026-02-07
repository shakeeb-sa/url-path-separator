import React from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { LogOut, User, Link as LinkIcon, Database } from 'lucide-react';
import { Link } from 'react-router-dom';

const Header = () => {
  const { user, logout, token } = useAuth();

  return (
    <header style={{ 
      background: 'rgba(255, 255, 255, 0.8)', 
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      borderBottom: '1px solid var(--border)', 
      height: '64px',
      display: 'flex',
      alignItems: 'center',
      position: 'sticky',
      top: 0,
      zIndex: 1000
    }}>
      <div className="main-content" style={{ padding: '0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 auto', height: '100%', width: '100%' }}>
        
        {/* Logo Area */}
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ 
            background: 'var(--ah-blue)', color: 'white', 
            width: '36px', height: '36px', borderRadius: '8px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(0, 115, 241, 0.2)'
          }}>
            <LinkIcon size={20} />
          </div>
          <span style={{ fontWeight: 800, fontSize: '20px', color: 'var(--ah-dark)', letterSpacing: '-0.8px' }}>
            Path<span style={{ color: 'var(--ah-blue)' }}>Separator</span>
          </span>
        </Link>
        
        {/* Actions Area */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          {token ? (
            <>
              {/* Database Sync Badge */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--success)', fontSize: '12px', fontWeight: '700' }}>
                <Database size={14} /> <span>Cloud Synced</span>
              </div>

              {/* User Pill */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#F1F5F9', padding: '4px 12px 4px 4px', borderRadius: '50px', border: '1px solid var(--border)' }}>
                 <div style={{ width: '28px', height: '28px', background: 'var(--ah-blue)', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 'bold' }}>
                    {user?.username?.charAt(0).toUpperCase()}
                 </div>
                 <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--ah-dark)' }}>{user?.username}</span>
              </div>

              <button onClick={logout} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: '600' }}>
                <LogOut size={16} /> Exit
              </button>
            </>
          ) : (
             <div style={{ display: 'flex', gap: '15px' }}>
                <Link to="/login" style={{ textDecoration: 'none', color: 'var(--text-muted)', fontSize: '14px', fontWeight: '600' }}>Login</Link>
                <Link to="/register" className="btn-primary" style={{ textDecoration: 'none', height: '36px', padding: '0 16px', fontSize: '13px' }}>Join Free</Link>
             </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;