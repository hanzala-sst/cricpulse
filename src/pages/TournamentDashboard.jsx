import { useLocation, useNavigate, Link, useParams } from 'react-router-dom';
import { ChevronRight, Trophy, Users, Calendar, BarChart3 } from 'lucide-react';
import { generateRoundRobinFixtures, calculateTotalMatches } from '../services/fixtureGenerator';
import { initializeStandings, calculateStandings } from '../services/standingsEngine';
import PointsTable from '../components/PointsTable';
import AddPlayerModal from '../components/AddPlayerModal';
import TournamentStats from '../components/TournamentStats';
import mockTournament from '../services/tournamentMock';
import { getPersistedTournament, persistTournament } from '../services/tournamentStorage';
import { useAuth } from '../context/AuthContext';
import { useEffect, useState } from 'react';


export default function TournamentDashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams();
  const { user } = useAuth();

  const tournaments = JSON.parse(localStorage.getItem('tournaments')) || [];
  const persistedTournament = params.id ? getPersistedTournament(params.id) : null;
  const initialTournament =
    location.state?.tournament ||
    persistedTournament ||
    tournaments.find((t) => t.id === params.id) ||
    tournaments[0] ||
    mockTournament ||
    null;

  const [currentTournament, setCurrentTournament] = useState(initialTournament);
  const [activeView, setActiveView] = useState('fixtures');
  const [showAddPlayerModal, setShowAddPlayerModal] = useState(false);
  const [selectedTeamForPlayer, setSelectedTeamForPlayer] = useState(null);

  const deriveTournamentStatus = (tournamentData) => {
    if (!tournamentData || !Array.isArray(tournamentData.teams)) return 'setup';
    const allTeamsReady = tournamentData.teams.every(
      (team) => Array.isArray(team.players) && team.players.length >= 11,
    );
    const fixtures = tournamentData.fixtures || [];
    const hasFixtures = fixtures.length > 0;
    const allCompleted = hasFixtures && fixtures.every((match) => match.status === 'completed');

    if (allCompleted) return 'completed';
    if (hasFixtures) return 'live';
    if (allTeamsReady) return 'ready';
    return 'setup';
  };

  useEffect(() => {
    if (!currentTournament) return;
    const status = deriveTournamentStatus(currentTournament);
    const normalizedTournament = {
      ...currentTournament,
      status,
      matches: currentTournament.fixtures || currentTournament.matches || [],
      pointsTable: currentTournament.standings || currentTournament.pointsTable || [],
    };

    if (status !== currentTournament.status) {
      setCurrentTournament(normalizedTournament);
    } else {
      persistTournament(normalizedTournament);
    }
  }, [currentTournament]);

  // Safety fallback if tournament cannot be resolved
  if (!currentTournament) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-red-500 text-lg font-semibold">No tournament data found</p>
        </div>
      </div>
    );
  }

  const fixtures = currentTournament.fixtures || currentTournament.matches || [];
  const standings = currentTournament.standings || currentTournament.pointsTable || [];
  const totalMatches = currentTournament.teams ? calculateTotalMatches(currentTournament.teams.length) : 0;

  const allTeamsHavePlayers = currentTournament.teams?.every((team) => Array.isArray(team.players) && team.players.length >= 11);
  const canGenerateFixtures = allTeamsHavePlayers && currentTournament.teams?.length >= 4 && fixtures.length === 0;
  const playersNeeded = currentTournament.teams?.reduce((count, team) => count + Math.max(0, 11 - (team.players?.length || 0)), 0) || 0;

  const upcomingMatches = fixtures.filter((m) => m.status === 'upcoming');
  const completedMatches = fixtures.filter((m) => m.status === 'completed');
  const inProgressMatches = fixtures.filter((m) => m.status === 'in-progress');

  const handleOpenFixtures = () => {
    if (currentTournament?.id) {
      navigate(`/tournament/${currentTournament.id}/fixtures`, { state: { tournament: currentTournament } });
    } else {
      navigate('/tournament-fixtures', { state: { tournament: currentTournament } });
    }
  };

  const handleAddPlayers = (teamId) => {
    const team = currentTournament.teams.find((t) => t.id === teamId);
    setSelectedTeamForPlayer(team);
    setShowAddPlayerModal(true);
  };

  const handleAddPlayer = (newPlayer) => {
    setCurrentTournament((prev) => {
      if (!prev) return prev;

      const duplicate = prev.teams.some((team) =>
        (team.players || []).some((player) => {
          if (newPlayer.userId && player.userId) {
            return player.userId === newPlayer.userId;
          }
          if (!newPlayer.userId && !player.userId) {
            return player.name.trim().toLowerCase() === newPlayer.name.trim().toLowerCase();
          }
          return false;
        }),
      );

      if (duplicate) {
        alert('This player is already assigned to another team');
        return prev;
      }

      const teams = prev.teams.map((team) => {
        if (team.id !== selectedTeamForPlayer.id) return team;
        return {
          ...team,
          players: [...(team.players || []), newPlayer],
        };
      });
      const updated = { ...prev, teams };
      persistTournament(updated);
      return updated;
    });
  };

  const handleGenerateFixtures = () => {
    if (!canGenerateFixtures) return;
    const fixtures = generateRoundRobinFixtures(currentTournament.teams);
    const standings = initializeStandings(currentTournament.teams);
    setCurrentTournament({
      ...currentTournament,
      fixtures,
      standings,
      status: 'live',
    });
    persistTournament({
      ...currentTournament,
      fixtures,
      standings,
      status: 'live',
    });
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-sm font-medium text-text-secondary">
        <Link to="/dashboard" className="hover:text-white transition-colors">
          Dashboard
        </Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-accent-blue">{currentTournament.name}</span>
      </div>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Trophy className="w-8 h-8 text-accent-blue" />
            <p className="text-sm uppercase tracking-widest text-accent-blue font-bold">Tournament</p>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-display font-bold text-white truncate md:truncate-none">{currentTournament.name}</h1>
          <p className="text-xs sm:text-sm md:text-base text-text-secondary mt-2 max-w-2xl">Manage fixtures, monitor match progress, and track standings from one central screen.</p>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-xs sm:text-sm uppercase tracking-widest text-text-muted font-bold mb-1">Status</p>
          <span className="inline-block rounded-full bg-accent-blue/10 text-accent-blue px-3 sm:px-4 py-1 sm:py-2 text-xs sm:text-sm font-bold uppercase tracking-widest">
            {currentTournament.status}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="card border border-border p-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setActiveView('fixtures')}
                className={`flex items-center gap-2 px-4 py-2 rounded-full font-semibold transition ${
                  activeView === 'fixtures' ? 'bg-accent-blue text-background' : 'bg-surface text-text-secondary hover:bg-surfaceHover'
                }`}
              >
                <Calendar className="w-4 h-4" />
                Fixtures
              </button>
              <button
                onClick={() => setActiveView('standings')}
                className={`flex items-center gap-2 px-4 py-2 rounded-full font-semibold transition ${
                  activeView === 'standings' ? 'bg-accent-blue text-background' : 'bg-surface text-text-secondary hover:bg-surfaceHover'
                }`}
              >
                <Trophy className="w-4 h-4" />
                Points Table
              </button>
              <button
                onClick={() => setActiveView('stats')}
                className={`flex items-center gap-2 px-4 py-2 rounded-full font-semibold transition ${
                  activeView === 'stats' ? 'bg-accent-blue text-background' : 'bg-surface text-text-secondary hover:bg-surfaceHover'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                Stats
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleOpenFixtures}
                className="px-4 py-2 bg-surface text-white rounded-full border border-border hover:border-accent-blue/50 transition"
              >
                Open full fixtures
              </button>
            </div>
          </div>

          {activeView === 'fixtures' ? (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-3xl border border-border bg-background p-5">
                  <p className="text-xs uppercase tracking-widest text-text-muted font-bold mb-2">Upcoming</p>
                  <p className="text-3xl font-bold text-accent-blue">{upcomingMatches.length}</p>
                </div>
                <div className="rounded-3xl border border-border bg-background p-5">
                  <p className="text-xs uppercase tracking-widest text-text-muted font-bold mb-2">In Progress</p>
                  <p className="text-3xl font-bold text-perf-orange">{inProgressMatches.length}</p>
                </div>
                <div className="rounded-3xl border border-border bg-background p-5">
                  <p className="text-xs uppercase tracking-widest text-text-muted font-bold mb-2">Completed</p>
                  <p className="text-3xl font-bold text-perf-green">{completedMatches.length}</p>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <section className="rounded-3xl border border-border bg-background p-6">
                  <h2 className="text-lg font-bold text-white mb-4">Upcoming Matches</h2>
                  {upcomingMatches.length > 0 ? (
                    <div className="space-y-3">
                      {upcomingMatches.map((match) => (
                        <div key={match.id} className="rounded-2xl border border-border p-4 bg-surfaceHover">
                          <div className="flex items-center justify-between gap-4">
                            <div>
                              <p className="font-semibold text-white">{match.teamA.name} vs {match.teamB.name}</p>
                              <p className="text-xs text-text-muted mt-1">Match ID: {match.id}</p>
                            </div>
                            <span className="inline-flex items-center rounded-full bg-accent-blue/10 px-3 py-1 text-xs font-semibold text-accent-blue">Upcoming</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-text-secondary">No upcoming matches available yet.</p>
                  )}
                </section>

                <section className="rounded-3xl border border-border bg-background p-6">
                  <h2 className="text-lg font-bold text-white mb-4">Completed Matches</h2>
                  {completedMatches.length > 0 ? (
                    <div className="space-y-3">
                      {completedMatches.map((match) => (
                        <div key={match.id} className="rounded-2xl border border-border p-4 bg-surfaceHover">
                          <div className="flex items-center justify-between gap-4">
                            <div>
                              <p className="font-semibold text-white">{match.teamA.name} vs {match.teamB.name}</p>
                              <p className="text-xs text-text-muted mt-1">
                                {match.result?.type === 'tie'
                                  ? 'Match tied'
                                  : `${match.result?.winner === 'A' ? match.teamA.name : match.teamB.name} won by ${match.result?.margin} ${match.result?.type === 'runs' ? 'runs' : 'wickets'}`}
                              </p>
                            </div>
                            <span className="inline-flex items-center rounded-full bg-perf-green/10 px-3 py-1 text-xs font-semibold text-perf-green">Completed</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-text-secondary">No completed matches yet.</p>
                  )}
                </section>
              </div>
            </div>
          ) : activeView === 'standings' ? (
            <div className="rounded-3xl border border-border bg-background p-6">
              <PointsTable standings={standings} />
            </div>
          ) : activeView === 'stats' ? (
            <div className="rounded-3xl border border-border bg-background p-6">
              <TournamentStats tournament={currentTournament} />
            </div>
          ) : null}
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          <section className="card border border-border">
            <div className="bg-surfaceHover px-5 py-4 border-b border-border">
              <h3 className="font-bold text-white">Tournament Info</h3>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <p className="text-xs text-text-muted uppercase tracking-widest font-bold mb-1">Created</p>
                <p className="font-semibold text-white">{new Date(currentTournament.createdAt).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-xs text-text-muted uppercase tracking-widest font-bold mb-1">Total Teams</p>
                <p className="font-semibold text-white text-xl">{currentTournament.teams.length}</p>
              </div>
              <div>
                <p className="text-xs text-text-muted uppercase tracking-widest font-bold mb-1">Total Matches</p>
                <p className="font-semibold text-white text-xl">{totalMatches}</p>
              </div>
              <div>
                <p className="text-xs text-text-muted uppercase tracking-widest font-bold mb-1">Fixtures Generated</p>
                <p className="font-semibold text-white text-xl">{fixtures.length}</p>
              </div>
              <div>
                <p className="text-xs text-text-muted uppercase tracking-widest font-bold mb-1">Matches Completed</p>
                <p className="font-semibold text-accent-blue text-xl">{completedMatches.length}</p>
              </div>
              <div>
                <p className="text-xs text-text-muted uppercase tracking-widest font-bold mb-1">Matches Remaining</p>
                <p className="font-semibold text-perf-orange text-xl">{upcomingMatches.length}</p>
              </div>
            </div>
          </section>

          <section className="card border border-border p-5 space-y-4">
            <div className="bg-surfaceHover px-5 py-4 border-b border-border">
              <h3 className="font-bold text-white">Team Setup</h3>
            </div>
            <div className="space-y-3">
              {currentTournament.teams.map((team) => (
                <div key={team.id} className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-background p-4">
                  <div>
                    <p className="font-semibold text-white">{team.name}</p>
                    <p className="text-xs text-text-secondary">{(team.players?.length || 0)}/11 players</p>
                  </div>
                  <button
                    onClick={() => handleAddPlayers(team.id)}
                    className="rounded-full px-4 py-2 text-sm font-semibold transition bg-accent-blue text-background hover:bg-accent-blue/90"
                  >
                    {team.players?.length >= 11 ? 'Add More' : 'Add Player'}
                  </button>
                </div>
              ))}
            </div>
            <div className="rounded-3xl bg-background p-4 text-sm text-text-secondary">
              {allTeamsHavePlayers ? (
                <p>All teams have enough players. Generate fixtures to begin the tournament.</p>
              ) : (
                <p>Add players for every team before fixtures can be created. {playersNeeded} player{playersNeeded === 1 ? '' : 's'} needed.</p>
              )}
            </div>
          </section>

          <section className="card border border-border p-5 space-y-3">
            <button
              onClick={handleGenerateFixtures}
              disabled={!canGenerateFixtures}
              className="w-full px-4 py-3 bg-accent-blue text-white font-bold rounded-lg hover:bg-accent-blue/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Generate Fixtures
            </button>
            <button
              onClick={handleOpenFixtures}
              className="w-full px-4 py-3 bg-surface text-white font-bold rounded-lg border border-border hover:border-accent-blue/50 transition-colors"
            >
              View Full Fixtures
            </button>
            <button
              onClick={() => setActiveView('standings')}
              className="w-full px-4 py-3 bg-surface text-white font-bold rounded-lg border border-border hover:border-accent-blue/50 transition-colors"
            >
              View Points Table
            </button>
          </section>
        </div>
      </div>

      {showAddPlayerModal && selectedTeamForPlayer && (
        <AddPlayerModal
          team={selectedTeamForPlayer}
          tournament={currentTournament}
          onAdd={handleAddPlayer}
          onClose={() => {
            setShowAddPlayerModal(false);
            setSelectedTeamForPlayer(null);
          }}
          currentUser={user}
        />
      )}
    </div>
  );
}
