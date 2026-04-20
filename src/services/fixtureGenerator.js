/**
 * Generate round-robin tournament fixtures
 * Every team plays every other team once
 */
export function generateRoundRobinFixtures(teams) {
  if (!teams || teams.length < 2) {
    return [];
  }

  const fixtures = [];
  const teamCount = teams.length;

  // Round-robin algorithm
  for (let i = 0; i < teamCount; i++) {
    for (let j = i + 1; j < teamCount; j++) {
      const matchId = `match-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      fixtures.push({
        id: matchId,
        teamA: {
          id: teams[i].id,
          name: teams[i].name,
        },
        teamB: {
          id: teams[j].id,
          name: teams[j].name,
        },
        status: 'upcoming', // upcoming | in-progress | completed
        result: null, // { winner: 'A' | 'B', margin: number, type: 'runs' | 'wickets' }
        createdAt: new Date().toISOString(),
      });
    }
  }

  return fixtures;
}

/**
 * Calculate total number of matches in round-robin
 */
export function calculateTotalMatches(teamCount) {
  // nC2 = n * (n - 1) / 2
  return (teamCount * (teamCount - 1)) / 2;
}
