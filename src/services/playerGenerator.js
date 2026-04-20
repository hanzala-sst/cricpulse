/**
 * Generate default players for a team
 * Used when starting a tournament match without pre-assigned players
 */
export function generateDefaultPlayersForTeam(teamId, teamName) {
  const baseNames = [
    'Rahul', 'Vikas', 'Amit', 'Priya', 'Rohan',
    'Sunil', 'Deepak', 'Karan', 'Arjun', 'Mohammed',
    'Ananya', 'Nikhil', 'Ishita', 'Rajesh', 'Simran',
  ];

  const roles = ['Batter', 'Bowler', 'All-rounder'];

  const players = [];
  const playerCount = 11;

  for (let i = 0; i < playerCount; i++) {
    const randomName = baseNames[Math.floor(Math.random() * baseNames.length)];
    const randomRole = roles[i % 3]; // Distribute roles evenly

    players.push({
      id: `${teamId}-p${i + 1}`,
      name: `${randomName} ${i + 1}`,
      role: randomRole,
    });
  }

  return players;
}
