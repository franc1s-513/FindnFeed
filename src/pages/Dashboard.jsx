import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PageWrapper from '../components/layout/PageWrapper';
import { motion } from 'framer-motion';
import { 
  Coffee, Search, ShoppingCart, 
  ArrowRight, Clock, Tag, HelpCircle 
} from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const stats = [
    { label: 'Orders Today', value: '0', icon: <Coffee size={16} /> },
    { label: 'Items Found', value: '12', icon: <Search size={16} /> },
    { label: 'Active Listings', value: '45', icon: <Tag size={16} /> },
    { label: 'Students Online', value: '128', icon: <HelpCircle size={16} /> },
  ];

  const modules = [
    { 
      id: 'canteen',
      title: 'Campus Canteen', 
      desc: 'Skip the queue. Pre-order your meals in 30 seconds.', 
      icon: <Coffee size={24} />, 
      route: '/canteen',
      badge: 'Live',
      color: 'var(--accent-primary)'
    },
    { 
      id: 'lost-found',
      title: 'Lost & Found', 
      desc: 'Lost something? Report it and help others find theirs.', 
      icon: <Search size={24} />, 
      route: '/lost-found',
      badge: 'Active',
      color: 'var(--success)'
    },
    { 
      id: 'marketplace',
      title: 'Campus Marketplace', 
      desc: 'Buy, sell, or rent items within the KSRCE community.', 
      icon: <ShoppingCart size={24} />, 
      route: '/marketplace',
      badge: 'Popular',
      color: 'var(--accent-secondary)'
    },
  ];

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <PageWrapper>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        {/* Hero Section */}
        <div style={{ marginBottom: '3rem' }}>
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            style={{ fontSize: '2.25rem', marginBottom: '0.5rem', fontWeight: 700 }}
          >
            {greeting()}, {user?.name?.split(' ')[0] || user?.email?.split('@')[0]} 👋
          </motion.h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.125rem' }}>
            Welcome to the NEXUS Smart Campus Hub. What would you like to do today?
          </p>
        </div>

        {/* Stats Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '3rem' }}>
          {stats.map((stat, idx) => (
            <motion.div 
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="glass-panel"
              style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}
            >
              <div style={{ padding: '0.75rem', borderRadius: '10px', background: '#F3F4F6', color: 'var(--text-secondary)' }}>
                {stat.icon}
              </div>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, lineHeight: 1 }}>{stat.value}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{stat.label}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Modules Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem', marginBottom: '4rem' }}>
          {modules.map((m, idx) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + idx * 0.1 }}
              className="glass-panel"
              onClick={() => navigate(m.route)}
              style={{ padding: '2rem', cursor: 'pointer', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}
            >
              <div style={{ 
                position: 'absolute', top: '1.5rem', right: '1.5rem',
                fontSize: '0.625rem', fontWeight: 700, textTransform: 'uppercase',
                padding: '0.25rem 0.5rem', borderRadius: '4px',
                background: `${m.color}15`, color: m.color, border: `1px solid ${m.color}30`
              }}>
                {m.badge}
              </div>

              <div style={{ 
                width: '56px', height: '56px', borderRadius: '14px', 
                background: `${m.color}10`, color: m.color,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: '1.5rem'
              }}>
                {m.icon}
              </div>

              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{m.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9375rem', marginBottom: '2rem', flex: 1, lineHeight: 1.6 }}>
                {m.desc}
              </p>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: m.color, fontWeight: 600, fontSize: '0.875rem' }}>
                Explore Module <ArrowRight size={16} />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Bottom Section: My Activity & Campus Feed */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>My Recent Activity</h2>
            <div className="glass-panel" style={{ padding: '1.5rem', minHeight: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-dim)', fontSize: '0.875rem' }}>
              No recent activity to show.
            </div>
          </div>
          <div>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Campus Feed</h2>
            <div className="glass-panel" style={{ padding: '1.5rem', minHeight: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-dim)', fontSize: '0.875rem' }}>
              No new announcements.
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
