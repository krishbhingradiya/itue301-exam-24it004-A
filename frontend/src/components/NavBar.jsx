import { useContext, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  CalendarPlus,
  ClipboardList,
  LogIn,
  LogOut,
  Menu,
  Stethoscope,
  UserCheck,
  X,
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

export default function NavBar() {
  const { user, token, role, logout } = useContext(AuthContext);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const closeMobileMenu = () => setMobileMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMobileMenu();
    navigate('/');
  };

  const getNavLinkClass = ({ isActive }) =>
    isActive ? 'nav-link nav-link-active' : 'nav-link';

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? '/my-appointments' : '/'} className="navbar-brand" onClick={closeMobileMenu}>
          <span className="brand-icon">
            <Stethoscope size={20} aria-hidden="true" />
          </span>
          <span className="brand-text">
            <strong>MediSlot</strong>
            <small>Your Health, Your Time.</small>
          </span>
        </Link>

        <button
          type="button"
          className="mobile-toggle"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav className={`nav-menu ${mobileMenuOpen ? 'nav-menu-open' : ''}`} aria-label="Main navigation">
          <div className="nav-links">
            <NavLink to="/book" className={getNavLinkClass} onClick={closeMobileMenu}>
              <CalendarPlus size={17} aria-hidden="true" />
              <span>Book Appointment</span>
            </NavLink>

            <NavLink to="/my-appointments" className={getNavLinkClass} onClick={closeMobileMenu}>
              <ClipboardList size={17} aria-hidden="true" />
              <span>My Appointments</span>
            </NavLink>

            <NavLink to="/doctor" className={getNavLinkClass} onClick={closeMobileMenu}>
              <UserCheck size={17} aria-hidden="true" />
              <span>Doctor Panel</span>
            </NavLink>
          </div>

          <div className="nav-auth">
            {token && user ? (
              <>
                <span className="user-pill">
                  <span className="user-name">{user.name}</span>
                  <span className="role-tag">{role}</span>
                </span>
                <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                  <LogOut size={16} aria-hidden="true" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <NavLink to="/" className={getNavLinkClass} onClick={closeMobileMenu}>
                <LogIn size={17} aria-hidden="true" />
                <span>Login</span>
              </NavLink>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
