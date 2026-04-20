import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Layout from './components/Layout';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import SetupMatch from './pages/SetupMatch';
import SetupTournament from './pages/SetupTournament';
import MatchDetails from './pages/MatchDetails';
import PlayerProfile from './pages/PlayerProfile';
import Players from './pages/Players';
import MyStats from './pages/MyStats';
import Scorer from './pages/Scorer';
import TournamentDashboard from './pages/TournamentDashboard';
import TournamentFixtures from './pages/TournamentFixtures';
import RecentTournaments from './pages/RecentTournaments';
import Login from './pages/Login';
import { AuthProvider, useAuth } from './context/AuthContext';
import mockTournament from './services/tournamentMock';

function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-white">Loading...</div>;
  }

  return user ? children : <Navigate to="/login" state={{ from: location }} replace />;
}

function RedirectIfAuth({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-white">Loading...</div>;
  }

  return user ? <Navigate to="/dashboard" replace /> : children;
}

function initializeRecentTournaments() {
  if (typeof window === 'undefined') return;

  const existing = JSON.parse(localStorage.getItem('tournaments')) || [];
  if (existing.length === 0) {
    const persistedTournament = {
      ...mockTournament,
      matches: mockTournament.fixtures,
      pointsTable: mockTournament.standings,
    };
    localStorage.setItem('tournaments', JSON.stringify([persistedTournament]));
    localStorage.setItem(`tournament-${mockTournament.id}`, JSON.stringify(persistedTournament));
    return;
  }

  const currentId = mockTournament.id;
  const persistedTournament = existing.find((t) => t.id === currentId);
  if (persistedTournament && !localStorage.getItem(`tournament-${currentId}`)) {
    localStorage.setItem(`tournament-${currentId}`, JSON.stringify({
      ...persistedTournament,
      matches: persistedTournament.matches || persistedTournament.fixtures,
      pointsTable: persistedTournament.pointsTable || persistedTournament.standings,
    }));
  }
}

export default function App() {
  useEffect(() => {
    initializeRecentTournaments();
  }, []);

  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<RedirectIfAuth><Login /></RedirectIfAuth>} />

          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
            <Route path="/setup-match" element={<RequireAuth><SetupMatch /></RequireAuth>} />
            <Route path="/setup-tournament" element={<RequireAuth><SetupTournament /></RequireAuth>} />
            <Route path="/scorer" element={<RequireAuth><Scorer /></RequireAuth>} />
            <Route path="/match/:id" element={<RequireAuth><MatchDetails /></RequireAuth>} />
            <Route path="/players" element={<RequireAuth><Players /></RequireAuth>} />
            <Route path="/my-stats" element={<RequireAuth><MyStats /></RequireAuth>} />
            <Route path="/player/:id" element={<RequireAuth><PlayerProfile /></RequireAuth>} />
            <Route path="/tournaments" element={<RequireAuth><RecentTournaments /></RequireAuth>} />
            <Route path="/tournament/:id" element={<RequireAuth><TournamentDashboard /></RequireAuth>} />
            <Route path="/tournament-dashboard" element={<RequireAuth><TournamentDashboard /></RequireAuth>} />
            <Route path="/tournament/:id/fixtures" element={<RequireAuth><TournamentFixtures /></RequireAuth>} />
            <Route path="/tournament-fixtures" element={<RequireAuth><TournamentFixtures /></RequireAuth>} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
