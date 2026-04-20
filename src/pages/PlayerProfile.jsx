import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronRight, User, Activity } from 'lucide-react';
import { fetchPlayerProfile } from '../services/api';
import PerformanceChart from '../components/PerformanceChart';

export default function PlayerProfile() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      setLoading(true);
      try {
        const data = await fetchPlayerProfile(id);
        if (isMounted) setProfile(data);
      } catch (err) {
        console.error(err);
      } finally {
        if (isMounted) setLoading(false);
      }
    })();
    return () => { isMounted = false; };
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center mt-32">
        <div className="animate-spin text-accent-blue">
           <Activity className="w-10 h-10" />
        </div>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-6">
      <div className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
         <Link to="/players" className="hover:text-white transition-colors">Players</Link>
         <ChevronRight className="w-4 h-4" />
         <span className="text-accent-blue">{profile.name}</span>
      </div>
      
      {/* Dark Theme Header Card */}
      <div className="relative overflow-hidden rounded-2xl bg-surface border border-border shadow-2xl">
        <div className="absolute top-0 inset-x-0 h-32 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] bg-opacity-20 border-b border-border/50">
          <div className="absolute inset-0 bg-gradient-to-t from-surface to-accent-blue/10"></div>
        </div>
        
        <div className="px-8 pb-8 pt-32">
          <div className="flex flex-col md:flex-row items-center md:items-end gap-6 -mt-16 mb-4 relative z-10">
            <div className="w-32 h-32 bg-surface rounded-xl flex items-center justify-center border-2 border-border shadow-2xl backdrop-blur-md">
               <User className="w-16 h-16 text-text-muted" />
            </div>
            <div className="text-center md:text-left flex-1 mb-2">
              <h1 className="text-4xl md:text-5xl font-display font-black text-white tracking-tight mb-2">{profile.name}</h1>
              <p className="text-lg text-text-secondary font-medium tracking-wide">{profile.teamName}</p>
            </div>
            <div className="px-4 py-2 bg-accent-blue/10 border border-accent-blue/20 text-accent-blue rounded font-bold uppercase tracking-widest text-xs mb-2">
              {profile.role.replace('-', ' ')}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Stats */}
        <div className="lg:col-span-1 space-y-6">
          
          <div className="card !p-0 overflow-hidden">
             <div className="bg-surface px-5 py-4 border-b border-border">
                <h3 className="font-bold text-white tracking-wide">Batting Performance</h3>
             </div>
             <div className="p-5 grid grid-cols-2 gap-y-6 gap-x-4">
               <div>
                 <p className="text-[10px] text-text-muted uppercase tracking-widest font-bold mb-1">Matches</p>
                 <p className="text-2xl font-mono font-bold text-white">{profile.batting.matches}</p>
               </div>
               <div>
                 <p className="text-[10px] text-text-muted uppercase tracking-widest font-bold mb-1">Runs</p>
                 <p className="text-2xl font-mono font-bold text-perf-green">{profile.batting.runs}</p>
               </div>
               <div>
                 <p className="text-[10px] text-text-muted uppercase tracking-widest font-bold mb-1">Average</p>
                 <p className="text-2xl font-mono font-bold text-white">{profile.batting.average}</p>
               </div>
               <div>
                 <p className="text-[10px] text-text-muted uppercase tracking-widest font-bold mb-1">Strike Rate</p>
                 <p className="text-2xl font-mono font-bold text-white">{profile.batting.strikeRate}</p>
               </div>
               <div>
                 <p className="text-[10px] text-text-muted uppercase tracking-widest font-bold mb-1">Highest</p>
                 <p className="text-2xl font-mono font-bold text-white">{profile.batting.highest}</p>
               </div>
             </div>
          </div>

          <div className="card !p-0 overflow-hidden">
             <div className="bg-surface px-5 py-4 border-b border-border">
                <h3 className="font-bold text-white tracking-wide">Bowling Performance</h3>
             </div>
             <div className="p-5 grid grid-cols-2 gap-y-6 gap-x-4">
               <div>
                 <p className="text-[10px] text-text-muted uppercase tracking-widest font-bold mb-1">Wickets</p>
                 <p className="text-2xl font-mono font-bold text-perf-green">{profile.bowling.wickets}</p>
               </div>
               <div>
                 <p className="text-[10px] text-text-muted uppercase tracking-widest font-bold mb-1">Economy</p>
                 <p className="text-2xl font-mono font-bold text-white">{profile.bowling.economy}</p>
               </div>
               <div>
                 <p className="text-[10px] text-text-muted uppercase tracking-widest font-bold mb-1">Best Figures</p>
                 <p className="text-2xl font-mono font-bold text-white">{profile.bowling.best}</p>
               </div>
             </div>
          </div>
        </div>

        {/* Right Column - Charts */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card group">
            <h3 className="text-lg font-bold text-white mb-6 tracking-wide">Run Accumulation</h3>
            <div className="transition-all duration-300 group-hover:scale-[1.01]">
              <PerformanceChart 
                data={profile.chartData} 
                dataKey="runs" 
                color="#3b82f6" 
              />
            </div>
          </div>
          
          <div className="card group">
            <h3 className="text-lg font-bold text-white mb-6 tracking-wide">Wickets Trajectory</h3>
            <div className="transition-all duration-300 group-hover:scale-[1.01]">
              <PerformanceChart 
                data={profile.chartData} 
                dataKey="wickets" 
                color="#22c55e" 
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
