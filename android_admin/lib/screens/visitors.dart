/// Website visitors who accepted cookies: list with filters, and one visitor's history.
library;

import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../core/api.dart';
import '../core/fmt.dart';
import '../core/theme.dart';
import '../widgets/common.dart';
import 'lead_detail.dart';

class VisitorsScreen extends StatefulWidget {
  const VisitorsScreen({super.key});
  @override
  State<VisitorsScreen> createState() => _VisitorsScreenState();
}

class _VisitorsScreenState extends State<VisitorsScreen> {
  Map<String, String> _filters = {};
  Json _options = {};
  int _page = 1;
  final _list = GlobalKey<LoaderState<Json>>();

  @override
  void initState() {
    super.initState();
    api.get('/visitors/filters').then((r) {
      if (mounted) setState(() => _options = r);
    }).catchError((_) {});
  }

  void _apply([int page = 1]) {
    setState(() => _page = page);
    _list.currentState?.reload();
  }

  static final _presets = <String, List<String> Function()>{
    'Today': () => [bangkokDay(), bangkokDay()],
    'Yesterday': () => [bangkokDay(1), bangkokDay(1)],
    'Last 7 days': () => [bangkokDay(6), bangkokDay()],
    'Last 30 days': () => [bangkokDay(29), bangkokDay()],
    'This month': () => ['${bangkokDay().substring(0, 8)}01', bangkokDay()],
  };

  Future<void> _openFilters() async {
    final draft = {..._filters};
    final apply = await showModalBottomSheet<bool>(
      context: context,
      isScrollControlled: true,
      showDragHandle: true,
      useSafeArea: true,
      builder: (sheet) => StatefulBuilder(builder: (sheet, refresh) {
        Widget pick(String key, String label, Map<String, String> options) => Pick(label, draft[key] ?? '', options, (v) => refresh(() {
              draft[key] = v;
              if (key == 'country') draft['city'] = '';
            }));
        Widget dateButton(String key, String label) => Expanded(
              child: OutlinedButton(
                onPressed: () async {
                  final today = DateTime.parse(bangkokDay());
                  final picked = await showDatePicker(context: sheet, initialDate: DateTime.tryParse(draft[key] ?? '') ?? today, firstDate: DateTime(2024), lastDate: today.add(const Duration(days: 1)));
                  if (picked != null) refresh(() => draft[key] = picked.toIso8601String().substring(0, 10));
                },
                child: Text((draft[key] ?? '').isEmpty ? label : '$label ${draft[key]}', maxLines: 1),
              ),
            );
        final country = draft['country'] ?? '';
        return SingleChildScrollView(
          padding: EdgeInsets.fromLTRB(16, 0, 16, 16 + MediaQuery.viewInsetsOf(sheet).bottom),
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            Wrap(spacing: 7, children: [
              for (final p in _presets.entries)
                ChoiceChip(
                  label: Text(p.key),
                  selected: draft['from'] == p.value()[0] && draft['to'] == p.value()[1],
                  onSelected: (_) => refresh(() { draft['from'] = p.value()[0]; draft['to'] = p.value()[1]; }),
                ),
            ]),
            const SizedBox(height: 8),
            Row(children: [dateButton('from', 'From'), const SizedBox(width: 8), dateButton('to', 'To')]),
            const SizedBox(height: 12),
            pick('basis', 'Date means', const {'': 'Last seen', 'first': 'First visit'}),
            pick('country', 'Country', {'': 'Any', for (final c in items(_options['countries'])) '${c['country']}': '${countryName(c['country'])} (${c['n']})'}),
            pick('city', 'City', {'': 'Any', for (final c in items(_options['cities'])) if (country.isEmpty || c['country'] == country) '${c['city']}': '${c['city']} (${c['n']})'}),
            pick('device', 'Device', const {'': 'Any', 'desktop': 'Desktop', 'mobile': 'Mobile', 'tablet': 'Tablet'}),
            pick('language', 'Language', {'': 'Any', for (final l in items(_options['languages'])) '${l['lang']}': '${languageName(l['lang'])} (${l['n']})'}),
            pick('intent', 'AI intent', const {'': 'Any', 'hot': 'Hot (70+)', 'warm': 'Warm (40–69)', 'cold': 'Cold (under 40)', 'none': 'Not analysed'}),
            pick('lead', 'Sent an enquiry', const {'': 'Either', 'yes': 'Yes', 'no': 'No'}),
            pick('returning', 'Returning', const {'': 'Any', '1': '2+ visits only'}),
            pick('sort', 'Sort by', const {'': 'Last seen', 'first': 'Newest visitor', 'visits': 'Most visits', 'pages': 'Most pages', 'score': 'Highest intent'}),
            MapField(draft, 'page', 'Viewed page (e.g. nightpulse)'),
            MapField(draft, 'q', 'Search city, lead name or referrer'),
            Row(children: [
              TextButton(onPressed: () { draft.clear(); Navigator.pop(sheet, true); }, child: const Text('Clear filters')),
              const Spacer(),
              FilledButton(onPressed: () => Navigator.pop(sheet, true), child: const Text('Show results')),
            ]),
          ]),
        );
      }),
    );
    if (apply != true) return;
    _filters = draft..removeWhere((_, v) => v.isEmpty);
    _apply();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Visitors'), actions: [
          IconButton(tooltip: 'Filters', onPressed: _openFilters, icon: Badge(isLabelVisible: _filters.isNotEmpty, child: const Icon(Icons.tune))),
        ]),
        body: Loader<Json>(
          key: _list,
          load: () => api.get('/visitors', {..._filters, 'pageNo': '$_page'}),
          builder: (context, data, reload) {
            final visitors = items(data['visitors']);
            final total = toInt(data['total']);
            final pages = math.max(1, (total / math.max(1, toInt(data['pageSize']))).ceil());
            return [
              // Quick date filters, always visible so today's visitors are one tap away.
              SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.only(bottom: 8),
                child: Row(children: [
                  Padding(
                    padding: const EdgeInsets.only(right: 7),
                    child: ChoiceChip(
                      label: const Text('All'),
                      selected: !_filters.containsKey('from') && !_filters.containsKey('to'),
                      onSelected: (_) {
                        _filters = {..._filters}..remove('from')..remove('to');
                        _apply();
                      },
                    ),
                  ),
                  for (final p in _presets.entries)
                    Padding(
                      padding: const EdgeInsets.only(right: 7),
                      child: ChoiceChip(
                        label: Text(p.key),
                        selected: _filters['from'] == p.value()[0] && _filters['to'] == p.value()[1],
                        onSelected: (_) {
                          _filters = {..._filters, 'from': p.value()[0], 'to': p.value()[1]};
                          _apply();
                        },
                      ),
                    ),
                ]),
              ),
              Padding(padding: const EdgeInsets.only(bottom: 8), child: muted('$total visitor(s) · people who accepted cookies on the website')),
              if (visitors.isEmpty) emptyNote('No visitors match. Visits are recorded once the website is connected and a visitor accepts cookies.'),
              for (final v in visitors)
                Card(
                  child: ListTile(
                    leading: Text(flag(v['country']), style: const TextStyle(fontSize: 26)),
                    title: Text(place(v), style: const TextStyle(fontWeight: FontWeight.w700)),
                    subtitle: muted('${v['device']} · ${v['browser']} · ${v['visits']} visit(s) · ${v['pages']} pages\nLast seen ${dateTime(v['last_seen'])}${v['lead_name'] == null ? '' : '\nLead: ${v['lead_name']}'}'),
                    trailing: v['ai_score'] == null ? null : tempPill(toInt(v['ai_score']) >= 70 ? 'hot' : toInt(v['ai_score']) >= 40 ? 'warm' : 'cold', v['ai_score']),
                    onTap: () async {
                      await push(context, VisitorDetailScreen('${v['id']}'));
                      reload();
                    },
                  ),
                ),
              if (pages > 1)
                Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                  IconButton(tooltip: 'Previous page', onPressed: _page > 1 ? () => _apply(_page - 1) : null, icon: const Icon(Icons.chevron_left)),
                  Text('Page $_page of $pages'),
                  IconButton(tooltip: 'Next page', onPressed: _page < pages ? () => _apply(_page + 1) : null, icon: const Icon(Icons.chevron_right)),
                ]),
            ];
          },
        ),
      );
}

const _sections = [
  ('Products', r'^/(products|clario-ai)', C.orange),
  ('Services', r'^/services', C.black),
  ('Resources', r'^/resources', C.green),
  ('Contact', r'^/(contact|freelancer-reseller-program)', C.red),
  ('Home', r'^/$', Color(0xFFF5B301)),
  ('Other', r'.', Color(0xFF9A9A9A)),
];

class VisitorDetailScreen extends StatefulWidget {
  const VisitorDetailScreen(this.id, {super.key});
  final String id;
  @override
  State<VisitorDetailScreen> createState() => _VisitorDetailScreenState();
}

class _VisitorDetailScreenState extends State<VisitorDetailScreen> {
  int _shown = 15;

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Visitor')),
        body: Loader<Json>(load: () => api.get('/visitors/${widget.id}'), builder: _content),
      );

  List<Widget> _content(BuildContext context, Json data, Future<void> Function() reload) {
    final v = Json.from(data['visitor'] as Map);
    final pages = items(data['pages']);
    final ai = data['ai'] == true;

    // Totals, top pages, sections and sessions from the raw page views (the API sends newest first).
    var seconds = 0, timed = 0;
    final byPath = <String, ({int views, int seconds})>{};
    final bySection = <String, int>{};
    final sessions = <({DateTime start, DateTime end, int views, int seconds})>[];
    for (final p in pages.reversed) {
      final s = toInt(p['seconds']);
      seconds += s;
      if (s > 0) timed++;
      final path = '${p['path']}';
      final before = byPath[path] ?? (views: 0, seconds: 0);
      byPath[path] = (views: before.views + 1, seconds: before.seconds + s);
      final section = _sections.firstWhere((x) => RegExp(x.$2).hasMatch(path), orElse: () => _sections.last).$1;
      bySection[section] = (bySection[section] ?? 0) + 1;
      final at = DateTime.parse('${p['created_at']}');
      // More than 30 minutes of silence starts a new session.
      if (sessions.isNotEmpty && at.difference(sessions.last.end).inMinutes <= 30) {
        final last = sessions.removeLast();
        sessions.add((start: last.start, end: at, views: last.views + 1, seconds: last.seconds + s));
      } else {
        sessions.add((start: at, end: at, views: 1, seconds: s));
      }
    }
    final useTime = seconds > 0;
    int weight(({int views, int seconds}) x) => useTime ? x.seconds : x.views;
    final top = (byPath.entries.toList()..sort((a, b) => weight(b.value) - weight(a.value))).take(8).toList();
    final recent = sessions.reversed.take(10).toList();
    final busiest = recent.fold(1, (m, x) => math.max(m, x.views));

    return [
      Text('${flag(v['country'])} ${place(v)}', style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w800)),
      muted(v['lead_name'] == null ? 'Anonymous visitor' : 'Lead: ${v['lead_name']}'),
      if (v['lead_id'] != null) Align(alignment: Alignment.centerLeft, child: TextButton(onPressed: () => push(context, LeadDetailScreen(v['lead_id'] as int)), child: const Text('Open lead →'))),
      const SizedBox(height: 10),
      Panel(title: 'Visitor', children: [
        KeyValue('First visit', dateTime(v['first_seen'])),
        KeyValue('Last seen', dateTime(v['last_seen'])),
        KeyValue('Location', either([joined([v['city'], v['region'], v['country']], ', ')], 'Unknown')),
        KeyValue('Device', '${v['device']} · ${v['browser']}'),
        KeyValue('Language', v['language'] == null ? '—' : '${languageName('${v['language']}'.split('-').first)} (${v['language']})'),
        KeyValue('Came from', either([v['first_referrer']], 'Direct / unknown')),
      ]),
      Panel(title: 'AI insight', children: [
        if (v['ai_score'] == null)
          emptyNote(ai ? 'Generate a short summary of what this visitor wants and how likely they are to buy.' : 'AI is not configured. Add ANTHROPIC_API_KEY to web_backend/.env.')
        else ...[
          Center(child: _Gauge(toInt(v['ai_score']))),
          SelectableText('${v['ai_summary'] ?? ''}'),
          const SizedBox(height: 4),
          muted('Updated ${dateTime(v['ai_updated_at'])}'),
        ],
        const SizedBox(height: 8),
        BusyButton(v['ai_score'] == null ? 'Generate' : 'Refresh', !ai ? null : () async {
          if (await attempt(context, () => api.post('/visitors/${widget.id}/insight'))) await reload();
        }, icon: Icons.auto_awesome),
      ]),
      StatGrid([
        StatTile('Visits', '${v['visits']}', highlight: true),
        StatTile('Page views', '${v['pages']}'),
        StatTile('Different pages', '${byPath.length}'),
        StatTile('Total time', duration(seconds)),
        StatTile('Average per page', duration(timed == 0 ? 0 : (seconds / timed).round())),
      ]),
      Panel(title: useTime ? 'Where they spent time' : 'Most viewed pages', children: [
        if (top.isEmpty) emptyNote('No page views.'),
        for (final p in top) Bar(p.key, useTime ? duration(p.value.seconds) : '${p.value.views}×', weight(p.value) / math.max(1, weight(top.first.value))),
      ]),
      if (pages.isNotEmpty)
        Panel(title: 'Interest by section', children: [
          ClipRRect(
            borderRadius: BorderRadius.circular(8),
            child: SizedBox(
              height: 14,
              child: Row(children: [for (final s in _sections) if (bySection[s.$1] != null) Expanded(flex: bySection[s.$1]!, child: ColoredBox(color: s.$3, child: const SizedBox.expand()))]),
            ),
          ),
          const SizedBox(height: 8),
          Wrap(spacing: 14, runSpacing: 4, children: [
            for (final s in _sections)
              if (bySection[s.$1] != null)
                Row(mainAxisSize: MainAxisSize.min, children: [
                  Container(width: 10, height: 10, color: s.$3),
                  const SizedBox(width: 5),
                  Text('${s.$1} ${(bySection[s.$1]! * 100 / pages.length).round()}%', style: const TextStyle(fontSize: 12.5)),
                ]),
          ]),
        ]),
      Panel(title: 'Recent sessions', children: [
        for (final s in recent) Bar('${dateTime(s.start.toIso8601String())} · ${s.views} page(s)', duration(s.seconds), s.views / busiest),
      ]),
      Panel(title: 'Page history', children: [
        for (final p in pages.take(_shown))
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 5),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('${p['path']}'),
              muted(joined([dateTime(p['created_at']), duration(p['seconds']), p['referrer'] == null ? null : 'from ${p['referrer']}'])),
            ]),
          ),
        if (pages.length > _shown) TextButton(onPressed: () => setState(() => _shown += 30), child: const Text('Show more')),
      ]),
    ];
  }
}

/// Half-circle meter for buying intent (0–100), sweeping in when shown.
class _Gauge extends StatelessWidget {
  const _Gauge(this.score);
  final int score;
  @override
  Widget build(BuildContext context) => TweenAnimationBuilder<double>(
        tween: Tween(begin: 0, end: score / 100),
        duration: const Duration(milliseconds: 1000),
        curve: Curves.easeOutCubic,
        builder: (_, value, _) => SizedBox(
          width: 190,
          height: 112,
          child: CustomPaint(
            painter: _GaugePainter(value, score >= 67 ? C.red : score >= 34 ? C.orange : C.muted),
            child: Align(
              alignment: Alignment.bottomCenter,
              child: Column(mainAxisSize: MainAxisSize.min, children: [
                Text('$score', style: const TextStyle(fontSize: 30, fontWeight: FontWeight.w800)),
                Text(score >= 67 ? 'Hot' : score >= 34 ? 'Warm' : 'Cold', style: const TextStyle(color: C.muted)),
              ]),
            ),
          ),
        ),
      );
}

class _GaugePainter extends CustomPainter {
  _GaugePainter(this.value, this.color);
  final double value;
  final Color color;
  @override
  void paint(Canvas canvas, Size size) {
    final rect = Rect.fromCircle(center: Offset(size.width / 2, 92), radius: 80);
    Paint stroke(Color c) => Paint()..color = c..style = PaintingStyle.stroke..strokeWidth = 16..strokeCap = StrokeCap.round;
    canvas.drawArc(rect, math.pi, math.pi, false, stroke(C.line));
    canvas.drawArc(rect, math.pi, math.pi * value, false, stroke(color));
  }

  @override
  bool shouldRepaint(_GaugePainter old) => old.value != value;
}
