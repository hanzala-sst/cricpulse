import { useParams, Link } from 'react-router-dom';
import { ChevronRight, BarChart2 } from 'lucide-react';
import { matches, getTeamById } from '../services/mockData';

export default function MatchDetails() {
  const { id } = useParams();
  
  // Use explicit mock lookup for this page to keep logic robust without heavy async
  const match = matches.find(m => m.id === id);
  
  if (!match) {
    return (
      <div className="p-8 text-center mt-20">
         <h2 className="text-2xl text-white font-bold">Match not found</h2>
      </div>
    );
  }

  const team1 = getTeamById(match.teams[0]);
  const team2 = getTeamById(match.teams[1]);
  const stats1 = match.derivedData?.team1 || { totalRuns: 0, wickets: 0, overs: 0 };
  const stats2 = match.derivedData?.team2 || { totalRuns: 0, wickets: 0, overs: 0 };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-6">
      
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-6">
         <Link to="/dashboard" className="hover:text-white transition-colors">Dashboard</Link>
         <ChevronRight className="w-4 h-4" />
         <span className="text-accent-blue">Match Center</span>
      </div>

      {/* Broadcast Scoreboard Layout! */}
      <div className="relative overflow-hidden rounded-2xl bg-surface border border-border shadow-2xl">
        {/* Neon top bar */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-accent-blue via-perf-green to-accent-blue"></div>
        
        <div className="p-6 text-center border-b border-border/50 bg-[#121215]">
           <div className="inline-flex items-center gap-2 px-3 py-1 bg-perf-green/10 text-perf-green rounded text-xs font-bold uppercase tracking-widest">
              <span className="w-2 h-2 rounded-full bg-perf-green animate-pulse"></span>
              {match.type}
           </div>
        </div>

        <div className="grid md:grid-cols-3 p-8 items-center bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-opacity-5">
          
          {/* Team 1 Score */}
          <div className="flex flex-col items-center md:items-end text-center md:text-right">
             <h2 className="text-2xl md:text-3xl font-display font-bold text-white mb-2">{team1?.name}</h2>
             <div className="flex items-baseline gap-1">
               <span className="text-6xl md:text-7xl font-display font-black text-white">{stats1.totalRuns}</span>
               <span className="text-3xl font-bold text-text-muted">/{stats1.wickets}</span>
             </div>
             <p className="text-lg font-mono text-accent-blue mt-2 font-semibold">({stats1.overs} <span className="text-sm">ov</span>)</p>
          </div>

          {/* VS Divider */}
          <div className="py-8 md:py-0 flex flex-col items-center justify-center">
             <div className="w-16 h-16 rounded-full bg-border flex items-center justify-center text-text-muted font-black text-xl italic shadow-inner">
               VS
             </div>
             <p className="mt-4 text-text-secondary text-sm font-medium">{new Date(match.date).toLocaleDateString()}</p>
          </div>

          {/* Team 2 Score */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left">
             <h2 className="text-2xl md:text-3xl font-display font-bold text-white mb-2">{team2?.name}</h2>
             <div className="flex items-baseline gap-1">
               {stats2.totalRuns === 0 && stats2.wickets === 0 && stats2.overs === 0 ? (
                  <span className="text-4xl md:text-5xl font-display font-bold text-text-muted">Yet to bat</span>
               ) : (
                  <>
                    <span className="text-6xl md:text-7xl font-display font-black text-white">{stats2.totalRuns}</span>
                    <span className="text-3xl font-bold text-text-muted">/{stats2.wickets}</span>
                  </>
               )}
             </div>
             {stats2.overs > 0 && <p className="text-lg font-mono text-accent-blue mt-2 font-semibold">({stats2.overs} <span className="text-sm">ov</span>)</p>}
          </div>

        </div>
        
        {/* Match Footer Info */}
        <div className="p-4 bg-surfaceHover text-center border-t border-border">
          <p className="text-text-primary font-medium tracking-wide">
             <span className="text-accent-blue font-bold">{team2?.name}</span> elected to bowl first.
          </p>
        </div>
      </div>

      {/* Live Actions Area Layout */}
      <div className="grid md:grid-cols-2 gap-6 mt-8">
        
        <div className="card">
          <div className="flex items-center justify-between mb-4 border-b border-border pb-3">
             <h3 className="text-lg font-bold text-white">Current Batters</h3>
             <BarChart2 className="w-5 h-5 text-accent-blue" />
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center bg-accent-blue/5 border border-accent-blue/20 p-3 rounded-lg">
               <span className="font-bold text-white flex items-center gap-2">
                 Rahul Sharma <span className="w-1.5 h-1.5 bg-accent-blue rounded-full"></span>
               </span>
               <div className="text-right">
                  <span className="text-xl font-mono text-white font-bold">42</span>
                  <span className="text-sm font-mono text-text-muted ml-1">(28)</span>
               </div>
            </div>
            <div className="flex justify-between items-center p-3 rounded-lg hover:bg-surfaceHover transition-colors">
               <span className="font-semibold text-text-secondary">Vikas Kumar</span>
               <div className="text-right">
                  <span className="text-xl font-mono text-white font-bold">12</span>
                  <span className="text-sm font-mono text-text-muted ml-1">(9)</span>
               </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4 border-b border-border pb-3">
             <h3 className="text-lg font-bold text-white">Current Bowler</h3>
             <div className="bg-perf-green/10 text-perf-green text-xs px-2 py-1 rounded font-bold">Bowling</div>
          </div>
          <div className="flex justify-between items-center p-3 rounded-lg">
             <span className="font-bold text-white text-lg">Karan Mehra</span>
             <div className="flex gap-4 font-mono">
               <div className="text-center">
                 <p className="text-xs text-text-muted mb-1">O</p>
                 <p className="font-bold text-white">3.2</p>
               </div>
               <div className="text-center">
                 <p className="text-xs text-text-muted mb-1">M</p>
                 <p className="font-bold text-white border-b-2 border-border">0</p>
               </div>
               <div className="text-center">
                 <p className="text-xs text-text-muted mb-1">R</p>
                 <p className="font-bold text-white">28</p>
               </div>
               <div className="text-center">
                 <p className="text-xs text-perf-green font-bold mb-1">W</p>
                 <p className="font-bold text-white">1</p>
               </div>
             </div>
          </div>
        </div>

      </div>

    </div>
  );
}
