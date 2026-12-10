/// Viewings, follow-ups and notifications.
library;

import 'package:flutter/material.dart';

import '../core/api.dart';
import '../core/fmt.dart';
import '../core/theme.dart';
import '../widgets/common.dart';
import 'lead_detail.dart';

class ViewingsView extends StatelessWidget {
  const ViewingsView({super.key});

  @override
  Widget build(BuildContext context) => Loader<List<Json>>(
        load: () async => items((await api.get('/viewings'))['viewings']),
        builder: (context, viewings, reload) {
          if (viewings.isEmpty) return [emptyNote('No upcoming viewings. Set one from a lead’s page, or Clario Assistant books them from the website chat.')];
          final days = <String, List<Json>>{};
          for (final v in viewings) {
            days.putIfAbsent('${v['viewing_date']}', () => []).add(v);
          }
          return [
            for (final d in days.entries)
              Panel(title: day(d.key), trailing: d.key == bangkokDay() ? const Pill('Today', color: C.orangeDark) : null, children: [
                for (final v in d.value)
                  ListTile(
                    contentPadding: EdgeInsets.zero,
                    leading: Text(either([clock(v['viewing_time'])]), style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15)),
                    title: Text('${v['name']}', style: const TextStyle(fontWeight: FontWeight.w700)),
                    subtitle: muted(joined([v['company'], v['phone'], v['product'], either([v['assignee_name']], 'Unassigned')])),
                    trailing: statusPill(v['status']),
                    onTap: () async {
                      await push(context, LeadDetailScreen(v['id'] as int));
                      reload();
                    },
                  ),
              ]),
          ];
        },
      );
}

class FollowUpsView extends StatefulWidget {
  const FollowUpsView({super.key});
  @override
  State<FollowUpsView> createState() => _FollowUpsViewState();
}

class _FollowUpsViewState extends State<FollowUpsView> {
  bool _all = false;
  final _list = GlobalKey<LoaderState<List<Json>>>();

  @override
  Widget build(BuildContext context) => Column(children: [
        if (api.isManager)
          Padding(
            padding: const EdgeInsets.only(top: 10),
            child: SegmentedButton<bool>(
              segments: const [ButtonSegment(value: false, label: Text('Mine')), ButtonSegment(value: true, label: Text('Whole team'))],
              selected: {_all},
              onSelectionChanged: (v) {
                setState(() => _all = v.first);
                _list.currentState?.reload();
              },
            ),
          ),
        Expanded(
          child: Loader<List<Json>>(
            key: _list,
            load: () async => items((await api.get('/followups', {'all': _all ? '1' : null}))['followups']),
            builder: (context, followups, reload) => [
              if (followups.isEmpty) emptyNote('Nothing to follow up. 🎉'),
              for (final f in followups)
                Card(
                  child: ListTile(
                    title: Text('${f['lead_name']} · ${kindLabels[f['kind']] ?? f['kind']}', style: const TextStyle(fontWeight: FontWeight.w700)),
                    subtitle: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text('${f['note']}'),
                      muted(joined(['${isOverdue(f['due_at']) ? 'Overdue · ' : 'Due '}${dateTime(f['due_at'])}', either([f['user_name']], 'Unassigned')]), alert: isOverdue(f['due_at'])),
                    ]),
                    trailing: IconButton.outlined(
                      tooltip: 'Mark done',
                      icon: const Icon(Icons.check),
                      onPressed: () async {
                        final answer = await ask(context, 'Done: ${f['lead_name']}', [(label: 'What happened? (optional)', value: '', secret: false)], save: 'Mark done');
                        if (answer == null || !context.mounted) return;
                        if (await attempt(context, () => api.post('/followups/${f['id']}/complete', {'outcome': answer.first}), 'Follow-up done.')) await reload();
                      },
                    ),
                    onTap: () async {
                      await push(context, LeadDetailScreen(f['lead_id'] as int));
                      reload();
                    },
                  ),
                ),
            ],
          ),
        ),
      ]);
}

class NotificationsScreen extends StatelessWidget {
  const NotificationsScreen({super.key});

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Notifications')),
        body: Loader<List<Json>>(
          load: () async {
            final list = items((await api.get('/notifications'))['notifications']);
            // Opening the page marks everything read; this list keeps its "New" markers.
            api.post('/notifications/read-all').then((_) => api.unread.value = 0).catchError((_) => 0);
            return list;
          },
          builder: (context, notifications, reload) => [
            if (notifications.isEmpty) emptyNote('No notifications yet.'),
            for (final n in notifications)
              Card(
                child: ExpansionTile(
                  shape: const Border(),
                  title: Text('${n['title']}', style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14.5)),
                  subtitle: muted(dateTime(n['created_at'])),
                  leading: Icon(n['read_at'] == null ? Icons.notifications_active : Icons.notifications_none, color: n['read_at'] == null ? C.orange : C.muted),
                  childrenPadding: const EdgeInsets.fromLTRB(16, 0, 16, 12),
                  expandedCrossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // The email-style "Open: https://..." line is replaced by the button below.
                    Text('${n['body']}'.replaceAll(RegExp(r'\n*Open( lead)?: \S+\s*$'), '')),
                    if (n['lead_id'] != null) TextButton(onPressed: () => push(context, LeadDetailScreen(n['lead_id'] as int)), child: const Text('Open lead →')),
                  ],
                ),
              ),
          ],
        ),
      );
}
