/// Everything about one customer, and every action on them.
library;

import 'package:flutter/material.dart';

import '../core/api.dart';
import '../core/fmt.dart';
import '../core/theme.dart';
import '../widgets/common.dart';
import '../widgets/interests.dart';
import 'briefing.dart';
import 'visitors.dart';

class LeadDetailScreen extends StatefulWidget {
  const LeadDetailScreen(this.id, {super.key});
  final int id;
  @override
  State<LeadDetailScreen> createState() => _LeadDetailScreenState();
}

class _LeadDetailScreenState extends State<LeadDetailScreen> {
  Json? _loaded;

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: Text(_loaded == null ? 'Lead' : '${(_loaded!['lead'] as Map)['name']}'), actions: [
          if (_loaded != null)
            IconButton(tooltip: 'Print briefing (PDF)', icon: const Icon(Icons.picture_as_pdf_outlined), onPressed: () => push(context, BriefingScreen(_loaded!))),
        ]),
        body: Loader<Json>(
          load: () async {
            final data = await api.get('/leads/${widget.id}');
            if (mounted) setState(() => _loaded = data);
            return data;
          },
          builder: _content,
        ),
      );

  List<Widget> _content(BuildContext context, Json data, Future<void> Function() reload) {
    final lead = Json.from(data['lead'] as Map);
    final followups = items(data['followups']);
    final interests = items(data['interests']);
    final transcript = items(data['transcript']);
    final pages = items(data['pages']);
    final profile = [for (final x in data['profile'] as List) '$x'];
    final visitor = data['visitor'] == null ? null : Json.from(data['visitor'] as Map);
    final closed = lead['status'] == 'won' || lead['status'] == 'lost';
    final open = followups.where((f) => f['done_at'] == null).toList()..sort((a, b) => '${a['due_at']}'.compareTo('${b['due_at']}'));
    final history = followups.where((f) => f['done_at'] != null).toList();
    final phone = '${lead['phone'] ?? ''}';
    final email = '${lead['email'] ?? ''}';

    /// Sends a change, then refreshes the page.
    Future<bool> change(Future<Json> Function() request, String message) async {
      final ok = await attempt(context, () async => await request(), message);
      if (ok) await reload();
      return ok;
    }

    return [
      Row(children: [statusPill(lead['status']), const SizedBox(width: 8), tempPill(lead['ai_temperature'], lead['ai_score'])]),
      const SizedBox(height: 6),
      muted('${sourceLabels[lead['source']] ?? lead['source']} · received ${dateTime(lead['created_at'])}'),
      const SizedBox(height: 10),
      if (phone.isNotEmpty || email.isNotEmpty)
        Padding(
          padding: const EdgeInsets.only(bottom: 12),
          child: Wrap(spacing: 8, runSpacing: 8, children: [
            if (phone.isNotEmpty) FilledButton.icon(onPressed: () => openLink(context, 'tel:$phone'), icon: const Icon(Icons.call, size: 18), label: const Text('Call')),
            if (phone.isNotEmpty)
              OutlinedButton.icon(onPressed: () => openLink(context, 'https://wa.me/${phone.replaceAll(RegExp(r'\D'), '')}'), icon: const Icon(Icons.chat_outlined, size: 18), label: const Text('WhatsApp')),
            if (email.isNotEmpty) OutlinedButton.icon(onPressed: () => openLink(context, 'mailto:$email'), icon: const Icon(Icons.mail_outline, size: 18), label: const Text('Email')),
          ]),
        ),
      Panel(title: 'Contact', children: [
        if (lead['company'] != null) KeyValue('Company', '${lead['company']}'),
        KeyValue('Phone', either([phone])),
        KeyValue('Email', either([email])),
        if (lead['product'] != null) KeyValue('Product', '${lead['product']}'),
        if (lead['topic'] != null) KeyValue('Subject', '${lead['topic']}'),
        if (lead['viewing_date'] != null) KeyValue('Viewing', '${day(lead['viewing_date'])} ${clock(lead['viewing_time'])}'),
        if (lead['page_url'] != null) KeyValue('Sent from', '${lead['page_url']}'),
        if (toInt(lead['deal_value']) > 0) KeyValue('Deal value', baht(lead['deal_value'])),
        if (lead['lost_reason'] != null) KeyValue('Lost because', '${lead['lost_reason']}'),
        KeyValue('Assigned to', either([lead['assignee_name']], 'Nobody yet')),
        if ('${lead['message'] ?? ''}'.isNotEmpty) ...[const Divider(height: 20), SelectableText('${lead['message']}')],
      ]),
      _StatusPanel(key: ValueKey('status-${lead['status']}'), lead: lead, change: change),
      if (api.isManager) _AssignPanel(key: ValueKey('assign-${lead['assigned_to']}'), lead: lead, change: change),
      if (!closed) _ViewingPanel(key: ValueKey('viewing-${lead['viewing_date']}-${lead['viewing_time']}'), lead: lead, change: change),
      if (!closed) _FollowUpPanel(lead: lead, change: change),
      Panel(title: 'Open follow-ups', children: [
        if (open.isEmpty) emptyNote('Nothing planned.'),
        for (final f in open)
          ListTile(
            contentPadding: EdgeInsets.zero,
            title: Text('${kindLabels[f['kind']] ?? f['kind']} — ${f['note']}'),
            subtitle: muted(joined(['${isOverdue(f['due_at']) ? 'Overdue · ' : 'Due '}${dateTime(f['due_at'])}', f['user_name']]), alert: isOverdue(f['due_at'])),
            trailing: OutlinedButton(
              onPressed: () async {
                final answer = await ask(context, 'Mark done', [(label: 'What happened? (optional)', value: '', secret: false)], save: 'Mark done');
                if (answer != null) await change(() => api.post('/followups/${f['id']}/complete', {'outcome': answer.first}), 'Follow-up done.');
              },
              child: const Text('Done'),
            ),
          ),
      ]),
      _InterestsPanel(leadId: widget.id, interests: interests, change: change),
      if (profile.isNotEmpty || lead['ai_summary'] != null || transcript.isNotEmpty)
        Panel(title: 'Clario Assistant', trailing: tempPill(lead['ai_temperature'], lead['ai_score']), children: [
          for (final line in profile) Text('• $line'),
          if (lead['ai_summary'] != null) Padding(padding: const EdgeInsets.only(top: 8), child: SelectableText('${lead['ai_summary']}')),
          if (transcript.isNotEmpty)
            ExpansionTile(
              tilePadding: EdgeInsets.zero,
              shape: const Border(),
              title: Text('Chat transcript (${transcript.length} messages)'),
              children: [
                for (final m in transcript)
                  Align(
                    alignment: m['role'] == 'user' ? Alignment.centerRight : Alignment.centerLeft,
                    child: Container(
                      margin: const EdgeInsets.only(bottom: 7),
                      padding: const EdgeInsets.all(10),
                      constraints: const BoxConstraints(maxWidth: 300),
                      decoration: BoxDecoration(color: m['role'] == 'user' ? C.orangeSoft : C.bg, borderRadius: BorderRadius.circular(10)),
                      child: SelectableText('${m['content']}'),
                    ),
                  ),
              ],
            ),
        ]),
      if (visitor != null)
        Panel(
          title: 'Website activity',
          trailing: api.isManager ? TextButton(onPressed: () => push(context, VisitorDetailScreen('${visitor['id']}')), child: const Text('Full history')) : null,
          children: [
            muted('${place(visitor)} · ${visitor['device']} · ${visitor['visits']} visit(s) · ${visitor['pages']} page views'),
            const SizedBox(height: 6),
            for (final p in pages.take(10))
              Padding(padding: const EdgeInsets.symmetric(vertical: 4), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text('${p['path']}'), muted('${dateTime(p['created_at'])} · ${duration(p['seconds'])}')])),
          ],
        ),
      Panel(title: 'History', children: [
        if (history.isEmpty) emptyNote('No activity yet.'),
        for (final f in history)
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 5),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('${kindLabels[f['kind']] ?? f['kind']} — ${f['note']}'),
              muted(joined([dateTime(f['done_at']), f['user_name']])),
            ]),
          ),
      ]),
    ];
  }
}

typedef _Change = Future<bool> Function(Future<Json> Function() request, String message);

class _StatusPanel extends StatefulWidget {
  const _StatusPanel({super.key, required this.lead, required this.change});
  final Json lead;
  final _Change change;
  @override
  State<_StatusPanel> createState() => _StatusPanelState();
}

class _StatusPanelState extends State<_StatusPanel> {
  late String status = '${widget.lead['status']}';
  late final Json form = {
    'dealValue': toInt(widget.lead['deal_value']) > 0 ? '${toInt(widget.lead['deal_value'])}' : '',
    'lostReason': widget.lead['lost_reason'] ?? '',
  };

  @override
  Widget build(BuildContext context) => Panel(title: 'Status', children: [
        Pick('Stage', status, statusLabels, (v) => setState(() => status = v)),
        if (status == 'won') MapField(form, 'dealValue', 'Deal value (THB)', keyboard: TextInputType.number),
        if (status == 'lost') MapField(form, 'lostReason', 'Why was it lost?'),
        BusyButton('Save status', () async {
          await widget.change(() => api.put('/leads/${widget.lead['id']}/status', {'status': status, ...form}), 'Status updated.');
        }),
      ]);
}

class _AssignPanel extends StatefulWidget {
  const _AssignPanel({super.key, required this.lead, required this.change});
  final Json lead;
  final _Change change;
  @override
  State<_AssignPanel> createState() => _AssignPanelState();
}

class _AssignPanelState extends State<_AssignPanel> {
  late String userId = '${widget.lead['assigned_to'] ?? ''}';
  Map<String, String> staff = {};

  @override
  void initState() {
    super.initState();
    api.get('/users/options').then((r) {
      if (mounted) setState(() => staff = {for (final s in items(r['staff'])) '${s['id']}': '${s['name']} (${s['role']})'});
    }).catchError((_) {});
  }

  @override
  Widget build(BuildContext context) => Panel(title: 'Assign', children: [
        Pick('Staff member', userId, {'': 'Nobody', ...staff}, (v) => setState(() => userId = v)),
        BusyButton('Assign', () async {
          await widget.change(() => api.put('/leads/${widget.lead['id']}/assignee', {'userId': userId}), 'Assignment saved.');
        }, outlined: true),
      ]);
}

class _ViewingPanel extends StatefulWidget {
  const _ViewingPanel({super.key, required this.lead, required this.change});
  final Json lead;
  final _Change change;
  @override
  State<_ViewingPanel> createState() => _ViewingPanelState();
}

class _ViewingPanelState extends State<_ViewingPanel> {
  late String dateValue = '${widget.lead['viewing_date'] ?? ''}';
  late String timeValue = clock(widget.lead['viewing_time']);

  Future<void> _pickDate() async {
    final today = DateTime.parse(bangkokDay());
    final current = DateTime.tryParse(dateValue);
    final picked = await showDatePicker(context: context, initialDate: current != null && !current.isBefore(today) ? current : today, firstDate: today, lastDate: today.add(const Duration(days: 730)));
    if (picked != null) setState(() => dateValue = picked.toIso8601String().substring(0, 10));
  }

  Future<void> _pickTime() async {
    final parts = timeValue.split(':');
    final picked = await showTimePicker(context: context, initialTime: parts.length == 2 ? TimeOfDay(hour: int.parse(parts[0]), minute: int.parse(parts[1])) : const TimeOfDay(hour: 10, minute: 0));
    if (picked != null) setState(() => timeValue = '${'${picked.hour}'.padLeft(2, '0')}:${'${picked.minute}'.padLeft(2, '0')}');
  }

  Future<bool> _send(String d, String t, String message) => widget.change(() => api.put('/leads/${widget.lead['id']}/viewing', {'date': d, 'time': t}), message);

  @override
  Widget build(BuildContext context) => Panel(title: 'Viewing / demo', children: [
        Row(children: [
          Expanded(child: OutlinedButton.icon(onPressed: _pickDate, icon: const Icon(Icons.event, size: 18), label: Text(dateValue.isEmpty ? 'Date' : day(dateValue)))),
          const SizedBox(width: 8),
          Expanded(child: OutlinedButton.icon(onPressed: _pickTime, icon: const Icon(Icons.access_time, size: 18), label: Text(timeValue.isEmpty ? 'Time (Bangkok)' : timeValue))),
        ]),
        const SizedBox(height: 10),
        BusyButton('Save viewing', dateValue.isEmpty ? null : () async { await _send(dateValue, timeValue, 'Viewing saved.'); }),
        if (widget.lead['viewing_date'] != null)
          TextButton(
            onPressed: () async {
              if (await confirm(context, 'Cancel this viewing?', yes: 'Cancel viewing')) await _send('', '', 'Viewing cancelled.');
            },
            child: const Text('Cancel viewing', style: TextStyle(color: C.red)),
          ),
      ]);
}

class _FollowUpPanel extends StatefulWidget {
  const _FollowUpPanel({required this.lead, required this.change});
  final Json lead;
  final _Change change;
  @override
  State<_FollowUpPanel> createState() => _FollowUpPanelState();
}

class _FollowUpPanelState extends State<_FollowUpPanel> {
  String kind = 'call';
  DateTime? due;
  final note = TextEditingController();

  @override
  void dispose() {
    note.dispose();
    super.dispose();
  }

  Future<void> _pickDue() async {
    final now = DateTime.now();
    final d = await showDatePicker(context: context, initialDate: due ?? now, firstDate: now.subtract(const Duration(days: 1)), lastDate: now.add(const Duration(days: 730)));
    if (d == null || !mounted) return;
    final t = await showTimePicker(context: context, initialTime: const TimeOfDay(hour: 10, minute: 0));
    if (t != null) setState(() => due = DateTime(d.year, d.month, d.day, t.hour, t.minute));
  }

  /// The picker has no time zone: the office works on Bangkok time.
  String? get _dueAt => due == null ? null : '${due!.toIso8601String().substring(0, 16)}:00+07:00';

  @override
  Widget build(BuildContext context) => Panel(title: 'Plan or log a follow-up', children: [
        Pick('Type', kind, {for (final k in kindLabels.entries) if (k.key != 'system') k.key: k.value}, (v) => setState(() => kind = v)),
        Row(children: [
          Expanded(
            child: OutlinedButton.icon(
              onPressed: _pickDue,
              icon: const Icon(Icons.event, size: 18),
              label: Text(due == null ? 'Due date (leave empty if done)' : '${day(due!.toIso8601String().substring(0, 10))} ${due!.toIso8601String().substring(11, 16)}'),
            ),
          ),
          if (due != null) IconButton(tooltip: 'Clear due date', onPressed: () => setState(() => due = null), icon: const Icon(Icons.clear)),
        ]),
        const SizedBox(height: 10),
        TextField(controller: note, minLines: 2, maxLines: 5, decoration: const InputDecoration(labelText: 'Note')),
        const SizedBox(height: 10),
        BusyButton(due == null ? 'Log activity' : 'Plan follow-up', () async {
          if (note.text.trim().isEmpty) {
            toast(context, 'Write a note.', error: true);
            return;
          }
          final planned = due != null;
          final ok = await widget.change(() => api.post('/leads/${widget.lead['id']}/followups', {'kind': kind, 'note': note.text, 'dueAt': _dueAt}), planned ? 'Follow-up planned.' : 'Activity logged.');
          if (ok && mounted) setState(() { note.clear(); due = null; });
        }),
      ]);
}

class _InterestsPanel extends StatefulWidget {
  const _InterestsPanel({required this.leadId, required this.interests, required this.change});
  final int leadId;
  final List<Json> interests;
  final _Change change;
  @override
  State<_InterestsPanel> createState() => _InterestsPanelState();
}

class _InterestsPanelState extends State<_InterestsPanel> {
  bool editing = false;
  List<Json> products = [];
  Set<String> refs = {};
  Json form = {'custom': ''};

  Future<void> _edit() async {
    final custom = widget.interests.where((i) => '${i['ref']}'.startsWith('custom:')).map((i) => i['title']).join('\n');
    final ok = await attempt(context, () async {
      if (products.isEmpty) products = items((await api.get('/leads/options'))['products']);
    });
    if (!ok || !mounted) return;
    setState(() {
      refs = {for (final i in widget.interests) if (!'${i['ref']}'.startsWith('custom:')) '${i['ref']}'};
      form = {'custom': custom};
      editing = true;
    });
  }

  @override
  Widget build(BuildContext context) => Panel(
        title: 'Interested products',
        trailing: editing ? null : TextButton(onPressed: _edit, child: const Text('Edit')),
        children: editing
            ? [
                InterestPicker(products: products, selected: refs, onChanged: (v) => setState(() => refs = v)),
                MapField(form, 'custom', 'Anything else (one per line)', lines: 2),
                Row(children: [
                  BusyButton('Save', () async {
                    final ok = await widget.change(() => api.put('/leads/${widget.leadId}/interests', {'refs': refs.toList(), 'custom': form['custom']}), 'Interests saved.');
                    if (ok && mounted) setState(() => editing = false);
                  }),
                  const SizedBox(width: 8),
                  TextButton(onPressed: () => setState(() => editing = false), child: const Text('Cancel')),
                ]),
              ]
            : [
                if (widget.interests.isEmpty) emptyNote('None recorded yet.'),
                for (final i in widget.interests) Text('• ${i['title']}'),
              ],
      );
}
