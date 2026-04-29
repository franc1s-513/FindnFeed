import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Coffee, ShoppingCart, Plus, Minus, Clock, Utensils, X, CheckCircle } from 'lucide-react';
import PageWrapper from '../components/layout/PageWrapper';
import { QRCodeCanvas } from 'qrcode.react';
import TimeSlotPicker from '../components/canteen/TimeSlotPicker';

export default function Canteen() {
  const { user } = useAuth();
  const { show } = useToast();
  
  const [menu, setMenu] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('menu');
  const [cart, setCart] = useState({});
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [pickupTime, setPickupTime] = useState(new Date(new Date().getTime() + 45 * 60000));

  useEffect(() => {
    fetchCanteenData();
  }, []);

  const fetchCanteenData = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/canteen');
      const data = await res.json();
      setMenu(data.menu);
      setOrders(data.orders);
    } catch (err) {
      show('Failed to load canteen data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const updateCart = (item, delta) => {
    setCart(prev => {
      const updated = { ...prev };
      if (updated[item.id]) {
        updated[item.id].quantity += delta;
        if (updated[item.id].quantity <= 0) delete updated[item.id];
      } else if (delta > 0) {
        updated[item.id] = { ...item, quantity: 1 };
      }
      return updated;
    });
  };

  const cartItems = Object.values(cart);
  const cartTotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const cartItemCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const handlePlaceOrder = async () => {
    try {
      const token = localStorage.getItem('nexus_token');
      const res = await fetch('http://localhost:3001/api/canteen/order', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          items: cartItems,
          total: cartTotal,
          pickupTime: pickupTime.toISOString()
        })
      });
      
      if (!res.ok) throw new Error('Failed to place order');
      
      const newOrder = await res.json();
      setOrders([newOrder, ...orders]);
      setCart({});
      setIsCartOpen(false);
      show('Order placed successfully!', 'success');
      setActiveTab('orders');
    } catch (err) {
      show(err.message, 'error');
    }
  };

  return (
    <PageWrapper>
      <div style={{ maxWidth: 1000, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Coffee size={32} color="var(--accent-secondary)" /> Campus Canteen
            </h1>
            <p style={{ color: 'var(--text-muted)' }}>Skip the queue. Pre-order your meals and pick them up hot.</p>
          </div>
          
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ display: 'flex', background: '#F3F4F6', borderRadius: 'var(--radius-md)', padding: '0.25rem' }}>
              <button
                className={`btn ${activeTab === 'menu' ? 'btn-secondary' : 'btn-ghost'}`}
                style={{ background: activeTab === 'menu' ? '#fff' : 'transparent', boxShadow: activeTab === 'menu' ? 'var(--shadow-sm)' : 'none' }}
                onClick={() => setActiveTab('menu')}
              >
                Menu
              </button>
              <button
                className={`btn ${activeTab === 'orders' ? 'btn-secondary' : 'btn-ghost'}`}
                style={{ background: activeTab === 'orders' ? '#fff' : 'transparent', boxShadow: activeTab === 'orders' ? 'var(--shadow-sm)' : 'none' }}
                onClick={() => setActiveTab('orders')}
              >
                My Orders {orders.length > 0 && `(${orders.length})`}
              </button>
            </div>
            
            {activeTab === 'menu' && (
              <button className="btn btn-primary" onClick={() => setIsCartOpen(true)} style={{ position: 'relative' }}>
                <ShoppingCart size={18} /> Cart
                {cartItemCount > 0 && (
                  <span style={{ position: 'absolute', top: -8, right: -8, background: 'var(--error)', color: '#fff', fontSize: '0.75rem', fontWeight: 'bold', width: 20, height: 20, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {cartItemCount}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>Loading canteen data...</div>
        ) : activeTab === 'menu' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
            {menu.map(item => (
              <div key={item.id} className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontSize: '2rem' }}>{item.emoji || '🍱'}</span>
                    <div>
                      <h3 style={{ fontSize: '1.125rem', fontWeight: 600 }}>{item.name}</h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}><Clock size={12} /> {item.prepTime} min</span>
                        <span style={{ color: item.isVeg ? '#10B981' : '#EF4444' }}>● {item.isVeg ? 'Veg' : 'Non-Veg'}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem' }}>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>₹{item.price}</div>
                  
                  {cart[item.id] ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: '#F3F4F6', borderRadius: 'var(--radius-full)', padding: '0.25rem' }}>
                      <button onClick={() => updateCart(item, -1)} style={{ width: 28, height: 28, borderRadius: '50%', border: 'none', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-sm)' }}><Minus size={14} /></button>
                      <span style={{ fontWeight: 600, width: '1ch', textAlign: 'center' }}>{cart[item.id].quantity}</span>
                      <button onClick={() => updateCart(item, 1)} style={{ width: 28, height: 28, borderRadius: '50%', border: 'none', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-sm)' }}><Plus size={14} /></button>
                    </div>
                  ) : (
                    <button className="btn btn-secondary btn-sm" onClick={() => updateCart(item, 1)}>
                      Add to Cart
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {orders.length === 0 ? (
              <div className="glass-panel" style={{ textAlign: 'center', padding: '4rem' }}>
                <div style={{ width: 64, height: 64, background: '#F3F4F6', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', color: 'var(--text-dim)' }}>
                  <Utensils size={32} />
                </div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>No orders yet</h3>
                <p style={{ color: 'var(--text-muted)' }}>Go to the menu to place your first pre-order.</p>
                <button className="btn btn-primary" style={{ marginTop: '1.5rem' }} onClick={() => setActiveTab('menu')}>View Menu</button>
              </div>
            ) : (
              orders.map(order => (
                <div key={order.id} className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-light)', paddingBottom: '1rem' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '1.125rem' }}>Order #{order.id.split('-')[1]}</div>
                      <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Placed at {new Date(order.placedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span className="badge" style={{ 
                        background: order.status === 'Ready' ? '#DEF7EC' : order.status === 'Placed' ? '#E1EFFE' : '#FEF3C7', 
                        color: order.status === 'Ready' ? '#03543F' : order.status === 'Placed' ? '#1E429F' : '#92400E' 
                      }}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: order.status === 'Ready' ? '1fr 140px' : '1fr', gap: '2rem' }}>
                    <div>
                      {order.items.map((item, idx) => (
                        <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9375rem', marginBottom: '0.5rem' }}>
                          <span>{item.quantity}x {item.name}</span>
                          <span style={{ color: 'var(--text-muted)' }}>₹{item.price * item.quantity}</span>
                        </div>
                      ))}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-light)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                          <Clock size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '0.25rem' }} />
                          Pickup around {new Date(order.pickupTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </div>
                        <div style={{ fontWeight: 700, fontSize: '1.125rem' }}>Total: ₹{order.total}</div>
                      </div>
                    </div>

                    {order.status === 'Ready' && (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ background: '#fff', padding: '8px', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                          <QRCodeCanvas value={`ORDER-${order.id}`} size={120} />
                        </div>
                        <span style={{ fontSize: '0.625rem', color: 'var(--text-dim)', textAlign: 'center', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Show at counter</span>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Cart Sidebar */}
        <AnimatePresence>
          {isCartOpen && (
            <>
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 100 }}
                onClick={() => setIsCartOpen(false)}
              />
              <motion.div
                initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                style={{ position: 'fixed', top: 0, right: 0, bottom: 0, width: '100%', maxWidth: 400, background: 'var(--bg-surface)', zIndex: 101, display: 'flex', flexDirection: 'column', boxShadow: 'var(--shadow-lg)', borderLeft: '1px solid var(--border-light)' }}
              >
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><ShoppingCart size={20} /> Your Cart</h2>
                  <button onClick={() => setIsCartOpen(false)} className="btn btn-ghost" style={{ padding: '0.5rem' }}><X size={20} /></button>
                </div>
                
                <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
                  {cartItemCount === 0 ? (
                    <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>Your cart is empty.</div>
                  ) : (
                    <>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                        {cartItems.map(item => (
                          <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '1rem', borderBottom: '1px solid var(--border-light)' }}>
                            <div>
                              <div style={{ fontWeight: 600 }}>{item.name}</div>
                              <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>₹{item.price} each</div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: '#F3F4F6', borderRadius: 'var(--radius-full)', padding: '0.25rem' }}>
                              <button onClick={() => updateCart(item, -1)} style={{ width: 28, height: 28, borderRadius: '50%', border: 'none', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-sm)' }}><Minus size={14} /></button>
                              <span style={{ fontWeight: 600, width: '1ch', textAlign: 'center' }}>{item.quantity}</span>
                              <button onClick={() => updateCart(item, 1)} style={{ width: 28, height: 28, borderRadius: '50%', border: 'none', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-sm)' }}><Plus size={14} /></button>
                            </div>
                          </div>
                        ))}
                      </div>

                      <TimeSlotPicker selectedTime={pickupTime} onSelect={setPickupTime} />
                    </>
                  )}
                </div>
                
                {cartItemCount > 0 && (
                  <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border-light)', background: '#F9FAFB' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '1.125rem', fontWeight: 600 }}>
                      <span>Total to Pay:</span>
                      <span>₹{cartTotal}</span>
                    </div>
                    <button className="btn btn-primary btn-full" style={{ width: '100%', height: '48px', fontSize: '1.05rem' }} onClick={handlePlaceOrder}>
                      Place Order
                    </button>
                    <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.75rem' }}>Payment collected at pickup counter.</p>
                  </div>
                )}
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </PageWrapper>
  );
}
