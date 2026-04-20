import { Trophy } from 'lucide-react';

/**
 * Points Table Component - Displays tournament standings
 * Features:
 * - Ranked by points (primary), then NRR (secondary)
 * - Highlights top 3 teams
 * - Shows all team statistics including NRR
 */
export default function PointsTable({ standings = [] }) {
  if (!standings || standings.length === 0) {
    return (
      <div className="bg-surface border border-border rounded-lg p-8 text-center">
        <p className="text-text-muted">No matches played yet. Points table will update after matches complete.</p>
      </div>
    );
  }

  const getTeamRankColor = (index) => {
    if (index === 0) return 'bg-gradient-to-r from-yellow-500/20 to-yellow-500/5 border-l-4 border-l-yellow-500';
    if (index === 1) return 'bg-gradient-to-r from-slate-300/20 to-slate-300/5 border-l-4 border-l-slate-300';
    if (index === 2) return 'bg-gradient-to-r from-orange-600/20 to-orange-600/5 border-l-4 border-l-orange-600';
    return 'hover:bg-surface transition-colors border-l-4 border-l-border';
  };

  const getRankBadge = (index) => {
    if (index === 0) return <Trophy className="w-5 h-5 text-yellow-500" />;
    if (index === 1) return <span className="text-lg font-bold text-slate-300">②</span>;
    if (index === 2) return <span className="text-lg font-bold text-orange-600">③</span>;
    return <span className="text-lg font-bold text-text-muted">{index + 1}</span>;
  };

  /**
   * Format NRR to 3 decimal places with +/- sign
   * @param {Number} nrr - NRR value
   * @returns {String} Formatted NRR
   */
  const formatNRR = (nrr) => {
    if (nrr === undefined || isNaN(nrr)) return '0.000';
    const sign = nrr > 0 ? '+' : '';
    return `${sign}${nrr.toFixed(3)}`;
  };

  /**
   * Get color for NRR value
   * @param {Number} nrr - NRR value
   * @returns {String} Tailwind classes
   */
  const getNRRColor = (nrr) => {
    if (nrr > 0) return 'text-perf-green';
    if (nrr < 0) return 'text-perf-red';
    return 'text-text-secondary';
  };

  return (
    <div className="bg-surface border border-border rounded-lg overflow-hidden">
      <table className="w-full text-left text-sm">
        <thead className="bg-surfaceHover border-b border-border sticky top-0">
          <tr>
            <th className="p-4 font-semibold text-text-secondary uppercase tracking-widest text-xs">Rank</th>
            <th className="p-4 font-semibold text-white uppercase tracking-widest text-xs">Team</th>
            <th className="p-4 font-semibold text-text-secondary uppercase tracking-widest text-xs text-center">MP</th>
            <th className="p-4 font-semibold text-text-secondary uppercase tracking-widest text-xs text-center">W</th>
            <th className="p-4 font-semibold text-text-secondary uppercase tracking-widest text-xs text-center">L</th>
            <th className="p-4 font-semibold text-accent-blue uppercase tracking-widest text-xs text-center">Pts</th>
            <th className="p-4 font-semibold text-text-secondary uppercase tracking-widest text-xs text-right">NRR</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {standings.map((team, index) => (
            <tr
              key={team.teamId}
              className={`border-border ${getTeamRankColor(index)}`}
            >
              <td className="p-4 text-center">
                <div className="flex items-center justify-center">
                  {getRankBadge(index)}
                </div>
              </td>
              <td className="p-4 font-bold text-white">{team.teamName}</td>
              <td className="p-4 text-center text-text-secondary">{team.matchesPlayed}</td>
              <td className="p-4 text-center">
                <span className="px-2 py-1 bg-perf-green/20 text-perf-green rounded font-bold">
                  {team.wins}
                </span>
              </td>
              <td className="p-4 text-center">
                <span className="px-2 py-1 bg-perf-red/20 text-perf-red rounded font-bold">
                  {team.losses}
                </span>
              </td>
              <td className="p-4 text-center">
                <span className="px-3 py-1 bg-accent-blue/20 text-accent-blue rounded-full font-bold text-lg">
                  {team.points}
                </span>
              </td>
              <td className={`p-4 text-right font-mono font-bold ${getNRRColor(team.nrr)}`}>
                {formatNRR(team.nrr)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Legend */}
      <div className="bg-surfaceHover border-t border-border p-4 flex flex-wrap gap-4 text-xs">
        <div className="flex items-center gap-2 text-text-secondary">
          <div className="w-4 h-4 bg-yellow-500/20 border border-yellow-500/30 rounded" />
          <span>1st Place</span>
        </div>
        <div className="flex items-center gap-2 text-text-secondary">
          <div className="w-4 h-4 bg-slate-300/20 border border-slate-300/30 rounded" />
          <span>2nd Place</span>
        </div>
        <div className="flex items-center gap-2 text-text-secondary">
          <div className="w-4 h-4 bg-orange-600/20 border border-orange-600/30 rounded" />
          <span>3rd Place</span>
        </div>
        <div className="flex items-center gap-2 text-text-secondary ml-auto text-xs">
          <span className="font-mono">MP: Matches | W: Wins | L: Losses | Pts: Points | NRR: Net Run Rate</span>
        </div>
      </div>
    </div>
  );
}
