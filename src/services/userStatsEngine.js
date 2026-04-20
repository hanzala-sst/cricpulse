/**
 * Global user stats management
 * Stats accumulate across all tournaments and matches
 */

export function getUserStatsKey(userId) {
  return `user-stats-${userId}`;
}

export function initializeUserStats(userId) {
  return {
    userId,
    matchesPlayed: 0,
    totalRuns: 0,
    totalBalls: 0,
    totalFours: 0,
    totalSixes: 0,
    totalWickets: 0,
    totalOvers: 0,
    totalRunsConceded: 0,
    updatedAt: new Date().toISOString(),
  };
}

export function loadUserStats(userId) {
  if (typeof window === 'undefined') return null;
  const key = getUserStatsKey(userId);
  const stored = localStorage.getItem(key);
  return stored ? JSON.parse(stored) : initializeUserStats(userId);
}

export function saveUserStats(stats) {
  if (typeof window === 'undefined') return;
  const key = getUserStatsKey(stats.userId);
  localStorage.setItem(key, JSON.stringify({
    ...stats,
    updatedAt: new Date().toISOString(),
  }));
}

export function updateUserStatsFromMatch(userId, matchStats) {
  const stats = loadUserStats(userId) || initializeUserStats(userId);

  stats.matchesPlayed += 1;
  stats.totalRuns += matchStats.runs || 0;
  stats.totalBalls += matchStats.balls || 0;
  stats.totalFours += matchStats.fours || 0;
  stats.totalSixes += matchStats.sixes || 0;
  stats.totalWickets += matchStats.wickets || 0;
  stats.totalOvers += matchStats.overs || 0;
  stats.totalRunsConceded += matchStats.runsConceded || 0;

  saveUserStats(stats);
  return stats;
}

export function calculateAverage(runs, dismissals) {
  return dismissals > 0 ? (runs / dismissals).toFixed(2) : '--';
}

export function calculateStrikeRate(runs, balls) {
  return balls > 0 ? ((runs / balls) * 100).toFixed(2) : '--';
}

export function calculateEconomy(runsConceded, overs) {
  return overs > 0 ? (runsConceded / overs).toFixed(2) : '--';
}
