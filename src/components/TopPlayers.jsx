import { Link } from 'react-router-dom';
import { User, Trophy } from 'lucide-react';

export default function TopPlayers({ players }) {
  if (!players || players.length === 0) return null;

  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-6 pb-4 border-b border-border">
        <Trophy className="w-5 h-5 text-perf-green" />
        <h2 className="text-lg font-bold text-white tracking-wide">Top Run Scorers</h2>
      </div>

      <div className="space-y-2">
        {players.map((player, idx) => (
          <Link to={`/player/${player.id}`} key={player.id} className="block group">
            <div className="flex items-center justify-between p-3 rounded-xl border border-transparent hover:border-border/50 hover:bg-surfaceHover transition-all duration-300">
              
              <div className="flex items-center gap-4">
                <span className={`font-mono text-sm font-bold w-4 text-center ${idx < 3 ? 'text-accent-blue' : 'text-text-muted'}`}>
                  {idx + 1}
                </span>
                
                <div className="w-10 h-10 bg-accent-blue/10 border border-accent-blue/20 rounded-full flex items-center justify-center text-accent-blue group-hover:bg-accent-blue group-hover:text-white transition-colors duration-300">
                   <User className="w-5 h-5" />
                </div>
                
                <div>
                  <p className="font-bold text-white group-hover:text-accent-blue transition-colors">{player.name}</p>
                  <p className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">{player.teamShortName}</p>
                </div>
              </div>
              
              <div className="text-right">
                <p className="text-xl font-mono font-bold text-perf-green">
                  {player.runs}
                </p>
                <p className="text-[10px] text-text-muted font-bold tracking-widest uppercase">Avg {player.average}</p>
              </div>
              
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
