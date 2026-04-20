import { Link, useLocation } from 'react-router-dom';
import { Activity, LayoutDashboard, Users, Trophy, BarChart3 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const location = useLocation();
  const path = location.pathname;
  const { user, signOut } = useAuth();

  const isActive = (route) => {
    if (route === '/' && path === '/') return true;
    if (route !== '/' && path.startsWith(route)) return true;
    return false;
  };

  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between py-1">
        
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group flex-shrink-0">
          <div className="bg-accent-blue p-1.5 rounded-lg group-hover:shadow-glow-blue transition-all">
             <Activity className="w-4 sm:w-5 h-4 sm:h-5 text-white" />
          </div>
          <span className="font-display font-bold text-lg sm:text-xl tracking-wide text-white">CricPulse</span>
        </Link>
        
        {/* Navigation */}
        <nav className="hidden md:flex items-center gap-5">
          <Link to="/" className={`nav-link flex items-center gap-2 ${isActive('/') && path === '/' ? 'nav-link-active' : ''}`}>
             Home
          </Link>
          <Link to="/dashboard" className={`nav-link flex items-center gap-2 ${isActive('/dashboard') ? 'nav-link-active' : ''}`}>
             <LayoutDashboard className="w-4 h-4" /> Dashboard
          </Link>
          <Link to="/players" className={`nav-link flex items-center gap-2 ${isActive('/player') ? 'nav-link-active' : ''}`}>
             <Users className="w-4 h-4" /> Players
          </Link>
          <Link to="/my-stats" className={`nav-link flex items-center gap-2 ${isActive('/my-stats') ? 'nav-link-active' : ''}`}>
             <BarChart3 className="w-4 h-4" /> My Stats
          </Link>
          <Link to="/setup-tournament" className={`nav-link flex items-center gap-2 ${isActive('/setup-tournament') ? 'nav-link-active' : ''}`}>
             <Trophy className="w-4 h-4" /> Tournament
          </Link>
        </nav>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <div className="hidden xs:flex sm:flex items-center gap-2 rounded-full bg-surface border border-border hover:border-accent-blue transition px-2 sm:px-3 py-1 sm:py-2 text-text-secondary text-xs sm:text-sm truncate">
                <span className="truncate">{user.displayName || user.email}</span>
              </div>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await signOut();
                  } catch (error) {
                    console.error('Logout failed:', error);
                  }
                }}
                className="btn-secondary text-xs sm:text-sm px-2 sm:px-3 py-1 sm:py-1.5 truncate"
              >
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="btn-primary text-sm px-3 py-1.5">
              Login
            </Link>
          )}
        </div>

      </div>
    </header>
  );
}
