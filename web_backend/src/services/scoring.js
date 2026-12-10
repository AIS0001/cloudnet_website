/** Lead scoring. The model only records facts; this plain code turns them into a score. */
const TIMEFRAME_POINTS = { immediate: 25, 'within-1-month': 20, 'within-3-months': 14, later: 4 };

function scoreLead(profile, signals) {
  let score = 0;
  if (profile.budget) score += 20;
  score += TIMEFRAME_POINTS[profile.timeframe] || 0;
  if (profile.businessType) score += 10;
  if (profile.products?.length) score += 10;
  if (profile.locations) score += 5;
  if (signals.viewingRequested) score += 25;
  if (signals.hasPhone) score += 5;
  if (signals.hasEmail) score += 3;
  if (signals.userMsgs >= 4) score += 4;
  if (signals.userMsgs >= 8) score += 4;
  score = Math.min(100, score);
  return { score, temperature: score >= 70 ? 'hot' : score >= 40 ? 'warm' : 'cold' };
}

function describeProfile(p = {}) {
  return [
    `Business: ${p.businessType || 'not stated'}`,
    `Interested in: ${p.products?.join(', ') || 'not stated'}`,
    `Budget: ${p.budget || 'not stated'}`,
    `Timeframe: ${p.timeframe && p.timeframe !== 'unknown' ? p.timeframe.replace(/-/g, ' ') : 'not stated'}`,
    `Branches / location: ${p.locations || 'not stated'}`,
    ...(p.notes ? [`Notes: ${p.notes}`] : []),
  ];
}

module.exports = { scoreLead, describeProfile };
