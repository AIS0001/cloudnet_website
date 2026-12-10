const leads = require('../services/leads.service');
const tracking = require('../services/tracking.service');
const { isManager } = require('../services/users.service');
const { wrap } = require('../utils/http');

exports.overview = wrap(async (req, res) => {
  const manager = isManager(req.user);
  const [stats, followups, recent, viewings, team, traffic] = await Promise.all([
    leads.leadStats(req.user),
    leads.dueFollowups(req.user),
    leads.listLeads(req.user, {}, 8),
    leads.upcomingViewings(req.user),
    manager ? leads.teamPerformance() : [],
    manager ? tracking.trafficStats() : null,
  ]);
  res.json({ stats, followups: followups.slice(0, 8), recent, viewings: viewings.length, team, traffic });
});
