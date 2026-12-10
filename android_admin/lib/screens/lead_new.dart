/// Enter a walk-in, phone or existing customer by hand.
library;

import 'package:flutter/material.dart';

import '../core/api.dart';
import '../core/fmt.dart';
import '../widgets/common.dart';
import '../widgets/interests.dart';
import 'lead_detail.dart';

class LeadNewScreen extends StatefulWidget {
  const LeadNewScreen({super.key});
  @override
  State<LeadNewScreen> createState() => _LeadNewScreenState();
}

class _LeadNewScreenState extends State<LeadNewScreen> {
  Json _form = _empty();
  Set<String> _refs = {};
  List<Json> _products = [];
  List<String> _sources = ['existing-customer'];
  Map<String, String> _staff = {};
  int _revision = 0;
  bool _dirty = false;
  final _scroll = ScrollController();

  static Json _empty() => {
        'name': '', 'company': '', 'phone': '', 'email': '', 'source': 'existing-customer', 'status': 'new',
        'dealValue': '', 'assignedTo': '', 'topic': '', 'notes': '', 'custom': '',
      };

  @override
  void initState() {
    super.initState();
    attempt(context, () async {
      final options = await api.get('/leads/options');
      final staff = await api.get('/users/options');
      if (!mounted) return;
      setState(() {
        _products = items(options['products']);
        _sources = [for (final s in options['sources'] as List) '$s'];
        _staff = {for (final s in items(staff['staff'])) '${s['id']}': '${s['name']}'};
      });
    });
  }

  @override
  void dispose() {
    _scroll.dispose();
    super.dispose();
  }

  void _changed() {
    if (!_dirty) setState(() => _dirty = true);
  }

  Future<void> _save({bool another = false, bool allowDuplicate = false}) async {
    try {
      final saved = await api.post('/leads', {..._form, 'refs': _refs.toList(), 'allowDuplicate': allowDuplicate});
      if (!mounted) return;
      if (!another) {
        setState(() => _dirty = false);
        Navigator.of(context).pushReplacement(MaterialPageRoute(builder: (_) => LeadDetailScreen(saved['id'] as int)));
        return;
      }
      toast(context, '${_form['name']} saved. Add the next customer.');
      setState(() {
        // Source, status and owner are usually the same for a whole list.
        _form = {..._empty(), 'source': _form['source'], 'status': _form['status'], 'assignedTo': _form['assignedTo']};
        _refs = {};
        _revision++;
        _dirty = false;
      });
      _scroll.jumpTo(0);
    } on ApiError catch (e) {
      if (!mounted) return;
      final duplicate = e.body['duplicate'] as Map?;
      if (duplicate == null) {
        toast(context, e.message, error: true);
        return;
      }
      final choice = await showDialog<String>(
        context: context,
        builder: (c) => AlertDialog(content: Text(e.message), actions: [
          TextButton(onPressed: () => Navigator.pop(c), child: const Text('Cancel')),
          TextButton(onPressed: () => Navigator.pop(c, 'open'), child: Text('Open ${duplicate['name']}')),
          FilledButton(onPressed: () => Navigator.pop(c, 'save'), child: const Text('Save anyway')),
        ]),
      );
      if (!mounted) return;
      if (choice == 'open') await push(context, LeadDetailScreen(duplicate['id'] as int));
      if (choice == 'save') await _save(another: another, allowDuplicate: true);
    }
  }

  Widget _field(String name, String label, {int lines = 1, TextInputType? keyboard}) =>
      MapField(_form, name, label, revision: _revision, lines: lines, keyboard: keyboard, onChanged: _changed);

  Widget _pick(String name, String label, Map<String, String> options) =>
      Pick(label, '${_form[name]}', options, (v) => setState(() { _form[name] = v; _dirty = true; }));

  @override
  Widget build(BuildContext context) => EditorScaffold(
        title: 'Add customer',
        dirty: _dirty,
        saveLabel: 'Save customer',
        onSave: _save,
        body: ListView(controller: _scroll, padding: const EdgeInsets.all(14), children: [
          Panel(title: 'Customer', children: [
            _field('name', 'Name *'),
            _field('company', 'Company / business'),
            _field('phone', 'Phone', keyboard: TextInputType.phone),
            _field('email', 'Email', keyboard: TextInputType.emailAddress),
            muted('A phone number or an email address is required.'),
          ]),
          Panel(title: 'Details', children: [
            _pick('source', 'Where from', {for (final s in _sources) s: sourceLabels[s] ?? s}),
            _pick('status', 'Status', {for (final s in statusLabels.entries) if (s.key != 'lost') s.key: s.value}),
            _pick('assignedTo', 'Assign to', {'': 'Not assigned yet', ..._staff}),
            if (_form['status'] == 'won') _field('dealValue', 'Deal value (THB)', keyboard: TextInputType.number),
            _field('topic', 'Subject'),
            _field('notes', 'Notes', lines: 3),
          ]),
          Panel(title: 'Interested in', children: [
            InterestPicker(products: _products, selected: _refs, onChanged: (v) => setState(() { _refs = v; _dirty = true; })),
            _field('custom', 'Anything else (one per line)', lines: 2),
          ]),
          BusyButton('Save and add another', () => _save(another: true), outlined: true),
        ]),
      );
}
