import React, { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, RotateCcw, Timer } from 'lucide-react';

const OTP_LENGTH = 6;
const RESEND_COOLDOWN = 60; // seconds
const MAX_ATTEMPTS = 3;
const LOCKOUT_MINUTES = 5;

export default function OTPInput({ email, otp, onVerify, onResend, onBack }) {
  const [digits, setDigits] = useState(Array(OTP_LENGTH).fill(''));
  const [attempts, setAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(null);
  const [countdown, setCountdown] = useState(RESEND_COOLDOWN);
  const [lockCountdown, setLockCountdown] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const inputRefs = useRef([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (countdown <= 0) return;
    const id = setInterval(() => setCountdown(c => c - 1), 1000);
    return () => clearInterval(id);
  }, [countdown]);

  useEffect(() => {
    if (!lockedUntil) return;
    const id = setInterval(() => {
      const remaining = Math.ceil((lockedUntil - Date.now()) / 1000);
      if (remaining <= 0) {
        setLockedUntil(null);
        setAttempts(0);
        setLockCountdown(0);
      } else {
        setLockCountdown(remaining);
      }
    }, 1000);
    return () => clearInterval(id);
  }, [lockedUntil]);

  const isLocked = lockedUntil && Date.now() < lockedUntil;

  const handleChange = useCallback((index, value) => {
    if (!/^\d*$/.test(value)) return; // digits only
    const newDigits = [...digits];
    newDigits[index] = value.slice(-1);
    setDigits(newDigits);
    setError('');

    if (value && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  }, [digits]);

  const handleKeyDown = useCallback((index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (e.key === 'ArrowLeft' && index > 0) inputRefs.current[index - 1]?.focus();
    if (e.key === 'ArrowRight' && index < OTP_LENGTH - 1) inputRefs.current[index + 1]?.focus();
  }, [digits]);

  const handlePaste = useCallback((e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    const newDigits = [...digits];
    for (let i = 0; i < pasted.length; i++) newDigits[i] = pasted[i];
    setDigits(newDigits);
    inputRefs.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
  }, [digits]);

  const handleVerify = useCallback(async () => {
    if (isLocked) return;
    const entered = digits.join('');
    if (entered.length < OTP_LENGTH) {
      setError('Please enter all 6 digits.');
      return;
    }

    if (entered === otp) {
      setSuccess(true);
      setTimeout(() => onVerify(), 600);
    } else {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      const remaining = MAX_ATTEMPTS - newAttempts;

      if (newAttempts >= MAX_ATTEMPTS) {
        setLockedUntil(Date.now() + LOCKOUT_MINUTES * 60 * 1000);
        setError(`Too many wrong attempts. Account locked for ${LOCKOUT_MINUTES} minutes.`);
      } else {
        setError(`Incorrect OTP. ${remaining} attempt${remaining !== 1 ? 's' : ''} remaining.`);
      }
      setDigits(Array(OTP_LENGTH).fill(''));
      inputRefs.current[0]?.focus();
    }
  }, [digits, otp, attempts, isLocked, onVerify]);

  const handleResend = () => {
    if (countdown > 0) return;
    onResend();
    setDigits(Array(OTP_LENGTH).fill(''));
    setCountdown(RESEND_COOLDOWN);
    setError('');
    setAttempts(0);
    inputRefs.current[0]?.focus();
  };

  return (
    <div style={{ width: '100%', textAlign: 'center' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ width: 48, height: 48, background: '#EFF6FF', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', color: '#2563EB' }}>
          <ShieldCheck size={24} />
        </div>
        <h3 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>Verify your email</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
          We sent a code to <span style={{ color: 'var(--accent-secondary)', fontWeight: 500 }}>{email}</span>
        </p>
      </div>

      <motion.div
        style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', margin: '2rem 0' }}
        animate={error && !isLocked ? 'shake' : 'animate'}
        variants={{ shake: { x: [0, -6, 6, -6, 6, 0], transition: { duration: 0.35 } }, animate: { x: 0 } }}
      >
        {digits.map((d, i) => (
          <input
            key={i}
            ref={el => inputRefs.current[i] = el}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={d}
            disabled={isLocked || success}
            onChange={e => handleChange(i, e.target.value)}
            onKeyDown={e => handleKeyDown(i, e)}
            onPaste={i === 0 ? handlePaste : undefined}
            style={{
              width: '42px',
              height: '52px',
              textAlign: 'center',
              fontSize: '1.25rem',
              fontFamily: 'var(--font-mono)',
              fontWeight: 600,
              background: '#fff',
              border: `1px solid ${success ? 'var(--success)' : d ? 'var(--accent-secondary)' : 'var(--border-light)'}`,
              borderRadius: 'var(--radius-md)',
              color: success ? 'var(--success)' : 'var(--text-primary)',
              outline: 'none',
              transition: 'all 0.2s ease',
              cursor: isLocked ? 'not-allowed' : 'text',
              boxShadow: d ? '0 0 0 2px rgba(59, 130, 246, 0.1)' : 'var(--shadow-sm)',
            }}
          />
        ))}
      </motion.div>

      <AnimatePresence mode="wait">
        {error && (
          <motion.div className="error-text" style={{ justifyContent: 'center', marginBottom: '1.5rem' }} initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            ⚠ {isLocked ? `Locked. Try again in ${Math.floor(lockCountdown / 60)}:${String(lockCountdown % 60).padStart(2, '0')}` : error}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        className="btn btn-primary btn-full"
        onClick={handleVerify}
        disabled={isLocked || success || digits.join('').length < OTP_LENGTH}
        style={{ marginBottom: '1rem', height: '44px' }}
      >
        {success ? '✓ Verified!' : 'Verify OTP'}
      </button>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
        <button type="button" onClick={onBack} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 500 }}>
          ← Back
        </button>

        <button
          type="button"
          onClick={handleResend}
          disabled={countdown > 0}
          style={{
            background: 'none', border: 'none', cursor: countdown > 0 ? 'not-allowed' : 'pointer',
            color: countdown > 0 ? 'var(--text-dim)' : 'var(--accent-secondary)',
            fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 500
          }}
        >
          {countdown > 0 ? <><Timer size={14} /> Resend in {countdown}s</> : <><RotateCcw size={14} /> Resend OTP</>}
        </button>
      </div>
    </div>
  );
}
