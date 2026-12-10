/// Lead list with search and filters.
library;

import 'package:flutter/material.dart';

import '../core/api.dart';
import '../core/fmt.dart';
import '../widgets/common.dart';
import 'lead_detail.dart';
import 'lead_new.dart';

/// The list as a screen of its own, opened from the dashboard with filters already set.
class LeadsScreen extends StatelessWidget {
  const LeadsScreen({super.key, required this.title, required this.filters});
  final String title;
  final Map<String, String> filters;
  @override
  Widget build(BuildContext context) => Scaffold(appBar: AppBar(title: Text(title)), body: LeadsView(initial: filters));
}

class LeadsView extends StatefulWidget {
  const LeadsView({super.key, this.initial = const {}});
  final Map<String, String> initial;
  @override
  State<LeadsView> createState() => _LeadsViewState();
}

class _LeadsViewState extends State<LeadsView> {
  late final Map<String, String> _filters = {...widget.initial};
  late final _search = TextEditingController(text: widget.initial['q'] ?? '');
  final _list = GlobalKey<LoaderState<List<Json>>>();
  Map<String, String> _staff = {};
  int _shown = 30;

  @override
  void initState() {
    super.initState();
    if (api.isManager) {
      api.get('/users/options').then((r) {
        if (mounted) setState(() => _staff = {for (final s in items(r['staff'])) '${s['id']}': '${s['name']}'});
      }).catchError((_) {});
    }
  }

  @override
  void dispose() {
    _search.dispose();
    super.dispose();
  }

  void _apply() {
    setState(() => _shown = 30);
    _list.currentState?.reload();
  }

  int get _activeFilters => _filters.entries.where((e) => e.key != 'q' && e.value.isNotEmpty).length;

  Future<void> _openFilters() async {
    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      showDragHandle: true,
      builder: (sheet) => StatefulBuilder(builder: (sheet, refresh) {
        Widget pick(String key, String label, Map<String, String> options) =>
            Pick(label, _filters[key] ?? '', options, (v) => refresh(() => _filters[key] = v));
        return SafeArea(
          child: SingleChildScrollView(
            padding: EdgeInsets.fromLTRB(16, 0, 16, 16 + MediaQuery.viewInsetsOf(sheet).bottom),
            child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              pick('status', 'Status', {'': 'Any status', 'open': 'Open', ...statusLabels}),
              if (api.isManager) pick('assignee', 'Assigned to', {'': 'Anyone', 'none': 'Unassigned', ..._staff}),
              pick('temp', 'Priority', const {'': 'Any', 'hot': 'Hot', 'warm': 'Warm', 'cold': 'Cold'}),
              pick('sort', 'Sort', const {'': 'Newest first', 'score': 'Highest AI score'}),
              SwitchListTile(
                contentPadding: EdgeInsets.zero,
                title: const Text('Overdue only'),
                value: _filters['overdue'] == '1',
                onChanged: (v) => refresh(() => _filters['overdue'] = v ? '1' : ''),
              ),
              Row(children: [
                TextButton(
                  onPressed: () {
                    _filters.removeWhere((k, _) => k != 'q');
                    Navigator.pop(sheet);
                  },
                  child: const Text('Clear'),
                ),
                const Spacer(),
                FilledButton(onPressed: () => Navigator.pop(sheet), child: const Text('Show results')),
              ]),
            ]),
          ),
        );
      }),
    );
    _apply();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        floatingActionButton: api.isManager
            ? FloatingActionButton.extended(
                heroTag: null,
                onPressed: () async {
                  await push(context, const LeadNewScreen());
                  _list.currentState?.reload();
                },
                icon: const Icon(Icons.person_add_alt),
                label: const Text('Add customer'),
              )
            : null,
        body: Column(children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(14, 12, 14, 0),
            child: Row(children: [
              Expanded(
                child: TextField(
                  controller: _search,
                  textInputAction: TextInputAction.search,
                  decoration: InputDecoration(
                    hintText: 'Name, company, phone, email, product',
                    prefixIcon: const Icon(Icons.search),
                    suffixIcon: _search.text.isEmpty ? null : IconButton(icon: const Icon(Icons.clear), onPressed: () { _search.clear(); _filters['q'] = ''; _apply(); }),
                  ),
                  onSubmitted: (v) {
                    _filters['q'] = v.trim();
                    _apply();
                  },
                ),
              ),
              const SizedBox(width: 8),
              IconButton.outlined(
                tooltip: 'Filters',
                onPressed: _openFilters,
                icon: Badge(isLabelVisible: _activeFilters > 0, label: Text('$_activeFilters'), child: const Icon(Icons.tune)),
              ),
            ]),
          ),
          Expanded(
            child: Loader<List<Json>>(
              key: _list,
              load: () async => items((await api.get('/leads', _filters))['leads']),
              builder: (context, leads, reload) => [
                if (leads.isEmpty) emptyNote('No leads match these filters.') else Padding(padding: const EdgeInsets.only(bottom: 8), child: muted('${leads.length} lead(s)')),
                for (final l in leads.take(_shown))
                  LeadCard(l, onTap: () async {
                    await push(context, LeadDetailScreen(l['id'] as int));
                    reload();
                  }),
                if (leads.length > _shown) OutlinedButton(onPressed: () => setState(() => _shown += 30), child: const Text('Show more')),
              ],
            ),
          ),
        ]),
      );
}

class LeadCard extends StatelessWidget {
  const LeadCard(this.lead, {super.key, required this.onTap});
  final Json lead;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Card(
        child: InkWell(
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.all(13),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Row(children: [
                Expanded(child: Text('${lead['name']}', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15.5))),
                tempPill(lead['ai_temperature'], lead['ai_score']),
                const SizedBox(width: 6),
                statusPill(lead['status']),
              ]),
              const SizedBox(height: 3),
              muted(either([joined([lead['company'], lead['phone'], lead['email']])])),
              const SizedBox(height: 6),
              Text(either([lead['product'], lead['topic']], 'General enquiry'), style: const TextStyle(fontSize: 13.5)),
              const SizedBox(height: 6),
              Row(children: [
                Expanded(child: muted('${date(lead['created_at'])} · ${either([lead['assignee_name']], 'Unassigned')}')),
                if (lead['next_due'] != null) muted('Next ${dateTime(lead['next_due'])}', alert: isOverdue(lead['next_due'])),
              ]),
              if (lead['viewing_date'] != null) muted('Viewing ${day(lead['viewing_date'])} ${clock(lead['viewing_time'])}'),
            ]),
          ),
        ),
      );
}
