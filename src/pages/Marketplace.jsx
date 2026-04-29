import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Plus, Search, Tag, Filter, X, ShoppingBag, Info, Camera } from 'lucide-react';
import PageWrapper from '../components/layout/PageWrapper';
import ImageUploader from '../components/common/ImageUploader';

export default function Marketplace() {
  const { user } = useAuth();
  const { show } = useToast();
  
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('All');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [newItem, setNewItem] = useState({
    title: '', description: '', price: '', category: 'Electronics', condition: 'Good', type: 'For Sale', images: []
  });

  const categories = ['All', 'Electronics', 'Textbooks', 'Lab Equipment', 'Notes', 'Stationery', 'Other'];

  useEffect(() => {
    fetchItems();
  }, []);

  const openDetails = (item) => {
    setSelectedItem(item);
    setIsDetailsOpen(true);
  };

  const fetchItems = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/marketplace');
      const data = await res.json();
      setItems(data);
    } catch (err) {
      show('Failed to load listings', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePostItem = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('nexus_token');
      const res = await fetch('http://localhost:5000/api/marketplace', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newItem)
      });
      
      if (!res.ok) throw new Error('Failed to create listing');
      
      const created = await res.json();
      setItems([created, ...items]);
      setIsModalOpen(false);
      show('Listing created successfully!', 'success');
      setNewItem({ title: '', description: '', price: '', category: 'Electronics', condition: 'Good', type: 'For Sale' });
    } catch (err) {
      show(err.message, 'error');
    }
  };

  const filteredItems = items.filter(i => {
    const matchesSearch = i.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          i.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = category === 'All' || i.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <PageWrapper>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShoppingCart size={32} color="var(--accent-secondary)" /> Campus Marketplace
            </h1>
            <p style={{ color: 'var(--text-muted)' }}>Buy, sell, or rent items within the KSRCE community.</p>
          </div>
          
          <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
            <Plus size={18} /> Post a Listing
          </button>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
          <div className="input-wrapper" style={{ flex: 1 }}>
            <Search className="input-icon" size={18} />
            <input 
              className="input-field with-icon" 
              placeholder="Search items, textbooks, equipment..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="input-wrapper" style={{ width: '200px' }}>
            <Filter className="input-icon" size={18} />
            <select 
              className="input-field with-icon"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>Loading marketplace...</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
            {filteredItems.length === 0 ? (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
                No listings found matching your criteria.
              </div>
            ) : (
              filteredItems.map(item => (
                <div key={item.id} className="glass-panel" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                  <div style={{ height: '160px', background: '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                    {item.images && item.images.length > 0 ? (
                      <img src={item.images[0]} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <ShoppingBag size={48} color="var(--text-dim)" />
                    )}
                  </div>
                  <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                      <h3 style={{ fontSize: '1.125rem', fontWeight: 600 }}>{item.title}</h3>
                      <span className="badge" style={{ background: '#E1EFFE', color: '#1E429F' }}>{item.type}</span>
                    </div>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.25rem', flex: 1 }}>{item.description}</p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-light)', paddingTop: '1rem' }}>
                      <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>₹{item.price}</div>
                      <button className="btn btn-secondary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }} onClick={() => openDetails(item)}>
                        <Info size={14} /> Details
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Modal - Item Details */}
        <AnimatePresence>
          {isDetailsOpen && selectedItem && (
            <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)' }} onClick={() => setIsDetailsOpen(false)} />
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="glass-panel" style={{ position: 'relative', width: '100%', maxWidth: 600, padding: 0, overflow: 'hidden' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', height: '100%' }}>
                  <div style={{ background: '#F3F4F6', height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {selectedItem.images && selectedItem.images.length > 0 ? (
                      <img src={selectedItem.images[0]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt={selectedItem.title} />
                    ) : (
                      <ShoppingBag size={80} color="var(--text-dim)" />
                    )}
                  </div>
                  <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                      <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{selectedItem.title}</h2>
                      <button onClick={() => setIsDetailsOpen(false)} className="btn btn-ghost" style={{ padding: '0.5rem' }}><X size={20} /></button>
                    </div>
                    
                    <span className="badge" style={{ alignSelf: 'flex-start', background: '#E1EFFE', color: '#1E429F', marginBottom: '1rem' }}>{selectedItem.type}</span>
                    <div style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem' }}>₹{selectedItem.price}</div>
                    
                    <div style={{ flex: 1, marginBottom: '2rem' }}>
                      <div style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Description</div>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', lineHeight: 1.6 }}>{selectedItem.description}</p>
                    </div>

                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                      <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => show(`Contact details for seller requested.`, 'info')}>
                        Contact Seller
                      </button>
                      <button className="btn btn-secondary" style={{ padding: '0.5rem' }} title="Save Item">
                        <Tag size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Modal - Post Listing */}
        <AnimatePresence>
          {isModalOpen && (
            <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)' }}
                onClick={() => setIsModalOpen(false)}
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                className="glass-panel" 
                style={{ position: 'relative', width: '100%', maxWidth: 500, padding: '2rem', maxHeight: '90vh', overflowY: 'auto' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <h2 style={{ fontSize: '1.5rem' }}>Post New Listing</h2>
                  <button onClick={() => setIsModalOpen(false)} className="btn btn-ghost" style={{ padding: '0.5rem' }}><X size={20} /></button>
                </div>

                <form onSubmit={handlePostItem} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <ImageUploader 
                    label="Item Images" 
                    maxImages={3} 
                    onUpload={(imgs) => setNewItem({...newItem, images: imgs})} 
                  />
                  <div>
                    <label className="label">Item Title</label>
                    <input required className="input-field" placeholder="e.g. Mechanical Drafter" value={newItem.title} onChange={e => setNewItem({...newItem, title: e.target.value})} />
                  </div>
                  <div>
                    <label className="label">Description</label>
                    <textarea required className="input-field" style={{ minHeight: '80px', resize: 'vertical' }} placeholder="Tell us more about the item..." value={newItem.description} onChange={e => setNewItem({...newItem, description: e.target.value})} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label className="label">Category</label>
                      <select className="input-field" value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value})}>
                        {categories.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="label">Price (₹)</label>
                      <input required type="number" className="input-field" placeholder="0" value={newItem.price} onChange={e => setNewItem({...newItem, price: e.target.value})} />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label className="label">Condition</label>
                      <select className="input-field" value={newItem.condition} onChange={e => setNewItem({...newItem, condition: e.target.value})}>
                        {['New', 'Like New', 'Good', 'Fair'].map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="label">Listing Type</label>
                      <select className="input-field" value={newItem.type} onChange={e => setNewItem({...newItem, type: e.target.value})}>
                        {['For Sale', 'For Rent', 'Free Giveaway'].map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                  </div>
                  
                  <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem', height: '44px' }}>
                    Post Listing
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
