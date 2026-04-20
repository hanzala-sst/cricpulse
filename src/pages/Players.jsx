import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchPlayersLeaderboard } from '../services/api';

export default function Players() {
  const { user } = useAuth();
  const [players, setPlayers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    fetchPlayersLeaderboard()
      .then((data) => {
        if (isMounted) {
          setPlayers(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const normalizedSearch = searchTerm.trim().toLowerCase();

  const filteredPlayers = useMemo(() => {
    if (!normalizedSearch) return players;
    return players.filter((player) => player.name.toLowerCase().includes(normalizedSearch));
  }, [players, normalizedSearch]);

  const searchResults = useMemo(() => {
    if (!normalizedSearch) return [];
    return filteredPlayers.slice().sort((a, b) => a.name.localeCompare(b.name));
  }, [filteredPlayers, normalizedSearch]);

  const topBatters = useMemo(() => {
    return filteredPlayers
      .slice()
      .sort((a, b) => b.runs - a.runs)
      .slice(0, 20);
  }, [filteredPlayers]);

  const topBowlers = useMemo(() => {
    return filteredPlayers
      .slice()
      .sort((a, b) => b.wickets - a.wickets)
      .slice(0, 20);
  }, [filteredPlayers]);

  const myPlayer = players.find(p => p.createdBy === user?.uid);

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-widest text-accent-blue font-bold mb-2">Players</p>
          <h1 className="text-4xl font-display font-bold text-white">Leaderboard & Search</h1>
          <p className="text-text-secondary max-w-2xl mt-3">
            Browse the full player roster, filter by name, and jump straight to any profile.
          </p>
        </div>

        <div className="w-full max-w-xl">
          <label htmlFor="player-search" className="sr-only">Search players</label>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
            <input
              id="player-search"
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search players by name..."
              className="w-full bg-surface border border-border rounded-full py-4 pl-12 pr-4 text-white placeholder:text-text-muted outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20"
            />
          </div>
        </div>
      </div>

      {user && (
        <section className="card p-6 border-accent-blue/40 bg-accent-blue/5">
          <h2 className="text-xl font-bold text-white mb-4">My Stats</h2>
          {myPlayer ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-text-muted uppercase tracking-widest">Name</p>
                <p className="text-lg font-bold text-white">{myPlayer.name}</p>
              </div>
              <div>
                <p className="text-xs text-text-muted uppercase tracking-widest">Matches</p>
                <p className="text-lg font-bold text-white">{myPlayer.matches}</p>
              </div>
              <div>
                <p className="text-xs text-text-muted uppercase tracking-widest">Runs</p>
                <p className="text-lg font-bold text-white">{myPlayer.runs}</p>
              </div>
              <div>
                <p className="text-xs text-text-muted uppercase tracking-widest">Average</p>
                <p className="text-lg font-bold text-white">{myPlayer.average}</p>
              </div>
              <div className="col-span-2 md:col-span-4">
                <p className="text-xs text-text-muted uppercase tracking-widest">Strike Rate</p>
                <p className="text-lg font-bold text-white">{myPlayer.strikeRate}</p>
              </div>
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-text-secondary mb-4">No matches played yet</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-text-muted uppercase tracking-widest">Matches</p>
                  <p className="text-lg font-bold text-white">0</p>
                </div>
                <div>
                  <p className="text-xs text-text-muted uppercase tracking-widest">Runs</p>
                  <p className="text-lg font-bold text-white">0</p>
                </div>
                <div>
                  <p className="text-xs text-text-muted uppercase tracking-widest">Average</p>
                  <p className="text-lg font-bold text-white">-</p>
                </div>
                <div>
                  <p className="text-xs text-text-muted uppercase tracking-widest">Strike Rate</p>
                  <p className="text-lg font-bold text-white">-</p>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {loading ? (
        <div className="space-y-4 animate-pulse">
          <div className="h-20 rounded-2xl bg-surface border border-border" />
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="h-96 rounded-2xl bg-surface border border-border" />
            <div className="h-96 rounded-2xl bg-surface border border-border" />
          </div>
        </div>
      ) : (
        <>
          {normalizedSearch && (
            <section className="card p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-xl font-bold text-white">Search Results</h2>
                  <p className="text-text-secondary text-sm">
                    {searchResults.length} player{searchResults.length === 1 ? '' : 's'} matched.
                  </p>
                </div>
                <div className="text-sm text-text-muted">
                  Filtering top batters and top bowlers by the current query.
                </div>
              </div>

              {searchResults.length === 0 ? (
                <div className="rounded-2xl border border-border bg-background p-6 text-center text-text-muted">
                  No players found. Try another name.
                </div>
              ) : (
                <div className="grid gap-3">
                  {searchResults.map((player) => {
                    const isOwner = user?.uid && player.createdBy === user.uid;
                    return (
                      <Link
                        to={`/player/${player.id}`}
                        key={player.id}
                        className={`group block rounded-2xl border bg-surfaceHover p-4 transition hover:border-accent-blue/40 ${isOwner ? 'border-accent-blue/40 shadow-[0_0_0_1px_rgba(59,130,246,0.4)] bg-accent-blue/5' : 'border-border'}`}
                      >
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-semibold text-white group-hover:text-accent-blue">{player.name}</p>
                              {isOwner && (
                                <span className="rounded-full bg-accent-blue/10 text-accent-blue text-[10px] uppercase tracking-[0.2em] px-2 py-1 font-bold">
                                  My Profile
                                </span>
                              )}
                            </div>
                            <p className="text-xs uppercase tracking-widest text-text-muted mt-1">
                              {player.teamShortName} • {player.role}
                            </p>
                          </div>
                          <div className="text-right text-text-secondary text-sm">
                            <p>Runs: {player.runs}</p>
                            <p>Wkts: {player.wickets}</p>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          <div className="grid gap-6 xl:grid-cols-2">
            <section className="card overflow-hidden border border-border">
              <div className="bg-surfaceHover px-6 py-5 border-b border-border">
                <h2 className="text-lg font-bold text-white">Top Batters</h2>
                <p className="text-text-secondary text-sm mt-1">Sorted by runs scored, top 20.</p>
              </div>
              <div className="divide-y divide-border">
                {topBatters.map((player, index) => {
                  const isOwner = user?.uid && player.createdBy === user.uid;
                  return (
                    <Link
                      key={player.id}
                      to={`/player/${player.id}`}
                      className={`group flex items-center justify-between gap-4 px-6 py-4 transition hover:bg-surfaceHover ${isOwner ? 'border-l-4 border-accent-blue bg-accent-blue/5' : ''}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="min-w-[30px] text-sm font-bold text-accent-blue">#{index + 1}</span>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-white group-hover:text-accent-blue">{player.name}</p>
                            {isOwner && (
                              <span className="rounded-full bg-accent-blue/10 text-accent-blue text-[10px] uppercase tracking-[0.2em] px-2 py-1 font-bold">
                                My Profile
                              </span>
                            )}
                          </div>
                          <p className="text-xs uppercase tracking-widest text-text-muted">{player.teamShortName} • {player.role}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-white">{player.runs}</p>
                        <p className="text-xs text-text-muted">Runs</p>
                      </div>
                    </Link>
                  );
                })}
                {topBatters.length === 0 && (
                  <div className="p-6 text-center text-text-muted">No batters match this search.</div>
                )}
              </div>
            </section>

            <section className="card overflow-hidden border border-border">
              <div className="bg-surfaceHover px-6 py-5 border-b border-border">
                <h2 className="text-lg font-bold text-white">Top Bowlers</h2>
                <p className="text-text-secondary text-sm mt-1">Sorted by wickets taken, top 20.</p>
              </div>
              <div className="divide-y divide-border">
                {topBowlers.map((player, index) => {
                  const isOwner = user?.uid && player.createdBy === user.uid;
                  return (
                    <Link
                      key={player.id}
                      to={`/player/${player.id}`}
                      className={`group flex items-center justify-between gap-4 px-6 py-4 transition hover:bg-surfaceHover ${isOwner ? 'border-l-4 border-accent-blue bg-accent-blue/5' : ''}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="min-w-[30px] text-sm font-bold text-accent-blue">#{index + 1}</span>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-white group-hover:text-accent-blue">{player.name}</p>
                            {isOwner && (
                              <span className="rounded-full bg-accent-blue/10 text-accent-blue text-[10px] uppercase tracking-[0.2em] px-2 py-1 font-bold">
                                My Profile
                              </span>
                            )}
                          </div>
                          <p className="text-xs uppercase tracking-widest text-text-muted">{player.teamShortName} • {player.role}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-white">{player.wickets}</p>
                        <p className="text-xs text-text-muted">Wickets</p>
                      </div>
                    </Link>
                  );
                })}
                {topBowlers.length === 0 && (
                  <div className="p-6 text-center text-text-muted">No bowlers match this search.</div>
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
