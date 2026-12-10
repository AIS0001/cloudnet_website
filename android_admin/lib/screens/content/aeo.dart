/// AEO: questions and answers Google and AI assistants can quote.
library;

import 'dart:math';

import 'package:flutter/material.dart';

import '../../core/api.dart';
import '../../core/theme.dart';
import '../../widgets/common.dart';

class AeoScreen extends StatefulWidget {
  const AeoScreen({super.key});
  @override
  State<AeoScreen> createState() => _AeoScreenState();
}

class _AeoScreenState extends State<AeoScreen> {
  List<Json>? _faqs;
  bool _enabled = true, _dirty = false;
  Map<String, String> _known = {};
  final _inputs = <String, dynamic>{'path': '/', 'brief': ''};
  String _writing = '';
  int _revision = 0;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final data = await api.get('/aeo');
      if (!mounted) return;
      setState(() {
        _error = null;
        _enabled = data['enabled'] != false;
        _faqs = items(data['faqs']);
        _known = {for (final p in items(data['knownPages'])) '${p['path']}': '${p['label']}'};
      });
    } catch (e) {
      if (mounted) setState(() => _error = '$e');
    }
  }

  String _newId() => List.generate(6, (_) => Random.secure().nextInt(256).toRadixString(16).padLeft(2, '0')).join();

  void _changed() {
    if (!_dirty) setState(() => _dirty = true);
  }

  Future<void> _ai(String label, Future<void> Function() work) async {
    if (_writing.isNotEmpty) return;
    setState(() => _writing = label);
    await attempt(context, work);
    if (mounted) setState(() => _writing = '');
  }

  Future<void> _suggest() => _ai('suggest', () async {
        final path = '${_inputs['path']}';
        final existing = [for (final f in _faqs!) if (f['path'] == path) f['question']];
        final data = await api.post('/ai/aeo', {'mode': 'suggest', 'path': path, 'brief': _inputs['brief'], 'existing': existing});
        if (!mounted) return;
        setState(() {
          _faqs!.insertAll(0, [for (final f in items(data['faqs'])) {...f, 'id': _newId(), 'path': path, 'fresh': true}]);
          _dirty = true;
        });
      });

  Future<void> _answer(Json f) => _ai('${f['id']}', () async {
        final data = await api.post('/ai/aeo', {'mode': 'answer', 'path': f['path'], 'question': f['question'], 'brief': _inputs['brief']});
        if (!mounted) return;
        setState(() {
          f['answer'] = data['answer'];
          _revision++;
          _dirty = true;
        });
      });

  Future<void> _save() async {
    final incomplete = _faqs!.where((f) => ['path', 'question', 'answer'].any((k) => '${f[k] ?? ''}'.trim().isEmpty)).length;
    if (incomplete > 0 && !await confirm(context, '$incomplete item(s) are missing a page, question or answer and will be discarded. Save anyway?', yes: 'Save')) return;
    if (!mounted) return;
    await attempt(context, () async {
      final data = await api.put('/aeo', {'enabled': _enabled, 'faqs': _faqs});
      if (!mounted) return;
      setState(() {
        _faqs = items(data['faqs']);
        _revision++;
        _dirty = false;
      });
    }, 'Saved. The website shows the answers within a minute.');
  }

  @override
  Widget build(BuildContext context) {
    final faqs = _faqs;
    return EditorScaffold(
      title: 'AEO',
      dirty: _dirty,
      saveLabel: 'Save questions',
      onSave: faqs == null ? null : _save,
      body: faqs == null
          ? Center(child: _error == null ? const CircularProgressIndicator() : TextButton(onPressed: _load, child: Text('$_error\nTap to try again', textAlign: TextAlign.center)))
          : ListView(padding: const EdgeInsets.all(14), children: [
              const Banner2('Good answers reply in the first sentence, use 40–80 words and answer one question. Write the questions the way a customer would ask them.'),
              Card(
                child: SwitchListTile(
                  title: const Text('Show questions and answers on the website'),
                  value: _enabled,
                  onChanged: (v) => setState(() { _enabled = v; _dirty = true; }),
                ),
              ),
              Panel(title: 'Let AI suggest questions', children: [
                MapField(_inputs, 'path', 'Page address', revision: _revision),
                Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: Wrap(spacing: 6, children: [
                    for (final p in _known.entries)
                      ActionChip(label: Text(p.value), onPressed: () => setState(() { _inputs['path'] = p.key; _revision++; })),
                  ]),
                ),
                MapField(_inputs, 'brief', 'Anything the AI should know (optional)', lines: 2),
                BusyButton('Suggest 5 questions', _writing.isEmpty ? _suggest : null, icon: Icons.auto_awesome),
                const SizedBox(height: 8),
                OutlinedButton.icon(
                  onPressed: () => setState(() {
                    faqs.insert(0, {'id': _newId(), 'path': '${_inputs['path']}', 'question': '', 'answer': '', 'fresh': true});
                    _dirty = true;
                  }),
                  icon: const Icon(Icons.add),
                  label: const Text('Add my own'),
                ),
                const SizedBox(height: 8),
                muted('Check every AI answer before saving.'),
              ]),
              Panel(title: 'Questions (${faqs.length})', children: [
                if (faqs.isEmpty) emptyNote('Nothing yet.'),
                for (final f in faqs)
                  ExpansionTile(
                    key: ValueKey(f['id']),
                    initiallyExpanded: f['fresh'] == true,
                    maintainState: true,
                    tilePadding: EdgeInsets.zero,
                    shape: const Border(),
                    title: Text('${f['question']}'.isEmpty ? 'New question' : '${f['question']}', style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w700)),
                    subtitle: muted('${f['path']}'),
                    childrenPadding: const EdgeInsets.only(top: 6, bottom: 12),
                    children: [
                      MapField(f, 'path', 'Page', revision: _revision, onChanged: _changed),
                      MapField(f, 'question', 'Question', revision: _revision, max: 220, lines: 2, onChanged: () => setState(() => _dirty = true)),
                      MapField(f, 'answer', 'Answer (aim for 40–80 words)', revision: _revision, max: 1500, lines: 4, onChanged: _changed),
                      Row(children: [
                        Expanded(child: BusyButton(_writing == f['id'] ? 'Writing…' : 'Write answer with AI', _writing.isEmpty && '${f['question']}'.trim().isNotEmpty ? () => _answer(f) : null, icon: Icons.auto_awesome, outlined: true)),
                        IconButton(
                          tooltip: 'Remove',
                          icon: const Icon(Icons.delete_outline, color: C.red),
                          onPressed: () => setState(() { faqs.remove(f); _dirty = true; }),
                        ),
                      ]),
                    ],
                  ),
              ]),
            ]),
    );
  }
}
