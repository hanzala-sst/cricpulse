import { initializeStandings, calculateStandings } from './standingsEngine';

const teams = [
  { id: 'rcb', name: 'Royal Challengers Bangalore', shortName: 'RCB' },
  { id: 'csk', name: 'Chennai Super Kings', shortName: 'CSK' },
  { id: 'mi', name: 'Mumbai Indians', shortName: 'MI' },
  { id: 'kkr', name: 'Kolkata Knight Riders', shortName: 'KKR' },
  { id: 'dc', name: 'Delhi Capitals', shortName: 'DC' },
  { id: 'srh', name: 'Sunrisers Hyderabad', shortName: 'SRH' },
  { id: 'rr', name: 'Rajasthan Royals', shortName: 'RR' },
  { id: 'pbks', name: 'Punjab Kings', shortName: 'PBKS' },
];

const scoreResults = [
  { teamAScore: 176, teamAWickets: 7, teamAOvers: '20.0', teamBScore: 171, teamBWickets: 9, teamBOvers: '20.0', winner: 'A', type: 'runs', margin: 5 },
  { teamAScore: 185, teamAWickets: 8, teamAOvers: '20.0', teamBScore: 189, teamBWickets: 5, teamBOvers: '20.0', winner: 'B', type: 'runs', margin: 4 },
  { teamAScore: 155, teamAWickets: 9, teamAOvers: '20.0', teamBScore: 157, teamBWickets: 4, teamBOvers: '18.5', winner: 'B', type: 'wickets', margin: 6 },
  { teamAScore: 142, teamAWickets: 10, teamAOvers: '19.4', teamBScore: 144, teamBWickets: 7, teamBOvers: '19.2', winner: 'B', type: 'wickets', margin: 3 },
  { teamAScore: 198, teamAWickets: 9, teamAOvers: '20.0', teamBScore: 212, teamBWickets: 4, teamBOvers: '20.0', winner: 'B', type: 'runs', margin: 14 },
  { teamAScore: 223, teamAWickets: 4, teamAOvers: '20.0', teamBScore: 218, teamBWickets: 8, teamBOvers: '20.0', winner: 'A', type: 'runs', margin: 5 },
  { teamAScore: 169, teamAWickets: 10, teamAOvers: '19.3', teamBScore: 171, teamBWickets: 6, teamBOvers: '19.1', winner: 'B', type: 'wickets', margin: 4 },
  { teamAScore: 187, teamAWickets: 8, teamAOvers: '20.0', teamBScore: 188, teamBWickets: 6, teamBOvers: '19.2', winner: 'B', type: 'wickets', margin: 4 },
  { teamAScore: 162, teamAWickets: 5, teamAOvers: '20.0', teamBScore: 160, teamBWickets: 10, teamBOvers: '19.4', winner: 'A', type: 'runs', margin: 2 },
  { teamAScore: 176, teamAWickets: 9, teamAOvers: '20.0', teamBScore: 178, teamBWickets: 6, teamBOvers: '19.5', winner: 'B', type: 'wickets', margin: 4 },
  { teamAScore: 154, teamAWickets: 10, teamAOvers: '19.1', teamBScore: 156, teamBWickets: 3, teamBOvers: '18.2', winner: 'B', type: 'wickets', margin: 7 },
  { teamAScore: 192, teamAWickets: 7, teamAOvers: '20.0', teamBScore: 190, teamBWickets: 8, teamBOvers: '20.0', winner: 'A', type: 'runs', margin: 2 },
  { teamAScore: 201, teamAWickets: 6, teamAOvers: '20.0', teamBScore: 202, teamBWickets: 8, teamBOvers: '19.3', winner: 'B', type: 'wickets', margin: 2 },
  { teamAScore: 178, teamAWickets: 7, teamAOvers: '20.0', teamBScore: 181, teamBWickets: 5, teamBOvers: '19.0', winner: 'B', type: 'wickets', margin: 5 },
  { teamAScore: 158, teamAWickets: 10, teamAOvers: '19.2', teamBScore: 160, teamBWickets: 4, teamBOvers: '18.5', winner: 'B', type: 'wickets', margin: 6 },
  { teamAScore: 212, teamAWickets: 4, teamAOvers: '20.0', teamBScore: 204, teamBWickets: 10, teamBOvers: '19.5', winner: 'A', type: 'runs', margin: 8 },
  { teamAScore: 220, teamAWickets: 9, teamAOvers: '20.0', teamBScore: 223, teamBWickets: 6, teamBOvers: '20.0', winner: 'B', type: 'runs', margin: 3 },
  { teamAScore: 189, teamAWickets: 7, teamAOvers: '20.0', teamBScore: 190, teamBWickets: 6, teamBOvers: '19.4', winner: 'B', type: 'wickets', margin: 4 },
  { teamAScore: 164, teamAWickets: 10, teamAOvers: '19.1', teamBScore: 166, teamBWickets: 4, teamBOvers: '18.4', winner: 'B', type: 'wickets', margin: 6 },
  { teamAScore: 175, teamAWickets: 8, teamAOvers: '20.0', teamBScore: 178, teamBWickets: 5, teamBOvers: '19.3', winner: 'B', type: 'wickets', margin: 5 },
  { teamAScore: 158, teamAWickets: 10, teamAOvers: '19.3', teamBScore: 159, teamBWickets: 4, teamBOvers: '18.0', winner: 'B', type: 'wickets', margin: 6 },
  { teamAScore: 200, teamAWickets: 6, teamAOvers: '20.0', teamBScore: 198, teamBWickets: 9, teamBOvers: '20.0', winner: 'A', type: 'runs', margin: 2 },
  { teamAScore: 131, teamAWickets: 10, teamAOvers: '18.0', teamBScore: 132, teamBWickets: 5, teamBOvers: '17.2', winner: 'B', type: 'wickets', margin: 5 },
  { teamAScore: 210, teamAWickets: 6, teamAOvers: '20.0', teamBScore: 204, teamBWickets: 8, teamBOvers: '20.0', winner: 'A', type: 'runs', margin: 6 },
  { teamAScore: 186, teamAWickets: 7, teamAOvers: '20.0', teamBScore: 187, teamBWickets: 5, teamBOvers: '19.4', winner: 'B', type: 'wickets', margin: 5 },
  { teamAScore: 202, teamAWickets: 8, teamAOvers: '20.0', teamBScore: 203, teamBWickets: 7, teamBOvers: '19.4', winner: 'B', type: 'wickets', margin: 3 },
  { teamAScore: 149, teamAWickets: 10, teamAOvers: '19.1', teamBScore: 150, teamBWickets: 6, teamBOvers: '18.4', winner: 'B', type: 'wickets', margin: 4 },
  { teamAScore: 172, teamAWickets: 10, teamAOvers: '19.5', teamBScore: 173, teamBWickets: 7, teamBOvers: '19.1', winner: 'B', type: 'wickets', margin: 3 },
];

const fixtures = teams.reduce((matches, teamA, i) => {
  for (let j = i + 1; j < teams.length; j += 1) {
    const teamB = teams[j];
    const result = scoreResults[matches.length];

    matches.push({
      id: `cpl-${matches.length + 1}`,
      teamA,
      teamB,
      status: 'completed',
      result: {
        winner: result.winner,
        type: result.type,
        margin: result.margin,
        teamAScore: result.teamAScore,
        teamAWickets: result.teamAWickets,
        teamAOvers: result.teamAOvers,
        teamBScore: result.teamBScore,
        teamBWickets: result.teamBWickets,
        teamBOvers: result.teamBOvers,
      },
    });
  }

  return matches;
}, []);

const mockTournament = {
  id: 'cricpulse-pl',
  name: 'CricPulse Premier League',
  teams,
  status: 'completed',
  createdAt: '2026-04-10T08:00:00Z',
  fixtures,
  matches: fixtures,
  standings: calculateStandings(fixtures, initializeStandings(teams), 20),
};

mockTournament.pointsTable = mockTournament.standings;
mockTournament.matches = mockTournament.fixtures;

export default mockTournament;
