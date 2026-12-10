/// Company contact details used by Clario Assistant, llms.txt and search engines.
library;

import 'package:flutter/material.dart';

import '../../core/api.dart';
import '../../widgets/common.dart';

class CompanyScreen extends StatefulWidget {
  const CompanyScreen({super.key});
  @override
  State<CompanyScreen> createState() => _CompanyScreenState();
}

class _CompanyScreenState extends State<CompanyScreen> {
  Json? _d;
  bool _saved = true, _dirty = false;
  int _revision = 0;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final data = await api.get('/company');
      if (!mounted) return;
      setState(() {
        _error = null;
        _d = Json.from(data['details'] as Map);
        _saved = data['saved'] == true;
      });
    } catch (e) {
      if (mounted) setState(() => _error = '$e');
    }
  }

  Future<void> _save() async {
    await attempt(context, () async {
      final data = await api.put('/company', _d!);
      if (!mounted) return;
      setState(() {
        _d = Json.from(data['details'] as Map);
        _saved = true;
        _dirty = false;
        _revision++;
      });
    }, 'Company details saved.');
  }

  Widget _field(String name, String label, {int lines = 1, String? hint, TextInputType? keyboard}) => MapField(_d!, name, label, revision: _revision, lines: lines, hint: hint, keyboard: keyboard, onChanged: () {
        if (!_dirty) setState(() => _dirty = true);
      });

  @override
  Widget build(BuildContext context) => EditorScaffold(
        title: 'Company',
        dirty: _dirty,
        saveLabel: 'Save details',
        onSave: _d == null ? null : _save,
        body: _d == null
            ? Center(child: _error == null ? const CircularProgressIndicator() : TextButton(onPressed: _load, child: Text('$_error\nTap to try again', textAlign: TextAlign.center)))
            : ListView(padding: const EdgeInsets.all(14), children: [
                if (!_saved) const Banner2('These are the details currently printed on your website. Check them and press Save.'),
                Panel(title: 'Company and phone', children: [
                  _field('company', 'Company name *'),
                  _field('phone', 'Phone *', keyboard: TextInputType.phone),
                  _field('whatsapp', 'WhatsApp *', hint: 'With country code, e.g. +66 94 871 2350', keyboard: TextInputType.phone),
                  _field('email', 'Email', keyboard: TextInputType.emailAddress),
                ]),
                Panel(title: 'Office address', children: [
                  _field('address', 'Address (English) *', lines: 2),
                  _field('addressTh', 'Address (Thai)', lines: 2),
                  _field('mapUrl', 'Google Maps link'),
                  _field('lat', 'Latitude', hint: 'Optional. Fill both or neither.'),
                  _field('lng', 'Longitude'),
                ]),
                Panel(title: 'LINE, WeChat and Facebook', children: [
                  _field('lineId', 'LINE ID'),
                  _field('lineUrl', 'LINE link'),
                  _field('wechat', 'WeChat ID'),
                  _field('facebookName', 'Facebook page name'),
                  _field('facebookUrl', 'Facebook link'),
                ]),
                const Banner2('The text on the website’s own pages (header, footer, contact page) is part of the website code and does not change from here.'),
              ]),
      );
}
