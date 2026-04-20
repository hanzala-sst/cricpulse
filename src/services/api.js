import { matches, players, getTeamById, getPlayerCareerStats } from './mockData';

/**
 * Simulates a network request to fetch dashboard overview data
 */
export const fetchDashboardData = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      
      // Calculate Quick Stats
      const totalMatches = matches.length;
      let totalRuns = 0;
      let totalWickets = 0;

      matches.forEach(m => {
        if (m.derivedData?.team1) {
          totalRuns += m.derivedData.team1.totalRuns;
          totalWickets += m.derivedData.team1.wickets;
        }
        if (m.derivedData?.team2) {
          totalRuns += m.derivedData.team2.totalRuns;
          totalWickets += m.derivedData.team2.wickets;
        }
      });

      // Transform match data for UI
      const recentMatches = matches.map(m => ({
        id: m.id,
        date: m.date,
        type: m.type,
        team1Name: getTeamById(m.teams[0])?.name || m.teams[0],
        team2Name: getTeamById(m.teams[1])?.name || m.teams[1],
        team1Stats: m.derivedData?.team1,
        team2Stats: m.derivedData?.team2,
      })).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      // Transform player data. (Adding some fake variability for the UI display)
      const topPlayers = players.slice(0, 5).map((p, index) => {
        const stats = getPlayerCareerStats(p.id);
        return {
          id: p.id,
          name: p.name,
          role: p.role,
          teamShortName: getTeamById(p.teamId)?.shortName,
          // Faking variation so list isn't identical
          runs: stats.runs - (index * 50),
          average: (stats.average - index * 1.5).toFixed(1)
        };
      }).sort((a, b) => b.runs - a.runs);

      resolve({
        quickStats: {
          totalMatches,
          totalRuns,
          totalWickets
        },
        recentMatches,
        topPlayers
      });
    }, 1500); // 1.5s simulated network delay
  });
};

export const fetchPlayerProfile = (id) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const player = players.find(p => p.id === id);
      if (!player) return reject(new Error("Player not found"));
      
      const team = getTeamById(player.teamId);
      const overallStats = getPlayerCareerStats(id);
      
      // Mock chart series data (Performances over last 5 matches)
      const recentPerformances = [
        { match: 'M1', runs: 24, wickets: 0 },
        { match: 'M2', runs: 65, wickets: 1 },
        { match: 'M3', runs: 12, wickets: 2 },
        { match: 'M4', runs: 89, wickets: 0 },
        { match: 'M5', runs: 45, wickets: 1 },
      ];

      resolve({
         id: player.id,
         name: player.name,
         role: player.role,
         createdBy: player.createdBy,
         teamName: team?.name || 'Unknown Team',
         batting: {
           matches: 12,
           innings: 11,
           runs: overallStats.runs,
           average: overallStats.average,
           strikeRate: overallStats.strikeRate,
           highest: 89,
           fifties: 3,
         },
         bowling: {
           matches: 12,
           innings: 8,
           wickets: overallStats.wickets,
           economy: 7.2,
           best: '3/15',
           average: 22.4,
         },
         fielding: {
           catches: 8,
           runOuts: 2,
           stumpings: 0,
         },
         chartData: recentPerformances
      });
    }, 1000);
  });
};

export const fetchPlayersLeaderboard = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const leaderboard = players.map((player) => {
        const stats = getPlayerCareerStats(player.id);
        const team = getTeamById(player.teamId);

        return {
          id: player.id,
          name: player.name,
          role: player.role,
          createdBy: player.createdBy,
          teamName: team?.name || 'Unknown Team',
          teamShortName: team?.shortName || 'N/A',
          runs: stats.runs,
          wickets: stats.wickets,
          matches: 12, // Mock matches count
          average: stats.average,
          strikeRate: stats.strikeRate,
        };
      });

      resolve(leaderboard);
    }, 800);
  });
};
