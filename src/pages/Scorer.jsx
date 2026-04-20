import { useState, useMemo, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { DELIVERY_TYPES, WICKET_TYPES, ZERO_RUN_WICKETS, createBall, calculateScore } from '../services/scoringEngine';
import { compileScorecard } from '../services/matchEngine';
import { calculateStandings } from '../services/standingsEngine';
import { getPersistedTournament, persistTournament } from '../services/tournamentStorage';
import { updateUserStatsFromMatch } from '../services/userStatsEngine';

/**
 * Advanced Scorer Component handling overarching match state,
 * player assignments, innings progression, and live scorecards.
 */
export default function Scorer() {
  const location = useLocation();
  const navigate = useNavigate();

  // Basic Routing Safeguard
  useEffect(() => {
    if (!location.state) {
      navigate('/setup-match');
    }
  }, [location, navigate]);

  const matchConfig = location.state || {
    teamA: { name: 'Team A', players: [] },
    teamB: { name: 'Team B', players: [] },
    overs: 20,
    battingFirst: 'A'
  };

  // Tournament match data (if coming from tournament fixture)
  const tournamentMatch = location.state?.tournamentMatch || null;

  // --- MATCH OVERARCHING STATE ---
  const [activeView, setActiveView] = useState('scorer'); // 'scorer' | 'scorecard'
  const [currentInnings, setCurrentInnings] = useState(1);
  const [battingTeamRef, setBattingTeamRef] = useState(matchConfig.battingFirst || 'A'); 

  const [innings1Balls, setInnings1Balls] = useState([]);
  const [innings2Balls, setInnings2Balls] = useState([]);

  // Player assignments
  const [strikerId, setStrikerId] = useState('');
  const [nonStrikerId, setNonStrikerId] = useState('');
  const [bowlerId, setBowlerId] = useState('');
  const [previousBowlerId, setPreviousBowlerId] = useState('');
  
  // Track dismissed players to prevent re-selection
  const [outPlayers, setOutPlayers] = useState([]);
  const [strikerLocked, setStrikerLocked] = useState(false);
  const [nonStrikerLocked, setNonStrikerLocked] = useState(false);
  const [bowlerLocked, setBowlerLocked] = useState(false);

  // Control Flag
  const [isInnings1Complete, setIsInnings1Complete] = useState(false);
  const [isMatchComplete, setIsMatchComplete] = useState(false);
  const [matchResult, setMatchResult] = useState(null); // { winner: 'A'|'B', margin: number, type: 'runs'|'wickets'|'tie' }


  // Flexible input states
  const [selectedType, setSelectedType] = useState(DELIVERY_TYPES.NORMAL);
  const [selectedRuns, setSelectedRuns] = useState(0);
  const [selectedWicket, setSelectedWicket] = useState(null);

  // --- DERIVED MATCH ENTITIES ---
  const battingTeam = battingTeamRef === 'A' ? matchConfig.teamA : matchConfig.teamB;
  const bowlingTeam = battingTeamRef === 'A' ? matchConfig.teamB : matchConfig.teamA;
  const currentBalls = currentInnings === 1 ? innings1Balls : innings2Balls;
  
  // Team references for result display
  const team1 = matchConfig.battingFirst === 'A' ? matchConfig.teamA : matchConfig.teamB; // First innings team
  const team2 = matchConfig.battingFirst === 'A' ? matchConfig.teamB : matchConfig.teamA; // Chasing team

  // Calculate scores for both innings
  const innings1Score = useMemo(() => calculateScore(innings1Balls), [innings1Balls]);
  const innings2Score = useMemo(() => calculateScore(innings2Balls), [innings2Balls]);
  const currentScore = useMemo(() => calculateScore(currentBalls), [currentBalls]);
  const { totalRuns, wickets, legalBalls, totalExtras, overs } = currentScore;
  
  // Calculate scorecards for both innings
  const innings1Scorecard = useMemo(() => {
    const teamA = matchConfig.battingFirst === 'A' ? matchConfig.teamA : matchConfig.teamB;
    const teamB = matchConfig.battingFirst === 'A' ? matchConfig.teamB : matchConfig.teamA;
    return compileScorecard(innings1Balls, teamA.players, teamB.players);
  }, [innings1Balls, matchConfig]);
  
  const innings2Scorecard = useMemo(() => {
    const teamA = matchConfig.battingFirst === 'A' ? matchConfig.teamA : matchConfig.teamB;
    const teamB = matchConfig.battingFirst === 'A' ? matchConfig.teamB : matchConfig.teamA;
    return compileScorecard(innings2Balls, teamB.players, teamA.players);
  }, [innings2Balls, matchConfig]);
  
  // For current view, use the appropriate scorecard
  const { batterStats, bowlerStats, extras } = useMemo(() => compileScorecard(currentBalls, battingTeam.players, bowlingTeam.players), [currentBalls, battingTeam, bowlingTeam]);


  // Determine if free hit is active
  const isFreeHitActive = useMemo(() => {
    for (let i = currentBalls.length - 1; i >= 0; i--) {
      if (currentBalls[i].isLegalBall) return false;
      if (currentBalls[i].triggersFreeHit) return true;
    }
    return false;
  }, [currentBalls]);

  // Handle Innings Limits and Match Completion
  useEffect(() => {
    // Innings 1 completion: 10 wickets OR overs limit reached
    if (currentInnings === 1 && (wickets >= 10 || legalBalls >= matchConfig.overs * 6)) {
      setIsInnings1Complete(true);
    }

    // Innings 2 completion and match end:
    // - 10 wickets OR overs limit reached OR
    // - target chased (innings2Score >= innings1Score + 1)
    if (currentInnings === 2) {
      const targetScore = innings1Score.totalRuns + 1;
      const targetChased = innings2Score.totalRuns >= targetScore;
      const oversCompleted = innings2Score.legalBalls >= matchConfig.overs * 6;
      const allOutInnings2 = innings2Score.wickets >= 10;

      if (allOutInnings2 || oversCompleted || targetChased) {
        setIsMatchComplete(true);

        // Determine match result based ONLY on innings scores
        if (innings2Score.totalRuns > innings1Score.totalRuns) {
          // Team 2 (chasing team) wins - margin by wickets (10 - innings2 wickets)
          setMatchResult({
            winner: 'team2',
            margin: 10 - innings2Score.wickets,
            type: 'wickets'
          });
        } else if (innings2Score.totalRuns < innings1Score.totalRuns) {
          // Team 1 (defending team) wins - margin by runs (difference)
          setMatchResult({
            winner: 'team1',
            margin: innings1Score.totalRuns - innings2Score.totalRuns,
            type: 'runs'
          });
        } else {
          // Match tied
          setMatchResult({
            winner: null,
            margin: 0,
            type: 'tie'
          });
        }
      }
    }
  }, [innings1Score, innings2Score, currentInnings, matchConfig.overs, battingTeamRef]);


  // Handle Tournament Match Completion
  useEffect(() => {
    if (isMatchComplete && matchResult && tournamentMatch) {
      const tournament = getPersistedTournament(tournamentMatch.tournamentId);
      if (!tournament) return;

      const matchIndex = tournament.fixtures.findIndex((m) => m.id === tournamentMatch.matchId);
      if (matchIndex === -1) return;

      // Compile scorecards for both innings
      const innings1Scorecard = compileScorecard(innings1Balls, matchConfig.battingFirst === 'A' ? matchConfig.teamA.players : matchConfig.teamB.players, matchConfig.battingFirst === 'A' ? matchConfig.teamB.players : matchConfig.teamA.players);
      const innings2Scorecard = compileScorecard(innings2Balls, matchConfig.battingFirst === 'A' ? matchConfig.teamB.players : matchConfig.teamA.players, matchConfig.battingFirst === 'A' ? matchConfig.teamA.players : matchConfig.teamB.players);

      // Update match result
      tournament.fixtures[matchIndex].status = 'completed';
      tournament.fixtures[matchIndex].result = {
        winner: matchResult.winner === 'team1' ? 'A' : matchResult.winner === 'team2' ? 'B' : null,
        margin: matchResult.margin,
        type: matchResult.type,
        teamAScore: innings1Score.totalRuns,
        teamBScore: innings2Score.totalRuns,
        teamAWickets: innings1Score.wickets,
        teamBWickets: innings2Score.wickets,
        teamAOvers: innings1Score.overs,
        teamBOvers: innings2Score.overs,
      };

      // Store scorecards for stats aggregation
      tournament.fixtures[matchIndex].scorecard = {
        innings1: innings1Scorecard,
        innings2: innings2Scorecard,
        batterStats: [...innings1Scorecard.batterStats, ...innings2Scorecard.batterStats],
        bowlerStats: [...innings1Scorecard.bowlerStats, ...innings2Scorecard.bowlerStats],
      };

      // Update global user stats for linked players
      const batterStats = [...innings1Scorecard.batterStats, ...innings2Scorecard.batterStats];
      const bowlerStats = [...innings1Scorecard.bowlerStats, ...innings2Scorecard.bowlerStats];
      const processedUserIds = new Set();

      // Process batting stats
      batterStats.forEach((stat) => {
        const player = tournament.teams
          .flatMap((t) => t.players || [])
          .find((p) => p.id === stat.id);

        if (player?.userId && !processedUserIds.has(player.userId)) {
          processedUserIds.add(player.userId);
          
          const matchStats = {
            runs: stat.runs || 0,
            balls: stat.balls || 0,
            fours: stat.fours || 0,
            sixes: stat.sixes || 0,
            wickets: 0,
            overs: 0,
            runsConceded: 0,
          };

          updateUserStatsFromMatch(player.userId, matchStats);
        }
      });

      // Process bowling stats (separate pass for runs conceded)
      processedUserIds.clear();
      bowlerStats.forEach((stat) => {
        const player = tournament.teams
          .flatMap((t) => t.players || [])
          .find((p) => p.id === stat.id);

        if (player?.userId && !processedUserIds.has(player.userId)) {
          processedUserIds.add(player.userId);
          
          const matchStats = {
            runs: 0,
            balls: 0,
            fours: 0,
            sixes: 0,
            wickets: stat.wickets || 0,
            overs: stat.overs || 0,
            runsConceded: stat.runs || 0,
          };

          updateUserStatsFromMatch(player.userId, matchStats);
        }
      });

      // Recalculate standings
      tournament.standings = calculateStandings(tournament.fixtures, tournament.standings || [], matchConfig.overs);
      tournament.status = 'live';

      persistTournament(tournament);
    }
  }, [isMatchComplete, matchResult, tournamentMatch, innings1Score, innings2Score, innings1Balls, innings2Balls, matchConfig, matchConfig.overs]);


  // --- UI CONSTRAINTS ---
  const isWicketDisabled = (type) => {
    if (isFreeHitActive || selectedType === DELIVERY_TYPES.NO_BALL || selectedType === DELIVERY_TYPES.WIDE) {
      if (ZERO_RUN_WICKETS.includes(type)) return true;
    }
    return false;
  };

  useEffect(() => {
    // Move wicket reset out of render to avoid side effects during render phase.
    if (selectedWicket && isWicketDisabled(selectedWicket)) {
      setSelectedWicket(null);
    }
  }, [selectedWicket, selectedType, isFreeHitActive]);

  // --- ACTIONS ---
  const handleAddDelivery = () => {
    if (!strikerId || !nonStrikerId || !bowlerId) return alert('Please assign Striker, Non-striker, and Bowler first.');
    if (strikerId === nonStrikerId) return alert('Striker and Non-striker cannot be the same player.');

    // Lock batting positions and bowler after the first delivery is recorded.
    setStrikerLocked(true);
    setNonStrikerLocked(true);
    setBowlerLocked(true);

    const newBall = createBall(selectedType, selectedRuns, selectedWicket, isFreeHitActive, strikerId, nonStrikerId, bowlerId); // Fielder null for now
    
    if (currentInnings === 1) {
      setInnings1Balls(prev => [...prev, newBall]);
    } else {
      setInnings2Balls(prev => [...prev, newBall]);
    }
    
    // Auto-swap strike on odd runs using the ball result itself.
    if ((newBall.runs % 2 !== 0 && selectedType !== DELIVERY_TYPES.WIDE) && !newBall.isWicket) {
       const temp = strikerId;
       setStrikerId(nonStrikerId);
       setNonStrikerId(temp);
    }
    
    const nextLegalBalls = legalBalls + (newBall.isLegalBall ? 1 : 0);
    // Auto-swap strike on over completion & keep batters locked (they remain in for the next over).
    // Only unlock bowler so user must select a new bowler for the next over.
    if (newBall.isLegalBall && nextLegalBalls % 6 === 0) {
       setPreviousBowlerId(bowlerId);
       
       const temp = strikerId;
       setStrikerId(nonStrikerId);
       setNonStrikerId(temp);
       
       // Force user to pick next bowler for new over
       setBowlerId('');
       // Keep striker and non-striker locked - they continue batting in the next over
       // Only unlock bowler so user must select a new one
       setBowlerLocked(false);
    }

    // Handlers for Wickets: only striker is replaced, non-striker stays locked and continues batting
    if (newBall.isWicket) {
      if (newBall.strikerId) setOutPlayers(prev => [...prev, newBall.strikerId]);
      setStrikerId(''); 
      // Only unlock striker so new batsman can be selected to replace the dismissed one
      setStrikerLocked(false);
      // Non-striker remains locked - they continue in the same position
    }

    // Reset flex inputs
    setSelectedType(DELIVERY_TYPES.NORMAL);
    setSelectedRuns(0);
    setSelectedWicket(null);
  };

  const handleStartInnings2 = () => {
    setCurrentInnings(2);
    setBattingTeamRef(battingTeamRef === 'A' ? 'B' : 'A');
    setStrikerId('');
    setNonStrikerId('');
    setBowlerId('');
    setPreviousBowlerId('');
    setOutPlayers([]); 
    setStrikerLocked(false);
    setNonStrikerLocked(false);
    setBowlerLocked(false);
    setIsInnings1Complete(false);
    setActiveView('scorer');
  };

  if (!location.state) return null; // Wait for redirect to occur

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 my-8 card">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6 gap-4">
        <div>
           <h2 className="text-2xl font-display font-bold text-white leading-tight">Live Match</h2>
           <p className="text-text-secondary">{matchConfig.teamA.name} vs {matchConfig.teamB.name} • Innings {currentInnings}</p>
        </div>
        
        <div className="flex items-center gap-3">
          {isFreeHitActive && (
            <span className="px-3 py-1 bg-perf-green/20 text-perf-green rounded-full text-sm font-bold uppercase tracking-wider animate-pulse">
              Free Hit
            </span>
          )}
          <div className="bg-surface border border-border rounded-lg p-1 flex">
            <button 
              onClick={() => setActiveView('scorer')}
              className={`px-4 py-1.5 rounded-md text-sm font-bold ${activeView === 'scorer' ? 'bg-primary text-white' : 'text-text-secondary hover:text-white'}`}
            >
              Scorer
            </button>
            <button 
              onClick={() => setActiveView('scorecard')}
              className={`px-4 py-1.5 rounded-md text-sm font-bold ${activeView === 'scorecard' ? 'bg-primary text-white' : 'text-text-secondary hover:text-white'}`}
            >
              Scorecard
            </button>
          </div>
        </div>
      </div>

      {isMatchComplete && (
        <div className="p-6 bg-accent-blue/20 text-accent-blue font-bold rounded-lg mb-8 border border-accent-blue/30">
          <div className="text-center mb-4">
            <p className="text-2xl mb-2">Match Finished!</p>
            <p className="text-sm text-white">
              {matchResult?.type === 'tie'
                ? 'Match tied!'
                : `${matchResult?.winner === 'team1' ? team1.name : team2.name} won by ${matchResult?.margin} ${matchResult?.type === 'runs' ? 'runs' : 'wickets'}`}
            </p>
          </div>
          <div className="flex gap-3 justify-center flex-wrap">
            <button
              onClick={() => navigate(`/tournament/${tournamentMatch?.tournamentId}`, { state: { isFromScorer: true } })}
              className="px-6 py-2 bg-accent-blue text-background font-bold rounded-lg hover:bg-accent-blue/90 transition"
            >
              Back to Tournament
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-6 py-2 bg-surface text-white font-bold rounded-lg border border-border hover:border-accent-blue/50 transition"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      )}
      
      {/* ----------------- SCORER VIEW ----------------- */}
      {activeView === 'scorer' && (
        <div className="space-y-8 animate-fade-in">
          {/* SCORE DISPLAY */}
          <div className="bg-surfaceHover border border-border rounded-xl p-8 text-center relative overflow-hidden">
            <p className="text-sm text-text-secondary uppercase tracking-widest font-bold mb-2">
               {battingTeam.name}
            </p>
            <div className="flex justify-center items-baseline gap-2 mb-2">
              <span className="text-6xl font-display font-black text-white">{totalRuns}</span>
              <span className="text-3xl font-bold text-text-muted">/{wickets}</span>
            </div>
            
            <div className="flex justify-center flex-wrap gap-6 mt-4 pt-4 border-t border-border/50 relative z-10">
              <p className="text-sm font-mono text-text-secondary">
                 Overs: <span className="text-accent-blue font-bold text-lg">{overs}</span><span className="text-xs text-text-muted">/{matchConfig.overs}</span>
              </p>
              <p className="text-sm font-mono text-text-secondary">
                 Legal Balls: <span className="text-accent-blue font-bold text-lg">{legalBalls}</span>
              </p>
              <p className="text-sm font-mono text-text-secondary">
                 Extras: <span className="text-perf-green font-bold text-lg">{totalExtras}</span>
              </p>
              {currentInnings === 2 && (
                 <p className="text-sm font-mono font-bold text-perf-orange bg-perf-orange/10 px-3 py-1 rounded">
                   Target: {calculateScore(innings1Balls).totalRuns + 1}
                 </p>
              )}
            </div>
          </div>

          {/* ACTIVE PLAYERS TOP SECTION */}
          {!isInnings1Complete && !isMatchComplete && (
            <div className="bg-surface border border-border rounded-xl p-4 flex flex-wrap justify-between items-center text-sm shadow-sm">
              <div className="flex space-x-6">
                <div>
                  <span className="text-text-muted block text-xs uppercase font-bold tracking-wider">Current Striker</span>
                  <span className="text-white font-bold">
                    {strikerId ? (
                      <Link to={`/player/${strikerId}`} className="hover:text-accent-blue transition-colors cursor-pointer">
                        {battingTeam.players.find(p => p.id === strikerId)?.name}*
                      </Link>
                    ) : '--'}
                  </span>
                  {strikerId && <span className="ml-2 text-xs text-text-secondary">({batterStats.find(b => b.id === strikerId)?.runs || 0} runs)</span>}
                </div>
                <div>
                  <span className="text-text-muted block text-xs uppercase font-bold tracking-wider">Non-Striker</span>
                  <span className="text-text-secondary font-medium">
                    {nonStrikerId ? (
                      <Link to={`/player/${nonStrikerId}`} className="hover:text-accent-blue transition-colors cursor-pointer">
                        {battingTeam.players.find(p => p.id === nonStrikerId)?.name}
                      </Link>
                    ) : '--'}
                  </span>
                </div>
              </div>
              <div className="flex space-x-6 border-l border-border/50 pl-6">
                <div>
                  <span className="text-text-muted block text-xs uppercase font-bold tracking-wider">Current Bowler</span>
                  <span className="text-white font-bold">
                    {bowlerId ? (
                      <Link to={`/player/${bowlerId}`} className="hover:text-accent-blue transition-colors cursor-pointer">
                        {bowlingTeam.players.find(p => p.id === bowlerId)?.name}
                      </Link>
                    ) : '--'}
                  </span>
                </div>
                <div>
                  <span className="text-text-muted block text-xs uppercase font-bold tracking-wider">Prev Bowler</span>
                  <span className="text-text-secondary font-medium">
                    {previousBowlerId ? (
                      <Link to={`/player/${previousBowlerId}`} className="hover:text-white transition-colors cursor-pointer">
                        {bowlingTeam.players.find(p => p.id === previousBowlerId)?.name}
                      </Link>
                    ) : 'None'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* CORE CONTROL AREA */}
          {!isMatchComplete && (
            <>
              {isInnings1Complete ? (
                <div className="text-center bg-surface p-8 rounded-xl border border-border">
                  <h3 className="text-2xl font-bold text-white mb-4">Innings 1 Complete</h3>
                  <p className="text-text-secondary mb-6">Target: {totalRuns + 1}</p>
                  <button onClick={handleStartInnings2} className="btn-primary py-3 px-8 text-lg text-white font-bold">
                    Start Innings 2
                  </button>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-8">
                  
                  {/* Setup Interface */}
                  <div className="bg-surface border border-border rounded-xl p-6">
                    <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-4 border-b border-border pb-2">Player Selection</h3>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs text-text-muted mb-1 uppercase font-semibold">Striker</label>
                        <select 
                          value={strikerId} 
                          onChange={e => setStrikerId(e.target.value)} 
                          disabled={strikerLocked}
                          className="w-full bg-surfaceHover border border-border rounded p-2 text-white outline-none focus:border-accent-blue disabled:opacity-50"
                        >
                          <option value="">Select Striker...</option>
                          {battingTeam.players.filter(p => !outPlayers.includes(p.id)).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-text-muted mb-1 uppercase font-semibold">Non-Striker</label>
                        <select 
                          value={nonStrikerId} 
                          onChange={e => setNonStrikerId(e.target.value)} 
                          disabled={nonStrikerLocked}
                          className="w-full bg-surfaceHover border border-border rounded p-2 text-white outline-none focus:border-accent-blue disabled:opacity-50"
                        >
                          <option value="">Select Non-Striker...</option>
                          {battingTeam.players.filter(p => !outPlayers.includes(p.id)).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-text-muted mb-1 uppercase font-semibold">Bowler</label>
                        <select 
                          value={bowlerId} 
                          onChange={e => setBowlerId(e.target.value)} 
                          disabled={bowlerLocked}
                          className="w-full bg-surfaceHover border border-border rounded p-2 text-white outline-none focus:border-perf-red disabled:opacity-50"
                        >
                          <option value="">Select Bowler...</option>
                          {bowlingTeam.players.filter(p => p.id !== previousBowlerId).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Input System */}
                  <div className="bg-surface border border-border rounded-xl p-6 relative">
                     {(!strikerId || !nonStrikerId || !bowlerId) && (
                       <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-20 flex items-center justify-center rounded-xl">
                          <p className="text-white font-bold">Assign players to unlock input</p>
                       </div>
                     )}
                     <div className="space-y-5">
                      {/* Delivery Type */}
                      <div>
                        <p className="text-xs font-semibold text-text-secondary uppercase tracking-widest mb-2">1. Delivery</p>
                        <div className="flex flex-wrap gap-2">
                          {[{id: DELIVERY_TYPES.NORMAL, label: 'N'}, {id: DELIVERY_TYPES.WIDE, label: 'WD'}, {id: DELIVERY_TYPES.NO_BALL, label: 'NB'}, {id: DELIVERY_TYPES.BYE, label: 'B'}, {id: DELIVERY_TYPES.LEG_BYE, label: 'LB'}].map(type => (
                            <button key={type.id} onClick={() => setSelectedType(type.id)} className={`btn-secondary text-sm px-3 py-1.5 ${selectedType === type.id ? 'bg-primary text-white border-primary' : ''}`}>
                              {type.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Runs */}
                      <div>
                        <p className="text-xs font-semibold text-text-secondary uppercase tracking-widest mb-2">2. Runs</p>
                        <div className="flex flex-wrap gap-2">
                          {[0, 1, 2, 3, 4, 6].map(run => (
                            <button key={run} onClick={() => setSelectedRuns(run)} className={`btn-secondary min-w-[40px] text-sm px-2 py-1.5 ${selectedRuns === run ? 'bg-accent-blue text-background border-accent-blue' : ''}`}>
                              {run}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Wicket */}
                      <div>
                        <p className="text-xs font-semibold text-text-secondary uppercase tracking-widest mb-2">3. Wicket</p>
                        <div className="flex flex-wrap gap-2">
                          <button onClick={() => setSelectedWicket(null)} className={`btn-secondary text-sm px-3 py-1.5 ${selectedWicket === null ? 'bg-surfaceHover text-white' : ''}`}>
                            None
                          </button>
                          {[{id: WICKET_TYPES.BOWLED, label: 'B'}, {id: WICKET_TYPES.CAUGHT, label: 'C'}, {id: WICKET_TYPES.LBW, label: 'LBW'}, {id: WICKET_TYPES.STUMPED, label: 'ST'}, {id: WICKET_TYPES.RUNOUT, label: 'RO'}].map(type => {
                            const disabled = isWicketDisabled(type.id);
                            return (
                              <button key={type.id} onClick={() => !disabled && setSelectedWicket(type.id)} disabled={disabled} className={`btn-secondary text-sm px-3 py-1.5 ${disabled ? 'opacity-30 cursor-not-allowed' : ''} ${selectedWicket === type.id ? 'bg-perf-red text-white border-perf-red' : 'text-perf-red border-perf-red/30'}`}>
                                {type.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <button onClick={handleAddDelivery} className="w-full py-3 bg-primary text-white font-bold rounded-lg mt-2">
                        Add Delivery
                      </button>
                    </div>
                  </div>

                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ----------------- SCORECARD VIEW ----------------- */}
      {activeView === 'scorecard' && (
        <div className="animate-fade-in mt-4 space-y-8">
          {/* Match Result - Show when match is complete */}
          {isMatchComplete && matchResult && (
            <div className={`p-6 rounded-lg font-bold text-center text-2xl border ${
              matchResult.type === 'tie'
                ? 'bg-accent-blue/20 text-accent-blue border-accent-blue/30'
                : 'bg-perf-green/20 text-perf-green border-perf-green/30'
            }`}>
              {matchResult.type === 'tie' 
                ? '🟦 Match Tied!' 
                : (() => {
                  const winnerTeam = matchResult.winner === 'team2' ? team2.name : team1.name;
                  const marginText = matchResult.type === 'runs' 
                    ? `${matchResult.margin} ${matchResult.margin === 1 ? 'run' : 'runs'}`
                    : `${matchResult.margin} ${matchResult.margin === 1 ? 'wicket' : 'wickets'}`;
                  return `${winnerTeam} wins by ${marginText}!`;
                })()}
            </div>
          )}

          {/* Match Complete - Show navigation button */}
          {isMatchComplete && tournamentMatch && (
            <div className="bg-surface border border-border rounded-lg p-6 text-center">
              <p className="text-text-secondary mb-4">Match has been recorded in the tournament.</p>
              <button 
                onClick={() => navigate(`/tournament/${tournamentMatch.tournamentId}`, { state: { tournament: JSON.parse(localStorage.getItem(`tournament-${tournamentMatch.tournamentId}`)) } })}
                className="btn-primary py-3 px-8 font-bold"
              >
                Back to Tournament
              </button>
            </div>
          )}

          {/* Target Information */}
          {currentInnings === 2 && (
            <div className="bg-surface border border-border rounded-lg p-6 text-center">
              <p className="text-text-secondary text-sm uppercase tracking-widest mb-2">Target</p>
              <p className="text-4xl font-bold text-perf-orange">{innings1Score.totalRuns + 1}</p>
              <p className="text-text-secondary text-sm mt-2">Current: {innings2Score.totalRuns}/{innings2Score.wickets}</p>
            </div>
          )}

          {/* Innings 1 Scorecard */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-white uppercase tracking-widest">
              Innings 1 - {matchConfig.battingFirst === 'A' ? matchConfig.teamA.name : matchConfig.teamB.name}
            </h3>
            <p className="text-lg text-accent-blue font-bold">
              {innings1Score.totalRuns}/{innings1Score.wickets} ({innings1Score.overs} overs)
            </p>
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Innings 1 Batting */}
              <div className="bg-surface border border-border rounded-lg overflow-hidden">
                <table className="w-full text-left text-sm text-text-secondary">
                  <thead className="bg-surfaceHover border-b border-border text-white">
                    <tr>
                      <th className="p-3 font-semibold">Batter</th>
                      <th className="p-3 font-semibold text-center">R</th>
                      <th className="p-3 font-semibold text-center">B</th>
                      <th className="p-3 font-semibold text-center">4s</th>
                      <th className="p-3 font-semibold text-center">6s</th>
                      <th className="p-3 font-semibold text-right">SR</th>
                    </tr>
                  </thead>
                  <tbody>
                    {innings1Scorecard.batterStats.map(b => (
                      <tr key={b.id} className="border-b border-border/50">
                        <td className="p-3 text-white font-medium">
                          <div className="flex items-center gap-2">
                            {b.id ? (
                              <Link to={`/player/${b.id}`} className="hover:text-accent-blue transition-colors cursor-pointer">
                                {b.name}
                              </Link>
                            ) : b.name}
                            <span className="text-xs text-text-muted font-normal">({b.role})</span>
                          </div>
                          <div className="text-xs text-text-muted italic mt-0.5">{b.dismissalText}</div>
                        </td>
                        <td className="p-3 text-center">{b.runs}</td>
                        <td className="p-3 text-center">{b.balls}</td>
                        <td className="p-3 text-center">{b.fours}</td>
                        <td className="p-3 text-center">{b.sixes}</td>
                        <td className="p-3 text-right">{b.strikeRate}</td>
                      </tr>
                    ))}
                    {innings1Scorecard.batterStats.length === 0 && <tr><td colSpan="6" className="p-4 text-center italic text-text-muted">No batters yet</td></tr>}
                  </tbody>
                </table>
              </div>

              {/* Innings 1 Bowling */}
              <div className="space-y-6">
                <div className="bg-surface border border-border rounded-lg overflow-hidden">
                  <table className="w-full text-left text-sm text-text-secondary">
                    <thead className="bg-surfaceHover border-b border-border text-white">
                      <tr>
                        <th className="p-3 font-semibold">Bowler</th>
                        <th className="p-3 font-semibold text-center">O</th>
                        <th className="p-3 font-semibold text-center">R</th>
                        <th className="p-3 font-semibold text-center">W</th>
                        <th className="p-3 font-semibold text-right">Econ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {innings1Scorecard.bowlerStats.map(bl => (
                        <tr key={bl.id} className="border-b border-border/50">
                          <td className="p-3 text-white font-medium">
                            {bl.id ? (
                              <Link to={`/player/${bl.id}`} className="hover:text-accent-blue transition-colors cursor-pointer">
                                {bl.name}
                              </Link>
                            ) : bl.name}
                          </td>
                          <td className="p-3 text-center">{`${Math.floor(bl.balls / 6)}.${bl.balls % 6}`}</td>
                          <td className="p-3 text-center">{bl.runs}</td>
                          <td className="p-3 text-center text-perf-red font-bold">{bl.wickets}</td>
                          <td className="p-3 text-right">{bl.economy}</td>
                        </tr>
                      ))}
                      {innings1Scorecard.bowlerStats.length === 0 && <tr><td colSpan="5" className="p-4 text-center italic text-text-muted">No bowlers yet</td></tr>}
                    </tbody>
                  </table>
                </div>
                <div className="bg-surfaceHover border border-border p-4 rounded-lg flex items-center justify-between">
                  <div className="text-white font-semibold">Extras ({innings1Scorecard.extras.total})</div>
                  <div className="text-xs text-text-muted flex gap-4">
                    <span>WD: {innings1Scorecard.extras.wide}</span>
                    <span>NB: {innings1Scorecard.extras.noBall}</span>
                    <span>B: {innings1Scorecard.extras.bye}</span>
                    <span>LB: {innings1Scorecard.extras.legBye}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Innings 2 Scorecard - Always render, even if empty */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-white uppercase tracking-widest">
              Innings 2 - {matchConfig.battingFirst === 'A' ? matchConfig.teamB.name : matchConfig.teamA.name}
            </h3>
            <p className="text-lg text-accent-blue font-bold">
              {innings2Score.totalRuns}/{innings2Score.wickets} ({innings2Score.overs} overs)
            </p>
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Innings 2 Batting */}
              <div className="bg-surface border border-border rounded-lg overflow-hidden">
                <table className="w-full text-left text-sm text-text-secondary">
                  <thead className="bg-surfaceHover border-b border-border text-white">
                    <tr>
                      <th className="p-3 font-semibold">Batter</th>
                      <th className="p-3 font-semibold text-center">R</th>
                      <th className="p-3 font-semibold text-center">B</th>
                      <th className="p-3 font-semibold text-center">4s</th>
                      <th className="p-3 font-semibold text-center">6s</th>
                      <th className="p-3 font-semibold text-right">SR</th>
                    </tr>
                  </thead>
                  <tbody>
                    {innings2Scorecard.batterStats.map(b => (
                      <tr key={b.id} className="border-b border-border/50">
                        <td className="p-3 text-white font-medium">
                          <div className="flex items-center gap-2">
                            {b.id ? (
                              <Link to={`/player/${b.id}`} className="hover:text-accent-blue transition-colors cursor-pointer">
                                {b.name}
                              </Link>
                            ) : b.name}
                            <span className="text-xs text-text-muted font-normal">({b.role})</span>
                          </div>
                          <div className="text-xs text-text-muted italic mt-0.5">{b.dismissalText}</div>
                        </td>
                        <td className="p-3 text-center">{b.runs}</td>
                        <td className="p-3 text-center">{b.balls}</td>
                        <td className="p-3 text-center">{b.fours}</td>
                        <td className="p-3 text-center">{b.sixes}</td>
                        <td className="p-3 text-right">{b.strikeRate}</td>
                      </tr>
                    ))}
                    {innings2Scorecard.batterStats.length === 0 && <tr><td colSpan="6" className="p-4 text-center italic text-text-muted">No batters yet</td></tr>}
                  </tbody>
                </table>
              </div>

              {/* Innings 2 Bowling */}
              <div className="space-y-6">
                <div className="bg-surface border border-border rounded-lg overflow-hidden">
                  <table className="w-full text-left text-sm text-text-secondary">
                    <thead className="bg-surfaceHover border-b border-border text-white">
                      <tr>
                        <th className="p-3 font-semibold">Bowler</th>
                        <th className="p-3 font-semibold text-center">O</th>
                        <th className="p-3 font-semibold text-center">R</th>
                        <th className="p-3 font-semibold text-center">W</th>
                        <th className="p-3 font-semibold text-right">Econ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {innings2Scorecard.bowlerStats.map(bl => (
                        <tr key={bl.id} className="border-b border-border/50">
                          <td className="p-3 text-white font-medium">
                            {bl.id ? (
                              <Link to={`/player/${bl.id}`} className="hover:text-accent-blue transition-colors cursor-pointer">
                                {bl.name}
                              </Link>
                            ) : bl.name}
                          </td>
                          <td className="p-3 text-center">{`${Math.floor(bl.balls / 6)}.${bl.balls % 6}`}</td>
                          <td className="p-3 text-center">{bl.runs}</td>
                          <td className="p-3 text-center text-perf-red font-bold">{bl.wickets}</td>
                          <td className="p-3 text-right">{bl.economy}</td>
                        </tr>
                      ))}
                      {innings2Scorecard.bowlerStats.length === 0 && <tr><td colSpan="5" className="p-4 text-center italic text-text-muted">No bowlers yet</td></tr>}
                    </tbody>
                  </table>
                </div>
                <div className="bg-surfaceHover border border-border p-4 rounded-lg flex items-center justify-between">
                  <div className="text-white font-semibold">Extras ({innings2Scorecard.extras.total})</div>
                  <div className="text-xs text-text-muted flex gap-4">
                    <span>WD: {innings2Scorecard.extras.wide}</span>
                    <span>NB: {innings2Scorecard.extras.noBall}</span>
                    <span>B: {innings2Scorecard.extras.bye}</span>
                    <span>LB: {innings2Scorecard.extras.legBye}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}</div>
  );
}
