import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LoginForm from '../components/auth/LoginForm';
import OTPInput from '../components/auth/OTPInput';

function generateOTP() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function NexusLogo() {
  return (
    <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
      <div style={{
        width: 48, height: 48, margin: '0 auto 1rem',
        background: 'var(--accent-primary)',
        borderRadius: '12px',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: '#fff', fontSize: '1.5rem', fontWeight: 'bold'
      }}>
        N
      </div>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.025em' }}>
        Welcome to NEXUS
      </h1>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
        Smart Campus Hub for KSRCE
      </p>
    </div>
  );
}

const STEPS = { LOGIN: 'login', OTP: 'otp' };

export default function Login() {
  const { login } = useAuth();
  const { show } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(STEPS.LOGIN);
  const [isLoading, setIsLoading] = useState(false);
  const [pendingCreds, setPendingCreds] = useState(null);
  const [currentOTP, setCurrentOTP] = useState('');

  const handleLoginSubmit = useCallback(async (formData) => {
    setIsLoading(true);
    
    const { email, password, mode, ...extraData } = formData;
    
    // Attempt backend login first to verify/register
    const result = await login(email, password, mode, extraData);
    setIsLoading(false);
    
    if (result.error) {
      return { error: result.error };
    }

    const otp = generateOTP();
    setCurrentOTP(otp);
    setPendingCreds(formData);

    show(`OTP sent to ${formData.email} — code: ${otp}`, 'info', 12000);
    setStep(STEPS.OTP);
    return {};
  }, [login, show]);

  const handleOTPVerify = useCallback(() => {
    const { email } = pendingCreds;
    show(`Welcome back, ${email.split('@')[0]}!`, 'success');
    navigate('/dashboard');
  }, [pendingCreds, show, navigate]);

  const handleResendOTP = useCallback(() => {
    const otp = generateOTP();
    setCurrentOTP(otp);
    show(`New OTP sent to ${pendingCreds.email} — code: ${otp}`, 'info', 12000);
  }, [pendingCreds, show]);

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem',
      backgroundColor: 'var(--bg-primary)'
    }}>
      <div className="grid-bg" />

      <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 400 }}>
        <NexusLogo />

        <motion.div
          className="glass-panel"
          style={{ padding: '2rem' }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <AnimatePresence mode="wait">
            {step === STEPS.LOGIN && (
              <motion.div key="login" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <LoginForm onSubmit={handleLoginSubmit} isLoading={isLoading} />
              </motion.div>
            )}
            {step === STEPS.OTP && (
              <motion.div key="otp" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <OTPInput
                  email={pendingCreds?.email}
                  otp={currentOTP}
                  onVerify={handleOTPVerify}
                  onResend={handleResendOTP}
                  onBack={() => setStep(STEPS.LOGIN)}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <p style={{ textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.75rem', marginTop: '1.5rem' }}>
          By logging in, you agree to the Campus Terms of Service.
        </p>
      </div>
    </div>
  );
}
