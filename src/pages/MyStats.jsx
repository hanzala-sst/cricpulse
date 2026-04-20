import { useAuth } from '../context/AuthContext';
import { useEffect, useState } from 'react';
import { loadUserStats, calculateAverage, calculateStrikeRate, calculateEconomy } from '../services/userStatsEngine';
import { BarChart3, Activity, Zap } from 'lucide-react';

export default function MyStats() {
  const { user, loading } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (user?.uid) {
      const userStats = loadUserStats(user.uid);
      setStats(userStats);
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-white">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto p-4 md:p-8">
        <div className="rounded-3xl border border-border bg-surface p-12 text-center">
          <p className="text-xl font-semibold text-white mb-2">Sign in to view your stats</p>
          <p className="text-text-secondary">Your performance stats will appear here once you play matches.</p>
        </div>
      </div>
    );
  }

  if (!stats || stats.matchesPlayed === 0) {
    return (
      <div className="max-w-7xl mx-auto p-4 md:p-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <BarChart3 className="w-8 h-8 text-accent-blue" />
            <p className="text-sm uppercase tracking-widest text-accent-blue font-bold">Performance</p>
          </div>
          <h1 className="text-4xl font-display font-bold text-white">My Stats</h1>
          <p className="text-text-secondary max-w-2xl mt-3">Your career statistics across all tournaments and matches.</p>
        </div>

        <div className="rounded-3xl border border-border bg-surface p-12 text-center">
          <Activity className="w-12 h-12 text-text-muted mx-auto mb-4" />
          <p className="text-lg font-semibold text-white mb-2">No stats yet</p>
          <p className="text-text-secondary">Play matches to build your career statistics.</p>
        </div>
      </div>
    );
  }

  const battleAverage = calculateAverage(stats.totalRuns, stats.matchesPlayed);
  const strikeRate = calculateStrikeRate(stats.totalRuns, stats.totalBalls);
  const economy = calculateEconomy(stats.totalRunsConceded, stats.totalOvers);

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <BarChart3 className="w-8 h-8 text-accent-blue" />
          <p className="text-sm uppercase tracking-widest text-accent-blue font-bold">Performance</p>
        </div>
        <h1 className="text-4xl font-display font-bold text-white">My Stats</h1>
        <p className="text-text-secondary max-w-2xl mt-3">Your career statistics across all tournaments and matches.</p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl border border-border bg-surface p-6">
          <p className="text-xs uppercase tracking-widest text-text-muted font-bold mb-2">Matches</p>
          <p className="text-4xl font-bold text-accent-blue">{stats.matchesPlayed}</p>
        </div>
        <div className="rounded-3xl border border-border bg-surface p-6">
          <p className="text-xs uppercase tracking-widest text-text-muted font-bold mb-2">Runs</p>
          <p className="text-4xl font-bold text-accent-blue">{stats.totalRuns}</p>
          <p className="text-xs text-text-secondary mt-1">{stats.totalFours} 4s, {stats.totalSixes} 6s</p>
        </div>
        <div className="rounded-3xl border border-border bg-surface p-6">
          <p className="text-xs uppercase tracking-widest text-text-muted font-bold mb-2">Wickets</p>
          <p className="text-4xl font-bold text-perf-red">{stats.totalWickets}</p>
          <p className="text-xs text-text-secondary mt-1">{stats.totalOvers} overs bowled</p>
        </div>
        <div className="rounded-3xl border border-border bg-surface p-6">
          <p className="text-xs uppercase tracking-widest text-text-muted font-bold mb-2">Updated</p>
          <p className="text-sm font-bold text-white">{new Date(stats.updatedAt).toLocaleDateString()}</p>
          <p className="text-xs text-text-secondary mt-1">
            {new Date(stats.updatedAt).toLocaleTimeString()}
          </p>
        </div>
      </div>

      {/* Detailed Stats */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Batting Stats */}
        <div className="rounded-3xl border border-border bg-surface p-6">
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-border">
            <Zap className="w-5 h-5 text-accent-blue" />
            <h2 className="text-xl font-bold text-white">Batting</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-background">
              <p className="text-text-secondary font-semibold">Runs</p>
              <p className="text-2xl font-bold text-white">{stats.totalRuns}</p>
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-background">
              <p className="text-text-secondary font-semibold">Balls Faced</p>
              <p className="text-2xl font-bold text-white">{stats.totalBalls}</p>
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-background">
              <p className="text-text-secondary font-semibold">Average</p>
              <p className="text-2xl font-bold text-accent-blue">{battleAverage}</p>
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-background">
              <p className="text-text-secondary font-semibold">Strike Rate</p>
              <p className="text-2xl font-bold text-accent-blue">{strikeRate}</p>
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-background">
              <p className="text-text-secondary font-semibold">Fours</p>
              <p className="text-2xl font-bold text-perf-orange">{stats.totalFours}</p>
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-background">
              <p className="text-text-secondary font-semibold">Sixes</p>
              <p className="text-2xl font-bold text-perf-red">{stats.totalSixes}</p>
            </div>
          </div>
        </div>

        {/* Bowling Stats */}
        <div className="rounded-3xl border border-border bg-surface p-6">
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-border">
            <Activity className="w-5 h-5 text-perf-red" />
            <h2 className="text-xl font-bold text-white">Bowling</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-background">
              <p className="text-text-secondary font-semibold">Wickets</p>
              <p className="text-2xl font-bold text-white">{stats.totalWickets}</p>
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-background">
              <p className="text-text-secondary font-semibold">Overs</p>
              <p className="text-2xl font-bold text-white">{stats.totalOvers}</p>
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-background">
              <p className="text-text-secondary font-semibold">Runs Conceded</p>
              <p className="text-2xl font-bold text-perf-red">{stats.totalRunsConceded}</p>
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-background">
              <p className="text-text-secondary font-semibold">Economy</p>
              <p className="text-2xl font-bold text-accent-blue">{economy}</p>
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-background">
              <p className="text-text-secondary font-semibold">Matches</p>
              <p className="text-2xl font-bold text-white">{stats.matchesPlayed}</p>
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-background opacity-50">
              <p className="text-text-secondary font-semibold">--</p>
              <p className="text-sm text-text-muted">More metrics coming soon</p>
            </div>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="rounded-3xl border border-border bg-background/50 p-6">
        <p className="text-sm text-text-secondary">
          <span className="font-semibold text-white">Global Stats Notice:</span> These are your career statistics accumulated across all tournaments and matches where you linked your account. Stats update automatically after each match you play.
        </p>
      </div>
    </div>
  );
}
