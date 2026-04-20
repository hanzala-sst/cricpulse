import { DELIVERY_TYPES, WICKET_TYPES, ZERO_RUN_WICKETS } from './scoringEngine';

/**
 * Compiles a live scorecard for the current innings based on all deliveries bowled.
 * @param {Array} balls - Array of ball objects created by createBall
 * @param {Array} battingTeam - Array of player objects {id, name}
 * @param {Array} bowlingTeam - Array of player objects {id, name}
 * @returns {object} Object containing batting stats, bowling stats, and extras summary
 */
export function compileScorecard(balls, battingTeam, bowlingTeam) {
  // Initialize Stats Maps
  const batterStats = {};
  const bowlerStats = {};
  
  // Populate initial player objects so undefined is avoided
  battingTeam.forEach(p => {
    batterStats[p.id] = { id: p.id, name: p.name, role: p.role, runs: 0, balls: 0, fours: 0, sixes: 0, strikeRate: '0.00', dismissalText: 'not out' };
  });

  bowlingTeam.forEach(p => {
    bowlerStats[p.id] = { id: p.id, name: p.name, role: p.role, runs: 0, balls: 0, wickets: 0, economy: '0.00' };
  });

  const extras = { wide: 0, noBall: 0, bye: 0, legBye: 0, total: 0 };

  balls.forEach(ball => {
    // Extras Breakdown
    if (ball.extraRuns > 0) {
      if (ball.extraType === DELIVERY_TYPES.WIDE) extras.wide += ball.extraRuns;
      if (ball.extraType === DELIVERY_TYPES.NO_BALL) extras.noBall += ball.extraRuns;
      if (ball.extraType === DELIVERY_TYPES.BYE) extras.bye += ball.extraRuns;
      if (ball.extraType === DELIVERY_TYPES.LEG_BYE) extras.legBye += ball.extraRuns;
      extras.total += ball.extraRuns;
    }

    // Capture Bowler info for dismissal string formatting
    const bowlerName = bowlerStats[ball.bowlerId]?.name || 'Unknown';
    // User requested: If fielder is not selected, use bowler name as placeholder
    const fielderName = ball.fielderId ? bowlingTeam.find(p => p.id === ball.fielderId)?.name : bowlerName;

    // Batter Stats
    if (ball.strikerId) {
      if (!batterStats[ball.strikerId]) {
         batterStats[ball.strikerId] = { id: ball.strikerId, name: 'Unknown', role: 'Batter', runs: 0, balls: 0, fours: 0, sixes: 0, strikeRate: '0.00', dismissalText: 'not out' };
      }
      const bStat = batterStats[ball.strikerId];
      
      // Wides don't count as a ball faced. No bounds do.
      if (ball.extraType !== DELIVERY_TYPES.WIDE) {
        bStat.balls += 1;
      }
      
      bStat.runs += ball.runs;
      if (ball.runs === 4) bStat.fours += 1;
      if (ball.runs === 6) bStat.sixes += 1;
      
      if (bStat.balls > 0) {
        bStat.strikeRate = ((bStat.runs / bStat.balls) * 100).toFixed(2);
      }

      if (ball.isWicket) {
         if (ball.wicketType === WICKET_TYPES.BOWLED) {
            bStat.dismissalText = `b ${bowlerName}`;
         } else if (ball.wicketType === WICKET_TYPES.CAUGHT) {
            bStat.dismissalText = `c ${fielderName} b ${bowlerName}`;
         } else if (ball.wicketType === WICKET_TYPES.LBW) {
            bStat.dismissalText = `lbw b ${bowlerName}`;
         } else if (ball.wicketType === WICKET_TYPES.STUMPED) {
            bStat.dismissalText = `st ${fielderName} b ${bowlerName}`;
         } else if (ball.wicketType === WICKET_TYPES.RUNOUT) {
            bStat.dismissalText = `run out`;
         } else {
            bStat.dismissalText = `out`;
         }
      }
    }

    // Bowler Stats
    if (ball.bowlerId) {
      if (!bowlerStats[ball.bowlerId]) {
         bowlerStats[ball.bowlerId] = { id: ball.bowlerId, name: 'Unknown', runs: 0, balls: 0, wickets: 0, economy: '0.00' };
      }
      const blStat = bowlerStats[ball.bowlerId];
      
      if (ball.isLegalBall) {
        blStat.balls += 1;
      }
      
      // Bowler conceded runs = runs off bat + wide/no-ball extras
      // Byes and leg-byes are explicitly NOT charged to the bowler's analysis in cricket rules
      if (ball.extraType === DELIVERY_TYPES.BYE || ball.extraType === DELIVERY_TYPES.LEG_BYE) {
         blStat.runs += ball.runs; // Though runs off bat is 0 for byes/leg-byes usually
      } else {
         blStat.runs += ball.runs + ball.extraRuns;
      }

      // Wickets charged to bowler (everything except run out)
      if (ball.isWicket && ball.wicketType !== WICKET_TYPES.RUNOUT) {
         blStat.wickets += 1;
      }

      // Economy = Runs / Overs bowled
      const oversBowled = blStat.balls / 6;
      if (oversBowled > 0) {
        blStat.economy = (blStat.runs / oversBowled).toFixed(2);
      }
    }
  });

  return {
    batterStats: Object.values(batterStats).filter(b => b.balls > 0 || b.runs > 0),
    bowlerStats: Object.values(bowlerStats).filter(b => b.balls > 0 || b.runs > 0),
    extras
  };
}
