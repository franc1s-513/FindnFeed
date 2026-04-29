import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, MapPin, Calendar, CheckCircle, AlertTriangle, HelpCircle, X, Camera } from 'lucide-react';
import PageWrapper from '../components/layout/PageWrapper';
import ImageUploader from '../components/common/ImageUploader';

export default function LostFound() {
  const { user } = useAuth();
  const { show } = useToast();
  
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('lost'); // 'lost' or 'found'
  const [searchTerm, setSearchTerm] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newItem, setNewItem] = useState({
    title: '', description: '', location: '', date: new Date().toISOString().split('T')[0], type: 'lost', category: 'Other', images: []
  });

  const categories = ['Electronics', 'ID Card', 'Ornaments', 'Bag', 'Books/Stationery', 'Clothing', 'Other'];

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/lostfound');
      const data = await res.json();
      setItems(data);
    } catch (err) {
      show('Failed to load items', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleReportItem = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('nexus_token');
      const res = await fetch('http://localhost:3001/api/lostfound', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newItem)
      });
      
      if (!res.ok) throw new Error('Failed to report item');
      
      const created = await res.json();
      setItems([created, ...items]);
      setIsModalOpen(false);
      show(`Item reported as ${newItem.type}!`, 'success');
      
      // Simulate Smart Match
      if (newItem.type === 'lost') {
        const potentialMatches = items.filter(i => i.type === 'found' && i.category === newItem.category);
        if (potentialMatches.length > 0) {
          show(`Smart Match: ${potentialMatches.length} similar item(s) found! Check the board.`, 'info', 10000);
        }
      }

      setNewItem({ title: '', description: '', location: '', date: new Date().toISOString().split('T')[0], type: 'lost', category: 'Other', images: [] });
    } catch (err) {
      show(err.message, 'error');
    }
  };

  const handleClaim = async (id) => {
    try {
      const token = localStorage.getItem('nexus_token');
      const res = await fetch(`http://localhost:3001/api/lostfound/${id}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: 'claimed' })
      });
      
      if (!res.ok) throw new Error('Failed to update status');
      
      setItems(items.map(i => i.id === id ? { ...i, status: 'claimed' } : i));
      show('Claim request submitted! Please visit the HOD office for verification.', 'success');
    } catch (err) {
      show(err.message, 'error');
    }
  };

  const filteredItems = items.filter(i => {
    const matchesSearch = i.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          i.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          i.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = i.type === activeTab;
    return matchesSearch && matchesType;
  });

  return (
    <PageWrapper>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Search size={32} color="var(--accent-secondary)" /> Lost & Found
            </h1>
            <p style={{ color: 'var(--text-muted)' }}>Report missing items or help others find theirs.</p>
          </div>
          
          <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
            <Plus size={18} /> Report Item
          </button>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
          <div className="input-wrapper" style={{ flex: 1 }}>
            <Search className="input-icon" size={18} />
            <input 
              className="input-field with-icon" 
              placeholder="Search items, locations..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div style={{ display: 'flex', background: '#F3F4F6', borderRadius: 'var(--radius-md)', padding: '0.25rem' }}>
            <button
              className={`btn ${activeTab === 'lost' ? 'btn-secondary' : 'btn-ghost'}`}
              style={{ background: activeTab === 'lost' ? '#fff' : 'transparent', boxShadow: activeTab === 'lost' ? 'var(--shadow-sm)' : 'none' }}
              onClick={() => setActiveTab('lost')}
            >
              Lost Items
            </button>
            <button
              className={`btn ${activeTab === 'found' ? 'btn-secondary' : 'btn-ghost'}`}
              style={{ background: activeTab === 'found' ? '#fff' : 'transparent', boxShadow: activeTab === 'found' ? 'var(--shadow-sm)' : 'none' }}
              onClick={() => setActiveTab('found')}
            >
              Found Items
            </button>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>Loading items...</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {filteredItems.length === 0 ? (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
                No items found for this category.
              </div>
            ) : (
              filteredItems.map(item => (
                <div key={item.id} className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div style={{ 
                      padding: '0.4rem 0.8rem', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, 
                      background: item.type === 'lost' ? '#FEE2E2' : '#D1FAE5', 
                      color: item.type === 'lost' ? '#B91C1C' : '#047857' 
                    }}>
                      {item.type.toUpperCase()}
                    </div>
                    {item.status === 'claimed' && (
                      <span className="badge" style={{ background: '#F3F4F6', color: 'var(--text-muted)' }}>RESOLVED</span>
                    )}
                  </div>

                  {item.images && item.images.length > 0 ? (
                    <img src={item.images[0]} alt={item.title} style={{ width: '100%', height: '160px', objectFit: 'cover', borderRadius: '8px', marginBottom: '1rem' }} />
                  ) : (
                    <div style={{ width: '100%', height: '160px', background: '#F3F4F6', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-dim)', marginBottom: '1rem' }}>
                      <HelpCircle size={48} />
                    </div>
                  )}

                  <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '0.5rem' }}>{item.title}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem', flex: 1 }}>{item.description}</p>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><MapPin size={14} /> {item.location}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Calendar size={14} /> {new Date(item.date).toLocaleDateString()}</div>
                  </div>

                  {item.status !== 'claimed' && (
                    <button 
                      className={`btn ${item.type === 'lost' ? 'btn-secondary' : 'btn-primary'}`} 
                      onClick={() => handleClaim(item.id)}
                    >
                      {item.type === 'lost' ? 'I found this' : 'This is mine'}
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Modal */}
        <AnimatePresence>
          {isModalOpen && (
            <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)' }} onClick={() => setIsModalOpen(false)} />
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="glass-panel" style={{ position: 'relative', width: '100%', maxWidth: 500, padding: '2rem', maxHeight: '90vh', overflowY: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <h2 style={{ fontSize: '1.5rem' }}>Report Item</h2>
                  <button onClick={() => setIsModalOpen(false)} className="btn btn-ghost" style={{ padding: '0.5rem' }}><X size={20} /></button>
                </div>

                <form onSubmit={handleReportItem} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <ImageUploader label="Capture/Upload Image" maxImages={1} onUpload={(imgs) => setNewItem({...newItem, images: imgs})} />
                  
                  <div>
                    <label className="label">Item Title</label>
                    <input required className="input-field" placeholder="e.g. Blue Water Bottle" value={newItem.title} onChange={e => setNewItem({...newItem, title: e.target.value})} />
                  </div>
                  <div>
                    <label className="label">Description</label>
                    <textarea required className="input-field" style={{ minHeight: '80px' }} placeholder="Distinctive features, brand, etc." value={newItem.description} onChange={e => setNewItem({...newItem, description: e.target.value})} />
                  </div>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label className="label">Type</label>
                      <select className="input-field" value={newItem.type} onChange={e => setNewItem({...newItem, type: e.target.value})}>
                        <option value="lost">Lost</option>
                        <option value="found">Found</option>
                      </select>
                    </div>
                    <div>
                      <label className="label">Category</label>
                      <select className="input-field" value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value})}>
                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label className="label">Location</label>
                      <input required className="input-field" placeholder="e.g. Main Library" value={newItem.location} onChange={e => setNewItem({...newItem, location: e.target.value})} />
                    </div>
                    <div>
                      <label className="label">Date</label>
                      <input required type="date" className="input-field" value={newItem.date} onChange={e => setNewItem({...newItem, date: e.target.value})} />
                    </div>
                  </div>
                  
                  <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem', height: '44px' }}>
                    Report Item
                  </button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </PageWrapper>
  );
}
