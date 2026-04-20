/**
 * Standings Engine: Manages tournament standings and points table calculations
 * Points System:
 * - Win: 2 points
 * - Loss: 0 points
 * - Tie: 1 point each
 * 
 * NRR Calculation:
 * NRR = (runsScored / oversFaced) - (runsConceded / oversBowled)
 */

/**
 * Initialize standings for all teams in a tournament
 * @param {Array} teams - Array of team objects with { id, name }
 * @returns {Array} Standings array with team stats
 */
export function initializeStandings(teams) {
  return teams.map(team => ({
    teamId: team.id,
    teamName: team.name,
    matchesPlayed: 0,
    wins: 0,
    losses: 0,
    points: 0,
    runsScored: 0,
    oversFaced: 0,
    runsConceded: 0,
    oversBowled: 0,
    nrr: 0
  }));
}

/**
 * Convert cricket overs format (X.Y) to decimal (X + Y/6)
 * E.g., "5.3" = 5 + 3/6 = 5.5 overs
 * @param {String|Number} oversString - Overs in format "X.Y" or decimal number
 * @returns {Number} Overs in decimal format
 */
function convertOversToDecimal(oversString) {
  if (!oversString) return 0;
  if (typeof oversString === 'number') return oversString;
  
  const parts = String(oversString).split('.');
  if (parts.length !== 2) return 0;
  
  const fullOvers = parseInt(parts[0], 10) || 0;
  const balls = parseInt(parts[1], 10) || 0;
  return fullOvers + (balls / 6);
}

/**
 * Calculate standings based on all completed fixtures
 * @param {Array} fixtures - Array of fixture objects with status and result
 * @param {Array} standings - Current standings array
 * @param {Number} matchOvers - Default overs per match (e.g., 20 for T20)
 * @returns {Array} Updated standings sorted by points (desc) then NRR (desc)
 */
export function calculateStandings(fixtures, standings, matchOvers = 20) {
  // Create a copy to avoid mutating original
  const updatedStandings = JSON.parse(JSON.stringify(standings));

  // Process all completed fixtures
  fixtures.forEach(fixture => {
    if (fixture.status === 'completed' && fixture.result) {
      const teamA = updatedStandings.find(s => s.teamId === fixture.teamA.id);
      const teamB = updatedStandings.find(s => s.teamId === fixture.teamB.id);

      if (!teamA || !teamB) return;

      // Increment matches played
      teamA.matchesPlayed += 1;
      teamB.matchesPlayed += 1;

      // Extract match result data
      const result = fixture.result;
      const teamAScore = result.teamAScore || 0;
      const teamBScore = result.teamBScore || 0;
      const teamAWickets = result.teamAWickets !== undefined ? result.teamAWickets : 0;
      const teamBWickets = result.teamBWickets !== undefined ? result.teamBWickets : 0;
      
      // Convert overs from "X.Y" format to decimal
      let teamAOversDecimal = convertOversToDecimal(result.teamAOvers);
      let teamBOversDecimal = convertOversToDecimal(result.teamBOvers);

      // Update Team A stats (batting first, bowling second)
      teamA.runsScored += teamAScore;
      // If Team A got all out (10 wickets), count full overs; otherwise count actual overs
      teamA.oversFaced += teamAWickets >= 10 ? matchOvers : teamAOversDecimal;
      teamA.runsConceded += teamBScore;
      // If Team B got all out, count full overs; otherwise count actual overs
      teamA.oversBowled += teamBWickets >= 10 ? matchOvers : teamBOversDecimal;

      // Update Team B stats (batting second, bowling first)
      teamB.runsScored += teamBScore;
      // If Team B got all out, count full overs; otherwise count actual overs
      teamB.oversFaced += teamBWickets >= 10 ? matchOvers : teamBOversDecimal;
      teamB.runsConceded += teamAScore;
      // If Team A got all out, count full overs; otherwise count actual overs
      teamB.oversBowled += teamAWickets >= 10 ? matchOvers : teamAOversDecimal;

      // Update points based on result
      if (result.type === 'tie') {
        // Tie: 1 point each
        teamA.points += 1;
        teamB.points += 1;
      } else if (result.winner === 'A') {
        // Team A wins: +2 points
        teamA.wins += 1;
        teamA.points += 2;
        teamB.losses += 1;
      } else if (result.winner === 'B') {
        // Team B wins: +2 points
        teamB.wins += 1;
        teamB.points += 2;
        teamA.losses += 1;
      }
    }
  });

  // Calculate NRR for all teams
  updatedStandings.forEach(team => {
    team.nrr = calculateTeamNRR(team);
  });

  // Sort by points descending (primary), then by NRR descending (secondary)
  return updatedStandings.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    return b.nrr - a.nrr;
  });
}

/**
 * Calculate NRR for a single team
 * NRR = (runsScored / oversFaced) - (runsConceded / oversBowled)
 * @param {Object} team - Team standing object
 * @returns {Number} NRR value
 */
export function calculateTeamNRR(team) {
  const runsPerOverScored = team.oversFaced > 0 ? team.runsScored / team.oversFaced : 0;
  const runsPerOverConceded = team.oversBowled > 0 ? team.runsConceded / team.oversBowled : 0;
  return runsPerOverScored - runsPerOverConceded;
}
