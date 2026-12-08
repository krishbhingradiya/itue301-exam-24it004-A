import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, Phone, Stethoscope, User } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { apiRequest } from '../utils/api';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\d{10}$/;

export default function LoginPage() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [loginType, setLoginType] = useState('patient');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (registerMode) => {
    setIsRegister(registerMode);
    setError('');
    setSuccessMessage('');
  };

  const handleSelectLoginType = (type) => {
    setLoginType(type);
    setError('');
    setSuccessMessage('');
  };

  const handleAutofillPatient = () => {
    setIsRegister(false);
    setLoginType('patient');
    setEmail('patient@medislot.com');
    setPassword('Patient@123');
    setError('');
    setSuccessMessage('');
  };

  const handleAutofillDoctor = () => {
    setIsRegister(false);
    setLoginType('doctor');
    setEmail('doctor@medislot.com');
    setPassword('Doctor@123');
    setError('');
    setSuccessMessage('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccessMessage('');

    const trimmedEmail = email.trim();

    if (isRegister) {
      if (name.trim().length < 2) {
        setError('Please enter your full name (at least 2 characters).');
        return;
      }

      if (!EMAIL_PATTERN.test(trimmedEmail)) {
        setError('Please enter a valid email address.');
        return;
      }

      if (!PHONE_PATTERN.test(phone.trim())) {
        setError('Please enter a valid 10-digit phone number.');
        return;
      }

      if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }

      try {
        setSubmitting(true);
        await apiRequest('/auth/register', {
          method: 'POST',
          body: {
            name: name.trim(),
            email: trimmedEmail,
            phone: phone.trim(),
            password,
          },
        });

        setIsRegister(false);
        setLoginType('patient');
        setName('');
        setPhone('');
        setPassword('');
        setSuccessMessage('Registration successful! Please sign in with your email and password.');
      } catch (err) {
        setError(err.message || 'Registration failed. Please try again.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!trimmedEmail || !password) {
      setError('Please enter both email and password.');
      return;
    }

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    try {
      setSubmitting(true);
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email: trimmedEmail, password },
      });

      const actualRole = data.user?.role;
      if (loginType === 'doctor' && actualRole !== 'doctor') {
        setError('This account is registered as a patient. Please switch to Patient Login.');
        return;
      }

      if (loginType === 'patient' && actualRole !== 'patient') {
        setError('This account is registered as a doctor. Please switch to Doctor Login.');
        return;
      }

      const session = login(data.user, data.token);
      if (session.role === 'doctor') {
        navigate('/doctor', { replace: true });
      } else {
        navigate('/my-appointments', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Sign in failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-header">
          <div className="brand-pill">
            <Stethoscope size={18} aria-hidden="true" />
            <span>MediSlot</span>
          </div>
          <p className="brand-tagline">Your Health, Your Time.</p>
          <h1>
            {isRegister
              ? 'Patient Registration'
              : loginType === 'doctor'
                ? 'Doctor Sign In'
                : 'Patient Sign In'}
          </h1>
          <p className="muted-text">
            {isRegister
              ? 'Create a patient account to book clinic and video consultations.'
              : loginType === 'doctor'
                ? 'Access your clinic schedule and manage patient consultations.'
                : 'Sign in to book appointments and view your medical schedule.'}
          </p>
        </div>

        <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            role="tab"
            aria-selected={!isRegister}
            className={`tab-btn ${!isRegister ? 'tab-btn-active' : ''}`}
            onClick={() => switchMode(false)}
          >
            Login
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isRegister}
            className={`tab-btn ${isRegister ? 'tab-btn-active' : ''}`}
            onClick={() => switchMode(true)}
          >
            Register
          </button>
        </div>

        {!isRegister && (
          <div className="login-type-grid" role="group" aria-label="Account login type">
            <button
              type="button"
              className={`login-type-btn ${loginType === 'patient' ? 'login-type-btn-active' : ''}`}
              onClick={() => handleSelectLoginType('patient')}
            >
              <User size={18} aria-hidden="true" />
              <span>Patient Login</span>
            </button>

            <button
              type="button"
              className={`login-type-btn ${loginType === 'doctor' ? 'login-type-btn-active' : ''}`}
              onClick={() => handleSelectLoginType('doctor')}
            >
              <Stethoscope size={18} aria-hidden="true" />
              <span>Doctor Login</span>
            </button>
          </div>
        )}

        {successMessage && (
          <div className="alert alert-success" role="status">
            {successMessage}
          </div>
        )}

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          {isRegister && (
            <>
              <div className="form-group">
                <label htmlFor="full-name">Full Name</label>
                <div className="input-wrapper">
                  <User size={17} className="input-icon" aria-hidden="true" />
                  <input
                    id="full-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    autoComplete="name"
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone Number (10 digits)</label>
                <div className="input-wrapper">
                  <Phone size={17} className="input-icon" aria-hidden="true" />
                  <input
                    id="phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="9876543210"
                    autoComplete="tel"
                  />
                </div>
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-wrapper">
              <Mail size={17} className="input-icon" aria-hidden="true" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  !isRegister && loginType === 'doctor'
                    ? 'doctor@medislot.com'
                    : 'you@example.com'
                }
                autoComplete="email"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-wrapper">
              <Lock size={17} className="input-icon" aria-hidden="true" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                autoComplete={isRegister ? 'new-password' : 'current-password'}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            {submitting
              ? isRegister
                ? 'Creating Account…'
                : 'Signing In…'
              : isRegister
                ? 'Create Patient Account'
                : loginType === 'doctor'
                  ? 'Sign In as Doctor'
                  : 'Sign In as Patient'}
          </button>
        </form>

        {!isRegister && (
          <div className="demo-autofill-box">
            <span className="demo-autofill-label">Quick Demo Autofill</span>
            <div className="demo-autofill-actions">
              <button
                type="button"
                className={`btn btn-sm ${
                  loginType === 'patient' ? 'btn-outline demo-btn-highlighted' : 'btn-outline'
                }`}
                onClick={handleAutofillPatient}
              >
                Demo Patient – Autofill
              </button>
              <button
                type="button"
                className={`btn btn-sm ${
                  loginType === 'doctor' ? 'btn-outline demo-btn-highlighted' : 'btn-outline'
                }`}
                onClick={handleAutofillDoctor}
              >
                Demo Doctor – Autofill
              </button>
            </div>
          </div>
        )}

        <p className="auth-footer">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            type="button"
            className="text-link"
            onClick={() => switchMode(!isRegister)}
          >
            {isRegister ? 'Login instead' : 'Register now'}
          </button>
        </p>
      </section>
    </main>
  );
}
