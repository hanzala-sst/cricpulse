import { useState, useEffect } from 'react';
import { Activity, Target, Shield } from 'lucide-react';
import { fetchDashboardData } from '../services/api';

import StatCard from '../components/StatCard';
import MatchList from '../components/MatchList';
import TopPlayers from '../components/TopPlayers';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      setLoading(true);
      try {
        const result = await fetchDashboardData();
        if (isMounted) setData(result);
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    })();
    return () => { isMounted = false; }
  }, []);

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
      
      {/* Section Title - Navbar handles the back button inherently now */}
      <div>
        <h1 className="text-3xl font-display font-bold text-white tracking-tight mb-2">Tournament Dashboard</h1>
        <p className="text-text-secondary font-medium">Real-time overview and analytical insights</p>
      </div>

      {loading ? (
        /* Dark Theme Skeleton Loader */
        <div className="space-y-8 animate-pulse mt-8">
          <div className="grid md:grid-cols-3 gap-6">
              {[1,2,3].map(n => <div key={n} className="h-28 bg-surface rounded-xl border border-border" />)}
          </div>
          <div className="grid md:grid-cols-3 gap-8">
              <div className="md:col-span-2 h-96 bg-surface rounded-xl border border-border" />
              <div className="h-96 bg-surface rounded-xl border border-border" />
          </div>
        </div>
      ) : (
        <>
          {/* Quick Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard 
              title="Total Matches" 
              value={data?.quickStats?.totalMatches || 0} 
              icon={Activity}
              trend="LIVE"
            />
            <StatCard 
              title="Total Runs Tracked" 
              value={data?.quickStats?.totalRuns || 0} 
              icon={Target} 
              accent="perf.green"
            />
            <StatCard 
              title="Wickets Fallen" 
              value={data?.quickStats?.totalWickets || 0} 
              icon={Shield} 
              accent="perf.red"
            />
          </div>

          {/* Main Layout Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-lg font-bold text-white">Recent Matches</h2>
                <button className="text-sm font-semibold text-accent-blue hover:text-accent-blueHover transition-colors">
                  View full schedule &rarr;
                </button>
              </div>
              <MatchList matches={data?.recentMatches} />
            </div>

            <div className="space-y-6">
              <TopPlayers players={data?.topPlayers} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
