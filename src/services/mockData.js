// mockData.js

// ---------------------------------------------
// PLAYERS
// ---------------------------------------------
export const players = [
  // CS Dept XI (t1)
  { id: 'p1', name: 'Rahul Sharma', role: 'batsman', teamId: 't1', createdBy: 'demo-user-1' },
  { id: 'p2', name: 'Vikas Kumar', role: 'batsman', teamId: 't1', createdBy: 'demo-user-2' },
  { id: 'p3', name: 'Amit Singh', role: 'all-rounder', teamId: 't1' },
  { id: 'p4', name: 'Priya Das', role: 'bowler', teamId: 't1', createdBy: 'demo-user-1' },
  { id: 'p5', name: 'Rohan Gupta', role: 'bowler', teamId: 't1' },
  
  // Mech Engg XI (t2)
  { id: 'p6', name: 'Sunil Yadav', role: 'batsman', teamId: 't2', createdBy: 'demo-user-2' },
  { id: 'p7', name: 'Deepak Patel', role: 'batsman', teamId: 't2' },
  { id: 'p8', name: 'Karan Mehra', role: 'all-rounder', teamId: 't2' },
  { id: 'p9', name: 'Arjun Reddy', role: 'bowler', teamId: 't2' },
  { id: 'p10', name: 'Mohammed Ali', role: 'bowler', teamId: 't2' },
];

export const teams = [
  { id: 't1', name: 'CS Dept XI', shortName: 'CSXI' },
  { id: 't2', name: 'Mech Engg XI', shortName: 'MEXI' },
  { id: 't3', name: 'Civil Dept', shortName: 'CIVIL' },
  { id: 't4', name: 'Electrical', shortName: 'ELEC' },
];

// ---------------------------------------------
// TOURNAMENTS
// ---------------------------------------------
export const tournaments = [
  {
    id: 'trn_1',
    name: 'Inter-College Championship 2026',
    teams: ['t1', 't2', 't3', 't4'],
    pointsTable: [
      { teamId: 't1', wins: 3, losses: 0, points: 6, nrr: "+1.56" },
      { teamId: 't2', wins: 2, losses: 1, points: 4, nrr: "+0.85" },
      { teamId: 't3', wins: 1, losses: 2, points: 2, nrr: "-0.45" },
      { teamId: 't4', wins: 0, losses: 3, points: 0, nrr: "-1.89" },
    ]
  }
];

// ---------------------------------------------
// MATCHES & BALL-BY-BALL
// ---------------------------------------------
// We provide a realistic sampling of deliveries to showcase structure.
export const matches = [
  {
    id: 'm1',
    tournamentId: 'trn_1',
    teams: ['t1', 't2'],
    date: '2026-04-18T14:30:00Z',
    type: 'tournament match',
    
    // Derived match data from the deliveries
    derivedData: {
      team1: { totalRuns: 145, wickets: 6, overs: 18.2 }, // e.g., CS Dept XI
      team2: { totalRuns: 0, wickets: 0, overs: 0 },      // Yet to bat
    },
    
    // Ordered chronological array of deliveries
    deliveries: [
      // OVER 1 (Powerplay) - Bowler: Arjun Reddy (p9)
      {
        matchId: 'm1',
        over: 0,
        ball: 1,
        batsmanId: 'p1',   // Rahul Sharma on strike
        bowlerId: 'p9',    // Arjun Reddy bowling
        runs: 0,
        isWicket: false,
        wicketType: null,
        extraType: null,
        phase: 'powerplay'
      },
      {
        matchId: 'm1',
        over: 0,
        ball: 2,
        batsmanId: 'p1',
        bowlerId: 'p9',
        runs: 4,           // Boundary!
        isWicket: false,
        wicketType: null,
        extraType: null,
        phase: 'powerplay'
      },
      {
        matchId: 'm1',
        over: 0,
        ball: 3,
        batsmanId: 'p1',
        bowlerId: 'p9',
        runs: 1,
        isWicket: false,
        wicketType: null,
        extraType: null, // No extra
        phase: 'powerplay'
      },
      {
        matchId: 'm1',
        over: 0,
        ball: 4,
        batsmanId: 'p2',  // Vikas Kumar now on strike
        bowlerId: 'p9',
        runs: 0,
        isWicket: false,
        wicketType: null,
        extraType: null,
        phase: 'powerplay'
      },
      {
        matchId: 'm1',
        over: 0,
        ball: 5,
        batsmanId: 'p2',
        bowlerId: 'p9',
        runs: 0,
        isWicket: true,       // Vikas is out
        wicketType: 'caught', // Caught in slips
        extraType: null,
        phase: 'powerplay'
      },
      {
        matchId: 'm1',
        over: 0,
        ball: 6,
        batsmanId: 'p3', // New batsman Amit Singh
        bowlerId: 'p9',
        runs: 1,         // gets off the mark
        isWicket: false,
        wicketType: null,
        extraType: 'leg-bye', // Runs off the pad
        phase: 'powerplay'
      },
      
      // ... skipping middle overs ...
      
      // OVER 19 (Death Overs)
      {
        matchId: 'm1',
        over: 18,
        ball: 1,
        batsmanId: 'p1',  // Rahul Sharma still playing
        bowlerId: 'p10',  // Mohammed Ali bowling death over
        runs: 6,          // Smash for six!
        isWicket: false,
        wicketType: null,
        extraType: null,
        phase: 'death'
      },
      {
        matchId: 'm1',
        over: 18,
        ball: 2,
        batsmanId: 'p1',
        bowlerId: 'p10',
        runs: 0,
        isWicket: true,       // Bowled him!
        wicketType: 'bowled', 
        extraType: null,
        phase: 'death'
      }
    ]
  },
  {
    id: 'm2',
    tournamentId: 'trn_1',
    teams: ['t1', 't3'], // CS Dept XI vs Civil Dept
    date: '2026-04-15T10:00:00Z',
    type: 'quick match',
    derivedData: {
      team1: { totalRuns: 165, wickets: 4, overs: 20 },
      team2: { totalRuns: 151, wickets: 8, overs: 20 },
    },
    deliveries: [] // Omitted for brevity, but structure is identical
  }
];

/**
 * Helper Mock functions simulation (To be replaced with Backend later)
 */

export const getMatchById = (id) => matches.find(m => m.id === id);
export const getPlayerById = (id) => players.find(p => p.id === id);
export const getTournamentById = (id) => tournaments.find(t => t.id === id);
export const getTeamById = (id) => teams.find(t => t.id === id);

// Simulated database queries for future statistical analysis

export const getPlayerCareerStats = (playerId) => {
  // We can write complex reduce pipelines here later extracting from all matches
  return { runs: 452, wickets: 12, average: 45.2, strikeRate: 142.5 };
};
