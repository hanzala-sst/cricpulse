export const DELIVERY_TYPES = {
  NORMAL: 'normal',
  WIDE: 'wide',
  NO_BALL: 'no-ball',
  BYE: 'bye',
  LEG_BYE: 'leg-bye',
};

export const WICKET_TYPES = {
  BOWLED: 'bowled',
  CAUGHT: 'caught',
  RUNOUT: 'runout',
  LBW: 'lbw',
  STUMPED: 'stumped',
};

export const ZERO_RUN_WICKETS = [
  WICKET_TYPES.BOWLED,
  WICKET_TYPES.CAUGHT,
  WICKET_TYPES.LBW,
  WICKET_TYPES.STUMPED
];

/**
 * Creates a structured ball object based on the selected delivery parameters.
 * @param {string} type - The type of delivery (normal, wide, no-ball, bye, leg-bye)
 * @param {number} runs - The number of runs scored (from bat or extras)
 * @param {string|null} wicketType - The type of wicket, if any
 * @param {boolean} isFreeHitActive - Whether the current delivery is a free hit
 * @param {string|null} strikerId - ID of the striker
 * @param {string|null} nonStrikerId - ID of the non-striker
 * @param {string|null} bowlerId - ID of the bowler
 * @param {string|null} fielderId - ID of the fielder (optional)
 * @returns {object} The configured ball object
 */
export function createBall(type, runs, wicketType, isFreeHitActive, strikerId = null, nonStrikerId = null, bowlerId = null, fielderId = null) {
  const ball = {
    runs: 0,
    extraRuns: 0,
    extraType: null,
    isWicket: false,
    wicketType: null,
    isLegalBall: true,
    triggersFreeHit: false,
    strikerId,
    nonStrikerId,
    bowlerId,
    fielderId
  };

  switch (type) {
    case DELIVERY_TYPES.NORMAL:
      ball.runs = runs;
      ball.extraRuns = 0;
      break;
    case DELIVERY_TYPES.WIDE:
      ball.runs = 0;
      ball.extraRuns = 1 + runs;
      ball.extraType = 'wide';
      ball.isLegalBall = false;
      break;
    case DELIVERY_TYPES.NO_BALL:
      ball.runs = runs; 
      ball.extraRuns = 1;
      ball.extraType = 'no-ball';
      ball.isLegalBall = false;
      ball.triggersFreeHit = true;
      break;
    case DELIVERY_TYPES.BYE:
      ball.runs = 0;
      ball.extraRuns = runs;
      ball.extraType = 'bye';
      break;
    case DELIVERY_TYPES.LEG_BYE:
      ball.runs = 0;
      ball.extraRuns = runs;
      ball.extraType = 'leg-bye';
      break;
  }

  // Handle wickets
  if (wicketType) {
    if (isFreeHitActive) {
      if (wicketType === WICKET_TYPES.RUNOUT) {
        ball.isWicket = true;
        ball.wicketType = wicketType;
      }
    } else {
      if (type === DELIVERY_TYPES.WIDE || type === DELIVERY_TYPES.NO_BALL) {
         if (wicketType === WICKET_TYPES.RUNOUT) {
           ball.isWicket = true;
           ball.wicketType = wicketType;
         }
      } else {
         ball.isWicket = true;
         ball.wicketType = wicketType;
         
         if (ZERO_RUN_WICKETS.includes(wicketType)) {
            ball.runs = 0;
         }
      }
    }
  }

  return ball;
}

/**
 * Calculates aggregated score statistics from an array of balls.
 * @param {Array} balls - Array of ball objects
 * @returns {object} The calculated scores including totalRuns, wickets, legalBalls, overs, totalExtras.
 */
export function calculateScore(balls) {
  let totalRuns = 0;
  let wickets = 0;
  let legalBalls = 0;
  let totalExtras = 0;

  balls.forEach(ball => {
    totalRuns += ball.runs + ball.extraRuns;
    totalExtras += ball.extraRuns;
    if (ball.isWicket) wickets += 1;
    if (ball.isLegalBall) legalBalls += 1;
  });

  const oversLog = Math.floor(legalBalls / 6);
  const ballsLog = legalBalls % 6;
  const overs = `${oversLog}.${ballsLog}`;

  return { 
    totalRuns, 
    wickets, 
    legalBalls, 
    totalExtras,
    overs
  };
}
