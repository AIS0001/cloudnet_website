import 'package:flutter/material.dart';

import '../core/api.dart';
import '../core/fmt.dart';
import '../core/theme.dart';
import '../widgets/common.dart';
import 'lead_detail.dart';
import 'leads.dart';
import 'visitors.dart';
import 'work.dart';

class DashboardView extends StatelessWidget {
  const DashboardView({super.key});

  @override
  Widget build(BuildContext context) => Loader<Json>(
        load: () => api.get('/dashboard'),
        builder: (context, data, reload) {
          final stats = Json.from(data['stats'] as Map);
          final byStatus = Json.from(stats['byStatus'] as Map);
          final followups = items(data['followups']);
          final recent = items(data['recent']);
          final team = items(data['team']);
          final traffic = data['traffic'] == null ? null : Json.from(data['traffic'] as Map);

          Future<void> open(Widget screen) async {
            await push(context, screen);
            reload();
          }

          void leads(String title, Map<String, String> filters) => open(LeadsScreen(title: title, filters: filters));

          return [
            Padding(padding: const EdgeInsets.only(bottom: 12), child: Text('Welcome back, ${api.user?['name']}', style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w800))),
            StatGrid([
              StatTile(api.isManager ? 'All leads' : 'My leads', '${stats['total']}', highlight: true, onTap: () => leads('All leads', {})),
              StatTile('New in last 30 days', '${stats['last30']}'),
              StatTile('Overdue follow-ups', '${stats['overdue']}', alert: toInt(stats['overdue']) > 0, onTap: () => leads('Overdue', {'overdue': '1'})),
              StatTile('Hot leads', '${stats['hot']}', onTap: () => leads('Hot leads', {'temp': 'hot', 'status': 'open'})),
              StatTile('Upcoming viewings', '${data['viewings']}', onTap: () => open(Scaffold(appBar: AppBar(title: const Text('Viewings')), body: const ViewingsView()))),
              StatTile('Won', joined(['${stats['won']}', stats['winRate'] == null ? null : '${stats['winRate']}%']), onTap: () => leads('Won', {'status': 'won'})),
              StatTile('Won value', baht(stats['revenue'])),
            ]),
            Panel(title: 'Pipeline', children: [
              Wrap(spacing: 8, runSpacing: 8, children: [
                for (final s in statusLabels.entries)
                  ActionChip(label: Text('${s.value}  ${byStatus[s.key] ?? 0}'), onPressed: () => leads(s.value, {'status': s.key})),
              ]),
            ]),
            Panel(title: 'My open follow-ups', children: [
              if (followups.isEmpty) emptyNote('Nothing to follow up. 🎉'),
              for (final f in followups)
                ListTile(
                  contentPadding: EdgeInsets.zero,
                  dense: true,
                  title: Text('${f['lead_name']} — ${kindLabels[f['kind']] ?? f['kind']}: ${f['note']}'),
                  subtitle: muted('${isOverdue(f['due_at']) ? 'Overdue · ' : 'Due '}${dateTime(f['due_at'])}', alert: isOverdue(f['due_at'])),
                  onTap: () => open(LeadDetailScreen(f['lead_id'] as int)),
                ),
            ]),
            Panel(title: 'Latest leads', children: [
              if (recent.isEmpty) emptyNote('No leads yet. Website enquiries will appear here.'),
              for (final l in recent)
                ListTile(
                  contentPadding: EdgeInsets.zero,
                  dense: true,
                  title: Text('${l['name']}', style: const TextStyle(fontWeight: FontWeight.w700)),
                  subtitle: muted('${either([l['product'], l['topic']], 'General enquiry')} · ${date(l['created_at'])}'),
                  trailing: statusPill(l['status']),
                  onTap: () => open(LeadDetailScreen(l['id'] as int)),
                ),
            ]),
            if (api.isManager)
              Panel(title: 'Team performance', children: [
                for (final t in team)
                  ListTile(
                    contentPadding: EdgeInsets.zero,
                    dense: true,
                    title: Text('${t['name']} · ${t['role']}', style: const TextStyle(fontWeight: FontWeight.w700)),
                    subtitle: muted('${t['total']} leads · ${t['open']} open · ${t['won']} won · ${t['lost']} lost'),
                    trailing: Text(baht(t['revenue']), style: const TextStyle(fontWeight: FontWeight.w800)),
                    onTap: () => leads('${t['name']}', {'assignee': '${t['id']}'}),
                  ),
              ]),
            if (traffic != null) ...[
              StatGrid([
                StatTile('Visitors, last 24 hours', '${traffic['today']}', onTap: () => open(const VisitorsScreen())),
                StatTile('Visitors, last 7 days', '${traffic['week']}', onTap: () => open(const VisitorsScreen())),
                StatTile('Visitors, all time', '${traffic['total']}', onTap: () => open(const VisitorsScreen())),
              ]),
              Panel(title: 'Top locations', children: [
                if (items(traffic['cities']).isEmpty) emptyNote('No location data yet.'),
                for (final c in items(traffic['cities']))
                  Padding(
                    padding: const EdgeInsets.symmetric(vertical: 5),
                    child: Row(children: [Expanded(child: Text('${flag(c['country'])} ${place(c)}')), Text('${c['n']}', style: const TextStyle(fontWeight: FontWeight.w800, color: C.orangeDark))]),
                  ),
              ]),
              Panel(title: 'Most viewed pages (30 days)', children: [
                if (items(traffic['top']).isEmpty) emptyNote('No page views yet.'),
                for (final p in items(traffic['top'])) Bar('${p['path']}', '${p['n']}', toInt(p['n']) / toInt(items(traffic['top']).first['n'])),
              ]),
            ],
          ];
        },
      );
}
