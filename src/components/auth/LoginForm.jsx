import React, { useState } from 'react';
import { Mail, Lock, LogIn, UserPlus, User as UserIcon, BookOpen, GraduationCap, MapPin, Hash } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const DOMAIN = '@ksrce.ac.in';

export default function LoginForm({ onSubmit, isLoading }) {
  const [isLogin, setIsLogin] = useState(true);
  
  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('CSE');
  const [year, setYear] = useState('1st');
  const [rollNumber, setRollNumber] = useState('');
  const [residentType, setResidentType] = useState('Day Scholar');
  const [remember, setRemember] = useState(false);
  
  // Validation State
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const validateEmail = (val) => {
    setEmail(val);
    if (!val) {
      setEmailError('Email is required');
    } else if (!val.endsWith(DOMAIN)) {
      setEmailError(`Must be a valid ${DOMAIN} email`);
    } else {
      setEmailError('');
    }
  };

  const validatePassword = (val) => {
    setPassword(val);
    if (!val) {
      setPasswordError('Password is required');
    } else if (val.length < 8) {
      setPasswordError('Password must be at least 8 characters');
    } else {
      setPasswordError('');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    validateEmail(email);
    validatePassword(password);
    
    if (email && email.endsWith(DOMAIN) && password && password.length >= 8) {
      if (isLogin) {
        onSubmit({ email, password, remember, mode: 'login' });
      } else {
        onSubmit({ 
          email, password, name, department, year, rollNumber, residentType, mode: 'signup' 
        });
      }
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', textAlign: 'center' }}>
        {isLogin ? 'Sign in to your account' : 'Create a new account'}
      </h2>

      {/* Toggle between Login and Signup */}
      <div style={{ display: 'flex', background: '#F3F4F6', borderRadius: 'var(--radius-md)', padding: '0.25rem', marginBottom: '1.5rem' }}>
        <button
          type="button"
          onClick={() => setIsLogin(true)}
          style={{
            flex: 1, padding: '0.5rem', border: 'none', borderRadius: 'var(--radius-sm)',
            background: isLogin ? '#fff' : 'transparent',
            boxShadow: isLogin ? 'var(--shadow-sm)' : 'none',
            color: isLogin ? 'var(--text-primary)' : 'var(--text-muted)',
            fontWeight: 500, cursor: 'pointer', transition: 'all 0.2s ease'
          }}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => setIsLogin(false)}
          style={{
            flex: 1, padding: '0.5rem', border: 'none', borderRadius: 'var(--radius-sm)',
            background: !isLogin ? '#fff' : 'transparent',
            boxShadow: !isLogin ? 'var(--shadow-sm)' : 'none',
            color: !isLogin ? 'var(--text-primary)' : 'var(--text-muted)',
            fontWeight: 500, cursor: 'pointer', transition: 'all 0.2s ease'
          }}
        >
          Register
        </button>
      </div>

      <AnimatePresence mode="popLayout">
        {!isLogin && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{ marginBottom: '1.25rem' }}>
              <label className="label">Full Name</label>
              <div className="input-wrapper">
                <UserIcon className="input-icon" size={18} />
                <input required type="text" className="input-field with-icon" placeholder="John Doe" value={name} onChange={e => setName(e.target.value)} disabled={isLoading} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
              <div>
                <label className="label">Department</label>
                <div className="input-wrapper">
                  <BookOpen className="input-icon" size={18} />
                  <select className="input-field with-icon" value={department} onChange={e => setDepartment(e.target.value)} disabled={isLoading}>
                    {['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT', 'AIDS'].map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="label">Year of Study</label>
                <div className="input-wrapper">
                  <GraduationCap className="input-icon" size={18} />
                  <select className="input-field with-icon" value={year} onChange={e => setYear(e.target.value)} disabled={isLoading}>
                    {['1st', '2nd', '3rd', '4th'].map(y => (
                      <option key={y} value={y}>{y} Year</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
              <div>
                <label className="label">Roll Number</label>
                <div className="input-wrapper">
                  <Hash className="input-icon" size={18} />
                  <input required type="text" className="input-field with-icon" placeholder="e.g. 21CS101" value={rollNumber} onChange={e => setRollNumber(e.target.value)} disabled={isLoading} />
                </div>
              </div>
              <div>
                <label className="label">Resident Type</label>
                <div className="input-wrapper">
                  <MapPin className="input-icon" size={18} />
                  <select className="input-field with-icon" value={residentType} onChange={e => setResidentType(e.target.value)} disabled={isLoading}>
                    <option value="Day Scholar">Day Scholar</option>
                    <option value="Hostel">Hostel</option>
                  </select>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div style={{ marginBottom: '1.25rem' }}>
        <label className="label" htmlFor="email">College Email</label>
        <div className="input-wrapper">
          <Mail className="input-icon" size={18} />
          <input
            id="email"
            type="email"
            className={`input-field with-icon ${emailError ? 'error' : ''}`}
            placeholder={`student${DOMAIN}`}
            value={email}
            onChange={(e) => validateEmail(e.target.value)}
            disabled={isLoading}
            required
          />
        </div>
        <AnimatePresence>
          {emailError && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ color: 'var(--error)', fontSize: '0.75rem', marginTop: '0.25rem' }}>
              {emailError}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <label className="label" htmlFor="password">Password</label>
        <div className="input-wrapper">
          <Lock className="input-icon" size={18} />
          <input
            id="password"
            type="password"
            className={`input-field with-icon ${passwordError ? 'error' : ''}`}
            placeholder="Min 8 chars, 1 uppercase..."
            value={password}
            onChange={(e) => validatePassword(e.target.value)}
            disabled={isLoading}
            required
          />
        </div>
        <AnimatePresence>
          {passwordError && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ color: 'var(--error)', fontSize: '0.75rem', marginTop: '0.25rem' }}>
              {passwordError}
            </motion.div>
          )}
        </AnimatePresence>
        
        {!isLogin && password && (
          <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.25rem' }}>
            <div style={{ flex: 1, height: '4px', borderRadius: '2px', background: password.length > 3 ? 'var(--warning)' : 'var(--border-light)' }} />
            <div style={{ flex: 1, height: '4px', borderRadius: '2px', background: password.length > 5 ? 'var(--warning)' : 'var(--border-light)' }} />
            <div style={{ flex: 1, height: '4px', borderRadius: '2px', background: password.length >= 8 ? 'var(--success)' : 'var(--border-light)' }} />
            <div style={{ flex: 1, height: '4px', borderRadius: '2px', background: password.length > 10 && /[A-Z]/.test(password) && /[0-9]/.test(password) ? 'var(--success)' : 'var(--border-light)' }} />
          </div>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            disabled={isLoading}
            style={{ width: '1rem', height: '1rem', accentColor: 'var(--accent-primary)' }}
          />
          <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Remember me</span>
        </label>

        {isLogin && (
          <a href="#" onClick={(e) => e.preventDefault()} style={{ fontSize: '0.875rem' }}>
            Forgot password?
          </a>
        )}
      </div>

      <button type="submit" className="btn btn-primary" style={{ width: '100%', height: '44px' }} disabled={isLoading || !!emailError || !!passwordError}>
        {isLoading ? (
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span className="spinner" style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
            Processing...
          </span>
        ) : isLogin ? (
          <><LogIn size={18} /> Sign In</>
        ) : (
          <><UserPlus size={18} /> Create Account</>
        )}
      </button>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes spin { to { transform: rotate(360deg); } }
        .input-field.error { border-color: var(--error); }
      `}} />
    </form>
  );
}
