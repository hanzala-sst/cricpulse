import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Trophy } from 'lucide-react';

export default function RecentTournaments() {
  const navigate = useNavigate();
  const [tournaments, setTournaments] = useState([]);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('tournaments')) || [];
    setTournaments(stored);
  }, []);

  const handleOpenTournament = (tournament) => {
    navigate(`/tournament/${tournament.id}`, { state: { tournament } });
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 mb-6">
        <Trophy className="w-8 sm:w-10 h-8 sm:h-10 text-accent-blue flex-shrink-0" />
        <div>
          <p className="text-xs sm:text-sm uppercase tracking-widest text-accent-blue font-bold">Recent Tournaments</p>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-display font-bold text-white">Your latest tournament summaries</h1>
        </div>
      </div>

      {tournaments.length === 0 ? (
        <div className="rounded-3xl border border-border bg-background p-12 text-center">
          <p className="text-xl font-semibold text-white mb-3">No tournaments available</p>
          <p className="text-text-secondary">Create a new tournament or refresh the page after loading sample data.</p>
          <Link to="/" className="btn-primary mt-6 inline-block">
            Go back home
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {tournaments.map((tournament) => {
            const matchCount = tournament.matches?.length ?? tournament.fixtures?.length ?? 0;
            const teamCount = tournament.teams?.length ?? 0;

            return (
              <button
                type="button"
                key={tournament.id}
                onClick={() => handleOpenTournament(tournament)}
                className="w-full group text-left rounded-3xl border border-border bg-surface p-6 sm:p-8 shadow-xl shadow-black/10 hover:border-accent-blue/60 hover:bg-surfaceHover hover:shadow-[0_0_30px_rgba(59,130,246,0.18)] transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue/50"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm uppercase tracking-widest text-accent-blue font-bold">Tournament</p>
                    <h2 className="text-lg sm:text-2xl font-bold text-white mt-2 truncate">{tournament.name}</h2>
                  </div>
                  <span className="inline-flex rounded-full bg-accent-blue/10 px-3 py-1.5 text-xs font-semibold text-accent-blue uppercase tracking-widest flex-shrink-0">
                    {tournament.status || 'Recent'}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-3xl bg-background p-4 sm:p-5">
                    <p className="text-xs uppercase tracking-widest text-text-muted font-semibold">Teams</p>
                    <p className="text-2xl sm:text-3xl font-bold text-white mt-3">{teamCount}</p>
                  </div>
                  <div className="rounded-3xl bg-background p-4 sm:p-5">
                    <p className="text-xs uppercase tracking-widest text-text-muted font-semibold">Matches</p>
                    <p className="text-2xl sm:text-3xl font-bold text-white mt-3">{matchCount}</p>
                  </div>
                </div>
                <div className="mt-6 text-sm text-text-secondary group-hover:text-white transition-colors">Click anywhere to open this tournament</div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
