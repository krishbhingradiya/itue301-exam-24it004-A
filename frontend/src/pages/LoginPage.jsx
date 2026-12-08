import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, Stethoscope, User } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('patient');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleToggleMode = () => {
    setIsRegister((prev) => !prev);
    setError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    if (isRegister && name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }

    if (!EMAIL_PATTERN.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    const session = login({ name, email, role });
    if (session.role === 'doctor') {
      navigate('/doctor');
    } else {
      navigate('/my-appointments');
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
          <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
          <p className="muted-text">
            {isRegister
              ? 'Register to book clinic and video consultations.'
              : 'Sign in to manage your clinic appointments.'}
          </p>
        </div>

        <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            role="tab"
            aria-selected={!isRegister}
            className={`tab-btn ${!isRegister ? 'tab-btn-active' : ''}`}
            onClick={() => {
              setIsRegister(false);
              setError('');
            }}
          >
            Login
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isRegister}
            className={`tab-btn ${isRegister ? 'tab-btn-active' : ''}`}
            onClick={() => {
              setIsRegister(true);
              setError('');
            }}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          {isRegister && (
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
                placeholder="you@example.com"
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

          <div className="form-group">
            <span className="field-label">Account Role (Demo)</span>
            <div className="role-selector">
              <label className={`role-option ${role === 'patient' ? 'role-option-active' : ''}`}>
                <input
                  type="radio"
                  name="role"
                  value="patient"
                  checked={role === 'patient'}
                  onChange={(e) => setRole(e.target.value)}
                />
                <span>Patient</span>
              </label>

              <label className={`role-option ${role === 'doctor' ? 'role-option-active' : ''}`}>
                <input
                  type="radio"
                  name="role"
                  value="doctor"
                  checked={role === 'doctor'}
                  onChange={(e) => setRole(e.target.value)}
                />
                <span>Doctor</span>
              </label>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full">
            {isRegister ? 'Create Account' : 'Sign In to MediSlot'}
          </button>
        </form>

        <p className="auth-footer">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button type="button" className="text-link" onClick={handleToggleMode}>
            {isRegister ? 'Login instead' : 'Register now'}
          </button>
        </p>
      </section>
    </main>
  );
}
