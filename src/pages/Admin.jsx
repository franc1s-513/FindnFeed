import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PageWrapper from '../components/layout/PageWrapper';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell 
} from 'recharts';
import { 
  Users, ShoppingBag, Search, TrendingUp, 
  ChevronRight, AlertCircle, CheckCircle2 
} from 'lucide-react';

const data = [
  { name: 'Mon', sales: 400, lost: 24, users: 240 },
  { name: 'Tue', sales: 300, lost: 13, users: 198 },
  { name: 'Wed', sales: 200, lost: 98, users: 210 },
  { name: 'Thu', sales: 278, lost: 39, users: 308 },
  { name: 'Fri', sales: 189, lost: 48, users: 480 },
  { name: 'Sat', sales: 239, lost: 38, users: 380 },
  { name: 'Sun', sales: 349, lost: 43, users: 430 },
];

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

export default function Admin() {
  const { user } = useAuth();

  if (!user || (user.role !== 'admin' && user.role !== 'hod')) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <PageWrapper>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ marginBottom: '2.5rem' }}>
          <h1 style={{ fontSize: '1.875rem', fontWeight: 700, marginBottom: '0.5rem' }}>Campus Analytics Hub</h1>
          <p style={{ color: 'var(--text-muted)' }}>Overview of campus activities, user growth, and service performance.</p>
        </div>

        {/* Top Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
          {[
            { label: 'Total Users', value: '2,845', icon: <Users size={20} />, trend: '+12%', color: '#3B82F6' },
            { label: 'Canteen Revenue', value: '₹42,390', icon: <TrendingUp size={20} />, trend: '+8%', color: '#10B981' },
            { label: 'Lost Items', value: '84', icon: <Search size={20} />, trend: '-5%', color: '#EF4444' },
            { label: 'Marketplace Active', value: '156', icon: <ShoppingBag size={20} />, trend: '+18%', color: '#F59E0B' },
          ].map((stat, i) => (
            <div key={i} className="glass-panel" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ padding: '0.5rem', borderRadius: '8px', background: `${stat.color}15`, color: stat.color }}>{stat.icon}</div>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: stat.trend.startsWith('+') ? '#10B981' : '#EF4444' }}>{stat.trend}</span>
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.25rem' }}>{stat.value}</div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Charts Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
          <div className="glass-panel" style={{ padding: '2rem', height: '400px', display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ fontSize: '1.125rem', marginBottom: '1.5rem' }}>Service Engagement (Weekly)</h3>
            <div style={{ flex: 1, width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} />
                  <Tooltip cursor={{ fill: '#F3F4F6' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                  <Bar dataKey="sales" fill="#3B82F6" radius={[4, 4, 0, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '2rem', height: '400px', display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ fontSize: '1.125rem', marginBottom: '1.5rem' }}>User Growth Trend</h3>
            <div style={{ flex: 1, width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                  <Line type="monotone" dataKey="users" stroke="#10B981" strokeWidth={3} dot={{ fill: '#10B981', r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Alerts & Pending Actions */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.125rem', marginBottom: '1.5rem' }}>Critical Alerts & Pending Approvals</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[
              { type: 'alert', msg: 'Multiple "Lost Wallet" reports in Main Canteen. Potential theft risk.', time: '2h ago', icon: <AlertCircle color="#EF4444" /> },
              { type: 'pending', msg: '5 New Marketplace listings awaiting HOD verification.', time: '4h ago', icon: <Clock color="#F59E0B" /> },
              { type: 'success', msg: 'Daily system backup completed successfully.', time: '12h ago', icon: <CheckCircle2 color="#10B981" /> },
            ].map((alert, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', borderRadius: '10px', background: '#F9FAFB', border: '1px solid var(--border-light)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  {alert.icon}
                  <div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{alert.msg}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{alert.time}</div>
                  </div>
                </div>
                <button className="btn btn-ghost" style={{ padding: '0.5rem' }}><ChevronRight size={18} /></button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
