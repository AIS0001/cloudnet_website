/// Job vacancies shown on the website's Jobs / Vacancy page.
library;

import 'package:flutter/material.dart';

import '../core/api.dart';
import '../core/fmt.dart';
import '../core/theme.dart';
import '../widgets/common.dart';

const _statusLabels = {'open': 'Open', 'draft': 'Draft', 'closed': 'Closed'};
const _statusColors = {'open': C.green, 'draft': C.orange, 'closed': C.red};
const _types = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance'];
const _modes = ['On-site', 'Hybrid', 'Remote', 'Field work'];

class JobsScreen extends StatefulWidget {
  const JobsScreen({super.key});
  @override
  State<JobsScreen> createState() => _JobsScreenState();
}

class _JobsScreenState extends State<JobsScreen> {
  final _list = GlobalKey<LoaderState<Json>>();

  Future<void> _edit([Json? job]) async {
    await push(context, JobEditScreen(job: job));
    await _list.currentState?.reload();
  }

  Future<void> _setStatus(Json job, String status, String message) async {
    await attempt(context, () => api.put('/jobs/${job['id']}', {...job, 'status': status}), message);
    await _list.currentState?.reload();
  }

  Future<void> _delete(Json job) async {
    if (!await confirm(context, 'Delete “${job['title']}” for good? Use Close instead if you may want it again.', yes: 'Delete')) return;
    if (!mounted) return;
    await attempt(context, () => api.delete('/jobs/${job['id']}'), 'Vacancy deleted.');
    await _list.currentState?.reload();
  }

  /// Open on the website until its closing date has passed.
  bool _expired(Json job) => job['status'] == 'open' && job['closingDate'] != null && '${job['closingDate']}'.compareTo(bangkokDay()) < 0;

  Widget _card(Json job) {
    final expired = _expired(job);
    final status = '${job['status']}';
    final open = status == 'open';
    final openings = toInt(job['openings']);
    return Panel(
      title: '${job['title']}',
      trailing: Pill(expired ? 'Expired' : _statusLabels[status] ?? status, color: expired ? C.red : _statusColors[status] ?? C.muted),
      children: [
        Text(joined([job['location'], job['workMode'], job['jobType']])),
        muted(joined([job['department'], '$openings opening${openings == 1 ? '' : 's'}', job['closingDate'] == null ? null : 'closes ${day(job['closingDate'])}'])),
        if (job['featured'] == true) Padding(padding: const EdgeInsets.only(top: 6), child: Align(alignment: Alignment.centerLeft, child: const Pill('Urgent hiring', color: C.orange))),
        const SizedBox(height: 8),
        Wrap(spacing: 8, children: [
          OutlinedButton(onPressed: () => _edit(job), child: const Text('Edit')),
          OutlinedButton(
            onPressed: () => _setStatus(job, open ? 'closed' : 'open', open ? 'Vacancy closed. It is no longer on the website.' : 'Vacancy is now on the website.'),
            child: Text(open ? 'Close' : status == 'draft' ? 'Publish' : 'Re-open'),
          ),
          TextButton(onPressed: () => _delete(job), child: const Text('Delete', style: TextStyle(color: C.red))),
        ]),
      ],
    );
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Jobs / Vacancies')),
        floatingActionButton: FloatingActionButton.extended(onPressed: _edit, icon: const Icon(Icons.add), label: const Text('Post a vacancy')),
        body: Loader<Json>(
          key: _list,
          load: () => api.get('/jobs'),
          builder: (context, data, reload) {
            final jobs = items(data['jobs']);
            return [
              const Banner2('Open vacancies appear on the website’s Jobs page. Draft and closed ones stay hidden.'),
              if (jobs.isEmpty) emptyNote('No vacancies yet. Press “Post a vacancy” to add the first one.'),
              for (final job in jobs) _card(job),
            ];
          },
        ),
      );
}

class JobEditScreen extends StatefulWidget {
  const JobEditScreen({super.key, this.job});
  final Json? job;
  @override
  State<JobEditScreen> createState() => _JobEditScreenState();
}

class _JobEditScreenState extends State<JobEditScreen> {
  late final Json _d;
  bool _dirty = false;
  int _revision = 0;
  final _brief = TextEditingController();

  @override
  void dispose() {
    _brief.dispose();
    super.dispose();
  }

  @override
  void initState() {
    super.initState();
    _d = {
      'title': '', 'department': '', 'location': '', 'jobType': 'Full-time', 'workMode': '', 'experience': '', 'salary': '', 'openings': '1',
      'summary': '', 'description': '', 'responsibilities': '', 'requirements': '', 'benefits': '', 'applyEmail': '', 'featured': false, 'status': 'open', 'closingDate': '',
      // The three lists are edited as plain text, one point per line.
      for (final e in (widget.job ?? const <String, dynamic>{}).entries) e.key: e.value is List ? (e.value as List).join('\n') : (e.value ?? ''),
    };
    _d['openings'] = '${_d['openings']}';
  }

  void _touch() {
    if (!_dirty) setState(() => _dirty = true);
  }

  void _set(String name, dynamic value) => setState(() {
        _d[name] = value;
        _dirty = true;
      });

  Widget _field(String name, String label, {int lines = 1, String? hint, int? max, TextInputType? keyboard}) =>
      MapField(_d, name, label, revision: _revision, lines: lines, hint: hint, max: max, keyboard: keyboard, onChanged: _touch);

  Future<void> _pickDate() async {
    final today = DateTime.now();
    final first = DateTime(today.year, today.month, today.day);
    final current = DateTime.tryParse('${_d['closingDate']}');
    final picked = await showDatePicker(
      context: context,
      initialDate: current != null && !current.isBefore(first) ? current : first.add(const Duration(days: 30)),
      firstDate: first,
      lastDate: first.add(const Duration(days: 730)),
    );
    if (picked != null) _set('closingDate', picked.toIso8601String().substring(0, 10));
  }

  /// The assistant reads a few lines about the job and fills every field. Staff review it before posting.
  Future<void> _writeWithAi() async {
    Json? data;
    final ok = await attempt(context, () async => data = await api.post('/ai/job', {'brief': _brief.text}), 'The form is filled in. Please read it before you post.');
    if (!ok || data == null || !mounted) return;
    setState(() {
      for (final e in data!.entries) {
        _d[e.key] = e.value is List ? (e.value as List).join('\n') : (e.key == 'openings' ? '${e.value}' : (e.value ?? ''));
      }
      _revision++;
      _dirty = true;
    });
  }

  Future<void> _save() async {
    final id = widget.job?['id'];
    final ok = await attempt(context, () => id == null ? api.post('/jobs', _d) : api.put('/jobs/$id', _d), id == null ? 'Vacancy posted.' : 'Vacancy saved.');
    if (ok && mounted) {
      setState(() => _dirty = false);
      Navigator.of(context).pop();
    }
  }

  @override
  Widget build(BuildContext context) {
    final closing = '${_d['closingDate']}';
    return EditorScaffold(
      title: widget.job == null ? 'Post a vacancy' : 'Edit vacancy',
      dirty: _dirty,
      saveLabel: widget.job == null ? 'Post vacancy' : 'Save changes',
      onSave: _save,
      body: ListView(padding: const EdgeInsets.all(14), keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag, children: [
        Panel(title: '✨ Write with AI', children: [
          TextField(
            controller: _brief,
            minLines: 3,
            maxLines: 7,
            maxLength: 2500,
            decoration: const InputDecoration(labelText: 'About the job', alignLabelWithHint: true, hintText: 'e.g. 2 sales executives in Pattaya to sell our POS to restaurants. Salary 20-30k plus commission. Urgent.', helperText: 'The assistant studies this and fills in every field below.', helperMaxLines: 2),
          ),
          ValueListenableBuilder<TextEditingValue>(
            valueListenable: _brief,
            builder: (_, v, _) => BusyButton('Write with AI', v.text.trim().length < 10 ? null : _writeWithAi, icon: Icons.auto_awesome),
          ),
        ]),
        Panel(title: 'The position', children: [
          _field('title', 'Job title *', max: 160),
          _field('department', 'Department', hint: 'e.g. Sales & Marketing', max: 80),
          _field('location', 'Location *', hint: 'e.g. Pattaya, Chonburi', max: 160),
          Pick('Job type', '${_d['jobType']}', {for (final t in _types) t: t}, (v) => _set('jobType', v)),
          Pick('Work style', '${_d['workMode']}', {'': 'Not stated', for (final t in _modes) t: t}, (v) => _set('workMode', v)),
          _field('openings', 'Number of openings', keyboard: TextInputType.number),
          _field('experience', 'Experience', hint: 'e.g. 1-3 years', max: 80),
          _field('salary', 'Salary', hint: 'Shown on the job card. Leave empty to hide it.', max: 120),
        ]),
        Panel(title: 'What job seekers read', children: [
          _field('summary', 'Short summary *', lines: 3, hint: 'Two sentences. It appears on the job card.', max: 400),
          _field('description', 'About the role', lines: 5, hint: 'Optional. A few paragraphs about the job and the team.', max: 6000),
          _field('responsibilities', 'Responsibilities', lines: 6, hint: 'One point per line.'),
          _field('requirements', 'Requirements', lines: 6, hint: 'One point per line.'),
          _field('benefits', 'What we offer (optional)', lines: 4, hint: 'One point per line. Leave empty to hide this section.'),
        ]),
        Panel(title: 'Publishing', children: [
          Pick('Status', '${_d['status']}', const {'open': 'Open: shown on the website', 'draft': 'Draft: hidden', 'closed': 'Closed: hidden'}, (v) => _set('status', v)),
          ListTile(
            contentPadding: EdgeInsets.zero,
            leading: const Icon(Icons.event),
            title: Text(closing.isEmpty ? 'No closing date' : 'Closes ${day(closing)}'),
            subtitle: muted('It leaves the website after this day.'),
            trailing: closing.isEmpty ? null : IconButton(tooltip: 'Remove the closing date', icon: const Icon(Icons.close), onPressed: () => _set('closingDate', '')),
            onTap: _pickDate,
          ),
          _field('applyEmail', 'Send applications to', hint: 'Leave empty to use the company email.', keyboard: TextInputType.emailAddress, max: 190),
          SwitchListTile(
            contentPadding: EdgeInsets.zero,
            value: _d['featured'] == true,
            title: const Text('Urgent hiring'),
            subtitle: muted('Shows an “Urgent” badge on the website.'),
            onChanged: (v) => _set('featured', v),
          ),
        ]),
      ]),
    );
  }
}
