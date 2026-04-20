import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function MatchList({ matches }) {
  if (!matches || matches.length === 0) return null;

  return (
    <div className="space-y-4">
      {matches.map((match) => (
        <Link to={`/match/${match.id}`} key={match.id} className="block group">
          <div className="card p-0 overflow-hidden group-hover:border-accent-blue/50 group-hover:bg-surfaceHover">
            
            <div className="flex bg-surfaceHover px-4 py-2 border-b border-border items-center justify-between">
              <span className="text-[10px] font-bold text-perf-green uppercase tracking-widest">
                {match.type}
              </span>
              <span className="text-xs text-text-muted font-medium font-mono">
                {new Date(match.date).toLocaleDateString()}
              </span>
            </div>
            
            <div className="px-5 py-6 flex items-center justify-between">
              <div className="flex-1">
                <p className="font-bold text-white mb-1 group-hover:text-accent-blue transition-colors line-clamp-1">{match.team1Name}</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-display font-black text-white">{match.team1Stats?.totalRuns}</span>
                  <span className="text-text-muted font-medium">/{match.team1Stats?.wickets}</span>
                </div>
                <p className="text-xs text-text-muted font-mono mt-1">({match.team1Stats?.overs} ov)</p>
              </div>

              <div className="px-4 text-center">
                <div className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-[10px] font-black text-text-muted italic bg-background group-hover:border-accent-blue/30 transition-colors">
                  VS
                </div>
              </div>

              <div className="flex-1 text-right">
                <p className="font-bold text-white mb-1 group-hover:text-accent-blue transition-colors line-clamp-1">{match.team2Name}</p>
                <div className="flex items-baseline justify-end gap-1">
                   <span className="text-3xl font-display font-black text-white">{match.team2Stats?.totalRuns}</span>
                   <span className="text-text-muted font-medium">/{match.team2Stats?.wickets}</span>
                </div>
                {match.team2Stats?.overs > 0 && <p className="text-xs text-text-muted font-mono mt-1">({match.team2Stats?.overs} ov)</p>}
              </div>

              <div className="pl-4 opacity-0 group-hover:opacity-100 transition-opacity translate-x-2 group-hover:translate-x-0">
                 <ChevronRight className="w-5 h-5 text-accent-blue" />
              </div>
            </div>
            
          </div>
        </Link>
      ))}
    </div>
  );
}
