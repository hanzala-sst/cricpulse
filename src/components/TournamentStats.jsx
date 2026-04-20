import { Trophy, Zap } from 'lucide-react';

export default function TournamentStats({ tournament }) {
  if (!tournament || !tournament.fixtures) {
    return null;
  }

  // Aggregate player stats across all matches
  const playerStatsMap = {};

  tournament.fixtures.forEach((fixture) => {
    // Get the scorecard data from fixture (this would be populated by Scorer after match completion)
    if (fixture.scorecard) {
      const { batterStats, bowlerStats } = fixture.scorecard;

      // Update batter stats
      if (Array.isArray(batterStats)) {
        batterStats.forEach((batter) => {
          if (!playerStatsMap[batter.id]) {
            playerStatsMap[batter.id] = {
              id: batter.id,
              name: batter.name,
              role: batter.role,
              runs: 0,
              balls: 0,
              fours: 0,
              sixes: 0,
              wickets: 0,
            };
          }
          playerStatsMap[batter.id].runs += batter.runs || 0;
          playerStatsMap[batter.id].balls += batter.balls || 0;
          playerStatsMap[batter.id].fours += batter.fours || 0;
          playerStatsMap[batter.id].sixes += batter.sixes || 0;
        });
      }

      // Update bowler stats
      if (Array.isArray(bowlerStats)) {
        bowlerStats.forEach((bowler) => {
          if (!playerStatsMap[bowler.id]) {
            playerStatsMap[bowler.id] = {
              id: bowler.id,
              name: bowler.name,
              role: bowler.role,
              runs: 0,
              balls: 0,
              fours: 0,
              sixes: 0,
              wickets: 0,
            };
          }
          playerStatsMap[bowler.id].wickets += bowler.wickets || 0;
        });
      }
    }
  });

  const allPlayers = Object.values(playerStatsMap);

  const topBatters = allPlayers
    .filter((p) => p.balls > 0)
    .sort((a, b) => b.runs - a.runs)
    .slice(0, 10);

  const topBowlers = allPlayers
    .filter((p) => p.wickets > 0)
    .sort((a, b) => b.wickets - a.wickets)
    .slice(0, 10);

  const orangeCap = topBatters[0] || null;
  const purpleCap = topBowlers[0] || null;

  const calculateAverage = (runs, dismissals) => {
    return dismissals > 0 ? (runs / dismissals).toFixed(2) : '--';
  };

  const calculateStrikeRate = (runs, balls) => {
    return balls > 0 ? ((runs / balls) * 100).toFixed(2) : '--';
  };

  const calculateEconomy = (runsConceded, overs) => {
    return overs > 0 ? (runsConceded / overs).toFixed(2) : '--';
  };

  return (
    <div className="space-y-8">
      {/* Orange & Purple Caps */}
      <div className="grid gap-4 sm:grid-cols-2">
        {orangeCap && (
          <div className="rounded-3xl border border-border bg-gradient-to-br from-orange-500/10 to-yellow-500/10 p-6">
            <div className="flex items-center gap-3 mb-4">
              <Trophy className="w-6 h-6 text-orange-500" />
              <h3 className="text-lg font-bold text-white">Orange Cap</h3>
            </div>
            <p className="text-3xl font-bold text-orange-500 mb-1">{orangeCap.name}</p>
            <p className="text-sm text-text-secondary">{orangeCap.runs} runs in {orangeCap.balls} balls</p>
          </div>
        )}

        {purpleCap && (
          <div className="rounded-3xl border border-border bg-gradient-to-br from-purple-500/10 to-indigo-500/10 p-6">
            <div className="flex items-center gap-3 mb-4">
              <Zap className="w-6 h-6 text-purple-500" />
              <h3 className="text-lg font-bold text-white">Purple Cap</h3>
            </div>
            <p className="text-3xl font-bold text-purple-500 mb-1">{purpleCap.name}</p>
            <p className="text-sm text-text-secondary">{purpleCap.wickets} wickets</p>
          </div>
        )}
      </div>

      {/* Top Batters */}
      <section>
        <h2 className="text-2xl font-bold text-white mb-4">Top Batters</h2>
        {topBatters.length > 0 ? (
          <div className="rounded-3xl border border-border bg-surface overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-surfaceHover border-b border-border">
                <tr>
                  <th className="p-4 font-semibold text-text-secondary uppercase tracking-widest text-xs">Rank</th>
                  <th className="p-4 font-semibold text-white uppercase tracking-widest text-xs">Name</th>
                  <th className="p-4 font-semibold text-text-secondary uppercase tracking-widest text-xs text-right">Runs</th>
                  <th className="p-4 font-semibold text-text-secondary uppercase tracking-widest text-xs text-right">Balls</th>
                  <th className="p-4 font-semibold text-text-secondary uppercase tracking-widest text-xs text-right">SR</th>
                  <th className="p-4 font-semibold text-text-secondary uppercase tracking-widest text-xs text-right">4s</th>
                  <th className="p-4 font-semibold text-text-secondary uppercase tracking-widest text-xs text-right">6s</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {topBatters.map((player, index) => (
                  <tr key={player.id} className="hover:bg-surfaceHover/50 transition">
                    <td className="p-4 text-center">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-accent-blue/20 text-accent-blue font-bold text-sm">
                        {index + 1}
                      </span>
                    </td>
                    <td className="p-4 font-semibold text-white">{player.name}</td>
                    <td className="p-4 text-right font-bold text-accent-blue">{player.runs}</td>
                    <td className="p-4 text-right text-text-secondary">{player.balls}</td>
                    <td className="p-4 text-right text-text-secondary">{calculateStrikeRate(player.runs, player.balls)}</td>
                    <td className="p-4 text-right text-perf-orange font-semibold">{player.fours}</td>
                    <td className="p-4 text-right text-perf-red font-semibold">{player.sixes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-3xl border border-border bg-surface p-8 text-center">
            <p className="text-text-secondary">No batting stats yet. Complete matches to see stats.</p>
          </div>
        )}
      </section>

      {/* Top Bowlers */}
      <section>
        <h2 className="text-2xl font-bold text-white mb-4">Top Bowlers</h2>
        {topBowlers.length > 0 ? (
          <div className="rounded-3xl border border-border bg-surface overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-surfaceHover border-b border-border">
                <tr>
                  <th className="p-4 font-semibold text-text-secondary uppercase tracking-widest text-xs">Rank</th>
                  <th className="p-4 font-semibold text-white uppercase tracking-widest text-xs">Name</th>
                  <th className="p-4 font-semibold text-text-secondary uppercase tracking-widest text-xs text-right">Wickets</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {topBowlers.map((player, index) => (
                  <tr key={player.id} className="hover:bg-surfaceHover/50 transition">
                    <td className="p-4 text-center">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-perf-red/20 text-perf-red font-bold text-sm">
                        {index + 1}
                      </span>
                    </td>
                    <td className="p-4 font-semibold text-white">{player.name}</td>
                    <td className="p-4 text-right font-bold text-perf-red">{player.wickets}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-3xl border border-border bg-surface p-8 text-center">
            <p className="text-text-secondary">No bowling stats yet. Complete matches to see stats.</p>
          </div>
        )}
      </section>
    </div>
  );
}
