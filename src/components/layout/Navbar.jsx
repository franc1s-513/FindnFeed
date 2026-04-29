import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Bell, Search, User as UserIcon, Menu, X, LogOut, Settings } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  if (!user) return null;

  const roleColor = user.role === 'admin' ? 'var(--accent-secondary)' : 
                    user.role === 'hod' ? 'var(--warning)' : 'var(--accent-primary)';

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Canteen', path: '/canteen' },
    { name: 'Lost & Found', path: '/lost-found' },
    { name: 'Marketplace', path: '/marketplace' },
  ];

  return (
    <>
      <nav style={{
        height: '64px',
        position: 'fixed',
        top: 0, left: 0, right: 0,
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border-light)',
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <Link to="/dashboard" style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
            NEXUS
          </Link>
          
          <div style={{ display: 'none', gap: '1.5rem', '@media (min-width: 768px)': { display: 'flex' } }} className="desktop-nav">
            {navLinks.map(link => (
              <Link 
                key={link.name} 
                to={link.path}
                style={{
                  color: location.pathname === link.path ? 'var(--text-primary)' : 'var(--text-muted)',
                  fontWeight: location.pathname === link.path ? 600 : 500,
                  fontSize: '0.875rem'
                }}
              >
                {link.name}
              </Link>
            ))}
            {user.role === 'admin' && (
              <Link to="/admin" style={{ color: 'var(--text-muted)', fontWeight: 500, fontSize: '0.875rem' }}>Admin Panel</Link>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button className="btn btn-ghost" style={{ padding: '0.5rem', borderRadius: '50%' }}>
            <Search size={18} />
          </button>
          
          <button className="btn btn-ghost" style={{ padding: '0.5rem', borderRadius: '50%', position: 'relative' }}>
            <Bell size={18} />
            <span style={{ position: 'absolute', top: '2px', right: '4px', width: '8px', height: '8px', borderRadius: '50%', background: 'var(--error)' }} />
          </button>

          <div style={{ position: 'relative' }}>
            <button 
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              style={{
                width: '36px', height: '36px',
                borderRadius: '50%',
                border: `2px solid ${roleColor}`,
                background: 'var(--bg-primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer',
                fontWeight: 600, fontSize: '0.875rem',
                color: roleColor
              }}
            >
              {user.name ? user.name[0].toUpperCase() : <UserIcon size={16} />}
            </button>

            <AnimatePresence>
              {isProfileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="glass-panel"
                  style={{
                    position: 'absolute', top: '100%', right: 0, marginTop: '0.5rem',
                    width: '200px', padding: '0.5rem', zIndex: 101,
                    display: 'flex', flexDirection: 'column', gap: '0.25rem'
                  }}
                >
                  <div style={{ padding: '0.5rem', borderBottom: '1px solid var(--border-light)', marginBottom: '0.25rem' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{user.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.email}</div>
                  </div>
                  <Link to="/profile" className="btn btn-ghost" style={{ justifyContent: 'flex-start', padding: '0.5rem', fontSize: '0.875rem' }} onClick={() => setIsProfileOpen(false)}>
                    <UserIcon size={16} /> Profile
                  </Link>
                  <Link to="/settings" className="btn btn-ghost" style={{ justifyContent: 'flex-start', padding: '0.5rem', fontSize: '0.875rem' }} onClick={() => setIsProfileOpen(false)}>
                    <Settings size={16} /> Settings
                  </Link>
                  <button onClick={logout} className="btn btn-ghost" style={{ justifyContent: 'flex-start', padding: '0.5rem', fontSize: '0.875rem', color: 'var(--error)' }}>
                    <LogOut size={16} /> Logout
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </nav>
      
      {/* Spacer so content doesn't hide under fixed navbar */}
      <div style={{ height: '64px' }} />
      
      {/* Basic Mobile nav CSS workaround since inline media queries don't work */}
      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
        }
      `}</style>
    </>
  );
}
