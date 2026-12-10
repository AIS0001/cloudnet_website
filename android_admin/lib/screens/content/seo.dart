/// SEO: how pages appear in Google and when shared.
library;

import 'package:flutter/material.dart';

import '../../core/api.dart';
import '../../core/theme.dart';
import '../../widgets/common.dart';

class SeoScreen extends StatefulWidget {
  const SeoScreen({super.key});
  @override
  State<SeoScreen> createState() => _SeoScreenState();
}

class _SeoScreenState extends State<SeoScreen> {
  Json? _global;
  Map<String, Json> _pages = {};
  Map<String, String> _known = {};
  final _extra = <String>[];
  String _siteUrl = '';
  final _inputs = <String, dynamic>{'brief': '', 'newPath': ''};
  bool _overwrite = false, _dirty = false;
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
      final data = await api.get('/seo');
      if (!mounted) return;
      setState(() {
        _error = null;
        _global = Json.from(data['global'] as Map);
        _pages = {for (final e in (data['pages'] as Map).entries) '${e.key}': Json.from(e.value as Map)};
        _known = {for (final p in items(data['knownPages'])) '${p['path']}': '${p['label']}'};
        _siteUrl = '${data['siteUrl']}';
      });
    } catch (e) {
      if (mounted) setState(() => _error = '$e');
    }
  }

  void _changed() {
    if (!_dirty) setState(() => _dirty = true);
  }

  List<String> get _paths => {..._known.keys, ..._pages.keys, ..._extra}.toList();

  Json _page(String path) => _pages.putIfAbsent(path, () => {'title': '', 'description': '', 'keywords': '', 'ogImage': '', 'noindex': false});

  Future<void> _ai(String label, Future<void> Function() work) async {
    if (_writing.isNotEmpty) return;
    setState(() => _writing = label);
    await attempt(context, work);
    if (mounted) setState(() => _writing = '');
  }

  Future<void> _writeSite() => _ai('site', () async {
        final g = _global!;
        final data = await api.post('/ai/seo', {'scope': 'site', 'brief': _inputs['brief'], 'current': {'description': g['defaultDescription'], 'keywords': g['keywords']}});
        if (!mounted) return;
        setState(() {
          void take(String to, String from) {
            if ('${data[from] ?? ''}'.isNotEmpty) g[to] = data[from];
          }

          take('titleSuffix', 'titleSuffix');
          take('defaultDescription', 'description');
          take('keywords', 'keywords');
          _revision++;
          _dirty = true;
        });
      });

  Future<void> _writePage(String path) async {
    final current = _pages[path];
    final brief = [_known[path], _inputs['brief']].where((x) => x != null && '$x'.isNotEmpty).join('. ');
    final data = await api.post('/ai/seo', {'scope': 'page', 'path': path, 'brief': brief, 'current': {'title': current?['title'], 'description': current?['description']}});
    if (!mounted) return;
    setState(() {
      _page(path).addAll({'title': data['title'], 'description': data['description'], 'keywords': data['keywords']});
      _revision++;
      _dirty = true;
    });
  }

  Future<void> _writeAll() => _ai('all', () async {
        final todo = _paths.where((p) => _overwrite || '${_pages[p]?['title'] ?? ''}'.isEmpty || '${_pages[p]?['description'] ?? ''}'.isEmpty).toList();
        for (var i = 0; i < todo.length; i++) {
          if (!mounted) return;
          setState(() => _writing = 'all ${i + 1}/${todo.length}');
          await _writePage(todo[i]);
        }
      });

  Future<void> _save() async {
    await attempt(context, () async {
      final data = await api.put('/seo', {'global': _global, 'pages': _pages});
      if (!mounted) return;
      setState(() {
        _global = Json.from(data['global'] as Map);
        _pages = {for (final e in (data['pages'] as Map).entries) '${e.key}': Json.from(e.value as Map)};
        _revision++;
        _dirty = false;
      });
    }, 'Saved. The website picks the changes up within a minute. Values in a wrong format were cleared.');
  }

  Widget _g(String name, String label, {int lines = 1, int? max, int? ideal, String? hint}) =>
      MapField(_global!, name, label, revision: _revision, lines: lines, max: max, ideal: ideal, hint: hint, onChanged: _changed);

  @override
  Widget build(BuildContext context) => EditorScaffold(
        title: 'SEO',
        dirty: _dirty,
        saveLabel: 'Save SEO settings',
        onSave: _global == null ? null : _save,
        actions: [if (_siteUrl.isNotEmpty) IconButton(tooltip: 'View sitemap', icon: const Icon(Icons.map_outlined), onPressed: () => openLink(context, '$_siteUrl/sitemap.xml'))],
        body: _global == null
            ? Center(child: _error == null ? const CircularProgressIndicator() : TextButton(onPressed: _load, child: Text('$_error\nTap to try again', textAlign: TextAlign.center)))
            : ListView(padding: const EdgeInsets.all(14), children: [
                Panel(title: 'Checklist', children: [
                  for (final (label, done) in [
                    ('Google Search Console verification', '${_global!['googleVerification']}'.isNotEmpty),
                    ('Analytics ID saved here', '${_global!['ga4Id']}${_global!['gtmId']}'.isNotEmpty),
                    ('Business address', '${_global!['streetAddress']}'.isNotEmpty && '${_global!['locality']}'.isNotEmpty),
                    ('Keywords', '${_global!['keywords']}'.isNotEmpty),
                  ])
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 3),
                      child: Row(children: [
                        Icon(done ? Icons.check_circle : Icons.circle_outlined, size: 18, color: done ? C.green : C.muted),
                        const SizedBox(width: 8),
                        Expanded(child: Text('$label: ${done ? 'set' : 'missing'}')),
                      ]),
                    ),
                ]),
                Panel(title: 'Site-wide', children: [
                  MapField(_inputs, 'brief', 'Tell the AI what to focus on (optional)', lines: 2),
                  BusyButton('Write with AI', _writing.isEmpty ? _writeSite : null, icon: Icons.auto_awesome, outlined: true),
                  const SizedBox(height: 12),
                  _g('titleSuffix', 'Title ending', max: 60, hint: 'Added after the titles you write under Page by page.'),
                  _g('defaultDescription', 'Home page description', lines: 3, max: 320, ideal: 160),
                  _g('keywords', 'Home page keywords', lines: 3, max: 1200, hint: 'Comma separated'),
                  _g('ogImage', 'Share image', hint: 'A /path or https:// address.'),
                  _g('twitterHandle', 'X (Twitter) handle'),
                ]),
                Panel(title: 'Google and analytics', children: [
                  _g('googleVerification', 'Google Search Console code', hint: 'Only the code from the content="…" part of the meta tag.'),
                  _g('bingVerification', 'Bing code'),
                  _g('yandexVerification', 'Yandex code'),
                  _g('ga4Id', 'Google Analytics 4 ID'),
                  _g('gtmId', 'Google Tag Manager ID'),
                  muted('Your website’s page already contains its Google tags, so these IDs are kept here for reference.'),
                ]),
                Panel(title: 'Business details', children: [
                  _g('businessName', 'Business name'),
                  _g('priceRange', 'Price range'),
                  _g('phone', 'Phone'),
                  _g('email', 'Email'),
                  _g('streetAddress', 'Street address'),
                  _g('locality', 'City'),
                  _g('region', 'Province'),
                  _g('postalCode', 'Postal code'),
                  MapField(_global!, 'lat', 'Latitude', revision: _revision, hint: 'Paste "12.93, 100.88" from Google Maps and both boxes are filled.', onChanged: () {
                    // Google Maps copies both numbers together: split them.
                    final both = RegExp(r'^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$').firstMatch('${_global!['lat']}');
                    if (both != null) {
                      setState(() {
                        _global!['lat'] = both[1];
                        _global!['lng'] = both[2];
                        _revision++;
                      });
                    }
                    _changed();
                  }),
                  _g('lng', 'Longitude'),
                  _g('sameAs', 'Your profiles', lines: 3, hint: 'One https:// link per line: Facebook, LinkedIn, YouTube…'),
                ]),
                Panel(title: 'Page by page', children: [
                  muted('Empty fields keep what the page already has.'),
                  SwitchListTile(contentPadding: EdgeInsets.zero, title: const Text('Overwrite existing'), value: _overwrite, onChanged: (v) => setState(() => _overwrite = v)),
                  BusyButton(_writing.startsWith('all ') ? 'Writing ${_writing.substring(4)}' : 'Write all pages with AI', _writing.isEmpty ? _writeAll : null, icon: Icons.auto_awesome, outlined: true),
                  const SizedBox(height: 6),
                  for (final path in _paths) _pageTile(path),
                  const SizedBox(height: 10),
                  Row(children: [
                    Expanded(child: MapField(_inputs, 'newPath', '/another-page', revision: _extra.length)),
                    const SizedBox(width: 8),
                    OutlinedButton(
                      onPressed: () {
                        final path = '/${'${_inputs['newPath']}'.trim().replaceAll(RegExp(r'^/+|/+$'), '').toLowerCase()}';
                        if (path == '/' || _paths.contains(path)) return;
                        setState(() {
                          _extra.add(path);
                          _inputs['newPath'] = '';
                        });
                      },
                      child: const Text('Add page'),
                    ),
                  ]),
                ]),
              ]),
      );

  Widget _pageTile(String path) {
    final p = _pages[path];
    final hidden = p?['noindex'] == true;
    final filled = '${p?['title'] ?? ''}${p?['description'] ?? ''}'.isNotEmpty || hidden;
    // An entry left completely empty is dropped by the server on save.
    Widget field(String name, String label, {int lines = 1, int? max, int? ideal}) =>
        MapField(_page(path), name, label, key: ValueKey('$path-$name'), revision: _revision, lines: lines, max: max, ideal: ideal, onChanged: _changed);
    return ExpansionTile(
      key: PageStorageKey(path),
      tilePadding: EdgeInsets.zero,
      shape: const Border(),
      title: Text(_known[path] ?? 'Custom page', style: const TextStyle(fontSize: 14.5, fontWeight: FontWeight.w700)),
      subtitle: muted(path),
      trailing: Pill(hidden ? 'Hidden' : filled ? 'Customised' : 'Default', color: hidden ? C.red : filled ? C.green : C.muted),
      childrenPadding: const EdgeInsets.only(top: 6, bottom: 12),
      children: [
        field('title', 'Title', max: 120, ideal: 60),
        field('description', 'Description', lines: 3, max: 320, ideal: 160),
        field('keywords', 'Keywords', max: 600),
        field('ogImage', 'Share image'),
        SwitchListTile(
          contentPadding: EdgeInsets.zero,
          title: const Text('Hide this page from search engines'),
          value: hidden,
          onChanged: (v) => setState(() { _page(path)['noindex'] = v; _dirty = true; }),
        ),
        BusyButton(_writing == path ? 'Writing…' : 'Write with AI', _writing.isEmpty ? () => _ai(path, () => _writePage(path)) : null, icon: Icons.auto_awesome, outlined: true),
      ],
    );
  }
}
