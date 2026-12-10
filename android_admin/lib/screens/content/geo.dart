/// GEO: how AI assistants describe the company, and which AI crawlers may read the website.
library;

import 'package:flutter/material.dart';

import '../../core/api.dart';
import '../../widgets/common.dart';

const _kinds = {
  'training': 'Trains AI models',
  'search': 'Builds an AI search index (sends visitors to you)',
  'user': 'Opens a page when a person asks the assistant',
};

class GeoScreen extends StatefulWidget {
  const GeoScreen({super.key});
  @override
  State<GeoScreen> createState() => _GeoScreenState();
}

class _GeoScreenState extends State<GeoScreen> {
  Json? _s;
  List<Json> _bots = [];
  String _siteUrl = '';
  final _inputs = <String, dynamic>{'brief': ''};
  bool _dirty = false;
  int _revision = 0;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final data = await api.get('/geo');
      if (!mounted) return;
      setState(() {
        _error = null;
        _s = Json.from(data['settings'] as Map);
        _bots = items(data['bots']);
        _siteUrl = '${data['siteUrl']}';
      });
    } catch (e) {
      if (mounted) setState(() => _error = '$e');
    }
  }

  void _changed() {
    if (!_dirty) setState(() => _dirty = true);
  }

  Future<void> _write() async {
    await attempt(context, () async {
      final s = _s!;
      final data = await api.post('/ai/geo', {
        'brief': _inputs['brief'],
        'current': {'entityDescription': s['entityDescription'], 'keyFacts': s['keyFacts'], 'serviceAreas': s['serviceAreas']},
      });
      if (!mounted) return;
      setState(() {
        // Keep what is already there when the AI returns nothing for a field.
        s.addAll({for (final e in data.entries) if (e.value != null && '${e.value}'.isNotEmpty) e.key: e.value});
        _revision++;
        _dirty = true;
      });
    });
  }

  Future<void> _save() async {
    await attempt(context, () async {
      final data = await api.put('/geo', _s!);
      if (!mounted) return;
      setState(() {
        _s = Json.from(data['settings'] as Map);
        _revision++;
        _dirty = false;
      });
    }, 'Saved.');
  }

  Widget _field(String name, String label, {int lines = 1, int? max, String? hint}) =>
      MapField(_s!, name, label, revision: _revision, lines: lines, max: max, hint: hint, onChanged: _changed);

  @override
  Widget build(BuildContext context) {
    final s = _s;
    final crawlers = s == null ? <String, dynamic>{} : Json.from(s['crawlers'] as Map);
    return EditorScaffold(
      title: 'GEO',
      dirty: _dirty,
      saveLabel: 'Save GEO settings',
      onSave: s == null ? null : _save,
      body: s == null
          ? Center(child: _error == null ? const CircularProgressIndicator() : TextButton(onPressed: _load, child: Text('$_error\nTap to try again', textAlign: TextAlign.center)))
          : ListView(padding: const EdgeInsets.all(14), children: [
              Panel(title: 'Write with AI', children: [
                MapField(_inputs, 'brief', 'Facts the AI should use', lines: 3),
                BusyButton('Write with AI', _write, icon: Icons.auto_awesome),
                const SizedBox(height: 8),
                muted('It fills the fields below. Check every fact before saving.'),
              ]),
              Panel(title: 'Facts for AI assistants', children: [
                SwitchListTile(
                  contentPadding: EdgeInsets.zero,
                  title: const Text('Publish llms.txt'),
                  subtitle: const Text('A plain-text summary of your company for AI assistants'),
                  value: s['llmsEnabled'] == true,
                  onChanged: (v) => setState(() { s['llmsEnabled'] = v; _dirty = true; }),
                ),
                const SizedBox(height: 8),
                _field('entityName', 'Company name', max: 120),
                _field('entityDescription', 'Description', lines: 4, max: 700),
                _field('audience', 'Who you help', lines: 2, max: 300),
                _field('keyFacts', 'Key facts', lines: 4, hint: 'One per line'),
                _field('services', 'Services', lines: 4, hint: 'One per line'),
                _field('serviceAreas', 'Areas served', lines: 3, hint: 'One per line'),
                _field('citationNote', 'How to cite you', lines: 2, max: 300),
                _field('extraNotes', 'Extra notes', lines: 3, max: 4000),
                Row(children: [
                  TextButton(onPressed: () => openLink(context, '$_siteUrl/llms.txt'), child: const Text('llms.txt')),
                  TextButton(onPressed: () => openLink(context, '$_siteUrl/robots.txt'), child: const Text('robots.txt')),
                ]),
              ]),
              Panel(title: 'AI crawlers', children: [
                muted('“Default” follows the general rules. Blocking a search crawler means that assistant can no longer recommend your pages.'),
                const SizedBox(height: 10),
                for (final b in _bots)
                  Pick('${b['id']} · ${b['vendor']} — ${_kinds[b['kind']] ?? b['kind']}', '${crawlers[b['id']] ?? 'default'}', const {'default': 'Default', 'allow': 'Allow', 'block': 'Block'}, (v) {
                    setState(() {
                      s['crawlers'] = {...crawlers, '${b['id']}': v};
                      _dirty = true;
                    });
                  }),
              ]),
            ]),
    );
  }
}
