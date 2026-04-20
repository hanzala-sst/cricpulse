import { useLocation, useNavigate, Link, useParams } from 'react-router-dom';
import { ChevronRight, Calendar, Play } from 'lucide-react';
import { getPersistedTournament, persistTournament } from '../services/tournamentStorage';
import mockTournament from '../services/tournamentMock';

export default function TournamentFixtures() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams();

  const tournaments = JSON.parse(localStorage.getItem('tournaments')) || [];
  const tournament =
    location.state?.tournament ||
    tournaments.find((t) => t.id === params.id) ||
    tournaments[0] ||
    mockTournament ||
    null;

  if (!tournament) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-red-500 text-lg font-semibold">No tournament data found</p>
        </div>
      </div>
    );
  }

  const fixtures = tournament?.fixtures || tournament?.matches || [];

  const upcomingMatches = fixtures.filter(m => m.status === 'upcoming');
  const completedMatches = fixtures.filter(m => m.status === 'completed');
  const inProgressMatches = fixtures.filter(m => m.status === 'in-progress');

  const handleStartMatch = (match) => {
    const tournamentData = getPersistedTournament(tournament.id) || tournament;
    const teamA = tournamentData.teams.find((team) => team.id === match.teamA.id);
    const teamB = tournamentData.teams.find((team) => team.id === match.teamB.id);

    if (!teamA || !teamB || !teamA.players?.length || !teamB.players?.length) {
      alert('Both teams must have players assigned before starting the match.');
      return;
    }

    const updatedTournament = {
      ...tournamentData,
      fixtures: tournamentData.fixtures.map((fixture) =>
        fixture.id === match.id ? { ...fixture, status: 'in-progress' } : fixture,
      ),
      status: 'live',
    };

    persistTournament(updatedTournament);

    navigate('/scorer', {
      state: {
        teamA: { name: teamA.name, players: teamA.players },
        teamB: { name: teamB.name, players: teamB.players },
        overs: 20,
        battingFirst: 'A',
        tournamentMatch: {
          matchId: match.id,
          tournamentId: tournament.id,
          tournamentName: tournament.name,
        },
      },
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
        <Link
          to={tournament?.id ? `/tournament/${tournament.id}` : '/tournament-dashboard'}
          state={{ tournament }}
          className="hover:text-white transition-colors"
        >
          {tournament.name}
        </Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-accent-blue">Fixtures</span>
      </div>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:gap-6">
        <div>
          <div className="flex items-center gap-2 sm:gap-3 mb-2">
            <Calendar className="w-6 sm:w-8 h-6 sm:h-8 text-accent-blue flex-shrink-0" />
            <p className="text-xs sm:text-sm uppercase tracking-widest text-accent-blue font-bold">Fixtures</p>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-display font-bold text-white truncate md:truncate-none">{tournament.name}</h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-2">{fixtures.length} total matches</p>
        </div>
      </div>

      {/* Match Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
        <div className="card border border-border p-3 sm:p-4">
          <p className="text-xs text-text-muted uppercase tracking-widest font-bold mb-2">Upcoming</p>
          <p className="text-2xl sm:text-3xl font-bold text-accent-blue">{upcomingMatches.length}</p>
        </div>
        <div className="card border border-border p-3 sm:p-4">
          <p className="text-xs text-text-muted uppercase tracking-widest font-bold mb-2">In Progress</p>
          <p className="text-2xl sm:text-3xl font-bold text-perf-orange">{inProgressMatches.length}</p>
        </div>
        <div className="card border border-border p-3 sm:p-4">
          <p className="text-xs text-text-muted uppercase tracking-widest font-bold mb-2">Completed</p>
          <p className="text-2xl sm:text-3xl font-bold text-perf-green">{completedMatches.length}</p>
        </div>
      </div>

      {/* Fixtures List */}
      <div className="space-y-6">
        {upcomingMatches.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Upcoming Matches</h2>
            <div className="space-y-3">
              {upcomingMatches.map((match) => (
                <MatchCard key={match.id} match={match} tournament={tournament} onStartMatch={handleStartMatch} />
              ))}
            </div>
          </section>
        )}

        {inProgressMatches.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">In Progress</h2>
            <div className="space-y-3">
              {inProgressMatches.map((match) => (
                <MatchCard key={match.id} match={match} tournament={tournament} />
              ))}
            </div>
          </section>
        )}

        {completedMatches.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Completed Matches</h2>
            <div className="space-y-3">
              {completedMatches.map((match) => (
                <MatchCard key={match.id} match={match} tournament={tournament} />
              ))}
            </div>
          </section>
        )}

        {fixtures.length === 0 && (
          <div className="text-center py-12 rounded-2xl border border-border bg-background">
            <Calendar className="w-12 h-12 text-text-muted mx-auto mb-3" />
            <p className="text-lg font-semibold text-white mb-2">Generate fixtures to start tournament</p>
            <p className="text-text-secondary mb-4">Assign players to all teams and create match fixtures from the dashboard.</p>
            <button
              onClick={() => navigate(`/tournament/${tournament.id}`, { state: { tournament } })}
              className="px-5 py-3 bg-accent-blue text-white rounded-full font-bold hover:bg-accent-blue/90 transition"
            >
              Back to tournament
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function MatchCard({ match, tournament, onStartMatch }) {
  const statusColor = {
    upcoming: 'text-accent-blue',
    'in-progress': 'text-perf-orange',
    completed: 'text-perf-green',
  };

  const statusBg = {
    upcoming: 'bg-accent-blue/10',
    'in-progress': 'bg-perf-orange/10',
    completed: 'bg-perf-green/10',
  };

  return (
    <div className="card border border-border p-4 sm:p-6 hover:border-accent-blue/40 transition-colors">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-6">
        {/* Match Info */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-3 sm:mb-4">
            <span className={`inline-block rounded-full ${statusBg[match.status]} ${statusColor[match.status]} text-xs uppercase font-bold px-2 sm:px-3 py-1 tracking-widest flex-shrink-0`}>
              {match.status === 'in-progress' ? 'Live' : match.status}
            </span>
            {match.result && (
              <span className="text-xs bg-perf-green/10 text-perf-green font-bold px-2 py-1 rounded truncate">
                {match.result.type === 'runs'
                  ? `${match.result.winner === 'A' ? match.teamA.name : match.teamB.name} by ${match.result.margin} runs`
                  : `${match.result.winner === 'A' ? match.teamA.name : match.teamB.name} by ${match.result.margin} wickets`}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-4 md:gap-6">
            {/* Team A */}
            <div className="text-center sm:text-left">
              <p className="font-bold text-white text-sm sm:text-base truncate">{match.teamA.name}</p>
              <p className="text-xs text-text-muted uppercase tracking-widest mt-1">Team A</p>
            </div>

            {/* VS */}
            <div className="hidden sm:flex items-center justify-center">
              <div className="text-text-muted font-bold text-xs sm:text-sm">vs</div>
            </div>

            {/* Team B */}
            <div className="text-center sm:text-right">
              <p className="font-bold text-white text-sm sm:text-base truncate">{match.teamB.name}</p>
              <p className="text-xs text-text-muted uppercase tracking-widest mt-1">Team B</p>
            </div>
          </div>
        </div>

        {/* Action */}
        {match.status === 'upcoming' && (
          <button
            onClick={() => onStartMatch(match)}
            className="w-full md:w-auto px-4 sm:px-6 py-2 sm:py-3 bg-accent-blue text-white font-bold rounded-lg hover:bg-accent-blue/90 transition-colors flex items-center justify-center gap-2 text-sm sm:text-base flex-shrink-0 mt-3 md:mt-0"
          >
            <Play className="w-4 h-4" />
            Start Match
          </button>
        )}

        {match.status === 'in-progress' && (
          <button className="w-full md:w-auto px-4 sm:px-6 py-2 sm:py-3 bg-perf-orange text-white font-bold rounded-lg hover:bg-perf-orange/90 transition-colors flex items-center justify-center gap-2 text-sm sm:text-base flex-shrink-0 mt-3 md:mt-0">
            <Play className="w-4 h-4" />
            Continue
          </button>
        )}

        {match.status === 'completed' && (
          <button className="w-full md:w-auto px-4 sm:px-6 py-2 sm:py-3 bg-surface border border-border text-white font-bold rounded-lg hover:border-accent-blue/50 transition-colors text-sm sm:text-base flex-shrink-0 mt-3 md:mt-0\">
            View Details
          </button>
        )}
      </div>
    </div>
  );
}
