/// Building blocks shared by all screens.
library;

import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../core/fmt.dart';
import '../core/theme.dart';

Future<T?> push<T>(BuildContext context, Widget screen) => Navigator.of(context).push<T>(MaterialPageRoute(builder: (_) => screen));

void toast(BuildContext context, String message, {bool error = false}) {
  final messenger = ScaffoldMessenger.of(context);
  messenger.hideCurrentSnackBar();
  messenger.showSnackBar(SnackBar(content: Text(message), backgroundColor: error ? C.red : C.black, behavior: SnackBarBehavior.floating));
}

/// Runs a request and reports the result. Returns true when it worked.
Future<bool> attempt(BuildContext context, Future<void> Function() action, [String? success]) async {
  try {
    await action();
    if (context.mounted && success != null) toast(context, success);
    return true;
  } catch (e) {
    if (context.mounted) toast(context, '$e', error: true);
    return false;
  }
}

Future<bool> confirm(BuildContext context, String message, {String yes = 'Yes'}) async =>
    await showDialog<bool>(
      context: context,
      builder: (c) => AlertDialog(content: Text(message), actions: [
        TextButton(onPressed: () => Navigator.pop(c, false), child: const Text('Cancel')),
        FilledButton(onPressed: () => Navigator.pop(c, true), child: Text(yes)),
      ]),
    ) ??
    false;

/// A small form in a dialog. Returns the typed values, or null when cancelled.
Future<List<String>?> ask(BuildContext context, String title, List<({String label, String value, bool secret})> fields, {String save = 'Save'}) =>
    showDialog<List<String>>(context: context, builder: (_) => _AskDialog(title: title, fields: fields, save: save));

class _AskDialog extends StatefulWidget {
  const _AskDialog({required this.title, required this.fields, required this.save});
  final String title;
  final List<({String label, String value, bool secret})> fields;
  final String save;
  @override
  State<_AskDialog> createState() => _AskDialogState();
}

class _AskDialogState extends State<_AskDialog> {
  late final controllers = [for (final f in widget.fields) TextEditingController(text: f.value)];

  @override
  void dispose() {
    for (final c in controllers) {
      c.dispose();
    }
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => AlertDialog(
        title: Text(widget.title, style: const TextStyle(fontSize: 18)),
        content: SingleChildScrollView(
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            for (var i = 0; i < widget.fields.length; i++)
              Padding(
                padding: const EdgeInsets.only(top: 10),
                child: TextField(controller: controllers[i], obscureText: widget.fields[i].secret, decoration: InputDecoration(labelText: widget.fields[i].label)),
              ),
          ]),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
          FilledButton(onPressed: () => Navigator.pop(context, [for (final c in controllers) c.text]), child: Text(widget.save)),
        ],
      );
}

Future<void> openLink(BuildContext context, String url) async {
  final ok = await launchUrl(Uri.parse(url), mode: LaunchMode.externalApplication).catchError((_) => false);
  if (!ok && context.mounted) toast(context, 'No app can open this link.', error: true);
}

/// Loads data, shows a spinner or error, and supports pull-to-refresh.
class Loader<T> extends StatefulWidget {
  const Loader({super.key, required this.load, required this.builder, this.padding = const EdgeInsets.fromLTRB(14, 14, 14, 90)});
  final Future<T> Function() load;
  final List<Widget> Function(BuildContext context, T data, Future<void> Function() reload) builder;
  final EdgeInsets padding;
  @override
  State<Loader<T>> createState() => LoaderState<T>();
}

class LoaderState<T> extends State<Loader<T>> {
  T? _data;
  String? _error;
  int _latest = 0;

  @override
  void initState() {
    super.initState();
    reload();
  }

  /// A slow, outdated response never overwrites a newer one.
  Future<void> reload() async {
    final mine = ++_latest;
    try {
      final data = await widget.load();
      if (mounted && mine == _latest) setState(() { _data = data; _error = null; });
    } catch (e) {
      if (!mounted || mine != _latest) return;
      setState(() => _error = '$e');
      if (_data != null) toast(context, '$e', error: true);
    }
  }

  @override
  Widget build(BuildContext context) {
    final data = _data;
    if (data == null) {
      if (_error == null) return const Center(child: CircularProgressIndicator());
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(28),
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            const Icon(Icons.cloud_off, size: 44, color: C.muted),
            const SizedBox(height: 12),
            Text(_error!, textAlign: TextAlign.center),
            const SizedBox(height: 14),
            FilledButton(onPressed: () { setState(() => _error = null); reload(); }, child: const Text('Try again')),
          ]),
        ),
      );
    }
    final children = widget.builder(context, data, reload);
    return RefreshIndicator(
      onRefresh: reload,
      child: ListView.builder(
        physics: const AlwaysScrollableScrollPhysics(),
        keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
        padding: widget.padding,
        itemCount: children.length,
        itemBuilder: (_, i) => children[i],
      ),
    );
  }
}

/// A titled white card.
class Panel extends StatelessWidget {
  const Panel({super.key, this.title, this.trailing, required this.children});
  final String? title;
  final Widget? trailing;
  final List<Widget> children;
  @override
  Widget build(BuildContext context) => Card(
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            if (title != null)
              Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: Row(children: [
                  Container(width: 4, height: 16, decoration: BoxDecoration(color: C.orange, borderRadius: BorderRadius.circular(2))),
                  const SizedBox(width: 8),
                  Expanded(child: Text(title!, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15.5))),
                  ?trailing,
                ]),
              ),
            ...children,
          ]),
        ),
      );
}

class StatTile extends StatelessWidget {
  const StatTile(this.label, this.value, {super.key, this.onTap, this.highlight = false, this.alert = false});
  final String label;
  final String value;
  final VoidCallback? onTap;
  final bool highlight, alert;
  @override
  Widget build(BuildContext context) => Material(
        color: highlight ? C.black : Colors.white,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14), side: BorderSide(color: highlight ? C.black : C.line)),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.all(12),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisAlignment: MainAxisAlignment.center, children: [
              Text(label, maxLines: 2, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 12, color: highlight ? Colors.white70 : C.muted)),
              const SizedBox(height: 4),
              FittedBox(child: Text(value, style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800, color: alert ? C.red : highlight ? C.orange : C.black))),
            ]),
          ),
        ),
      );
}

/// Tiles in rows of two (three on a wide screen).
class StatGrid extends StatelessWidget {
  const StatGrid(this.tiles, {super.key});
  final List<Widget> tiles;
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(bottom: 12),
        child: LayoutBuilder(builder: (_, box) {
          final columns = box.maxWidth > 560 ? 4 : 2;
          final width = (box.maxWidth - 10 * (columns - 1)) / columns;
          return Wrap(spacing: 10, runSpacing: 10, children: [for (final t in tiles) SizedBox(width: width, height: 84, child: t)]);
        }),
      );
}

class Pill extends StatelessWidget {
  const Pill(this.text, {super.key, this.color = C.muted});
  final String text;
  final Color color;
  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 3),
        decoration: BoxDecoration(color: color.withValues(alpha: .12), borderRadius: BorderRadius.circular(99)),
        child: Text(text, style: TextStyle(color: color, fontSize: 11.5, fontWeight: FontWeight.w700)),
      );
}

const _statusColors = {'new': C.black, 'contacted': C.blue, 'viewing': C.orangeDark, 'negotiation': C.amber, 'won': C.green, 'lost': C.red};
Widget statusPill(dynamic status) => Pill(statusLabels['$status'] ?? '$status', color: _statusColors['$status'] ?? C.muted);

Widget tempPill(dynamic temperature, [dynamic score]) {
  if (temperature == null) return const SizedBox.shrink();
  final color = temperature == 'hot' ? C.red : temperature == 'warm' ? C.orangeDark : C.muted;
  return Pill(joined([capital('$temperature'), score], ' '), color: color);
}

class KeyValue extends StatelessWidget {
  const KeyValue(this.label, this.value, {super.key});
  final String label;
  final String value;
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 4),
        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          SizedBox(width: 104, child: Text(label, style: const TextStyle(color: C.muted, fontSize: 13))),
          Expanded(child: SelectableText(value, style: const TextStyle(fontSize: 14))),
        ]),
      );
}

Widget muted(String text, {bool alert = false}) =>
    Text(text, style: TextStyle(color: alert ? C.red : C.muted, fontSize: 12.5, fontWeight: alert ? FontWeight.w700 : FontWeight.w400));

Widget emptyNote(String text) => Padding(padding: const EdgeInsets.symmetric(vertical: 8), child: Text(text, style: const TextStyle(color: C.muted)));

class Banner2 extends StatelessWidget {
  const Banner2(this.text, {super.key});
  final String text;
  @override
  Widget build(BuildContext context) => Container(
        margin: const EdgeInsets.only(bottom: 12),
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(color: C.orangeSoft, borderRadius: BorderRadius.circular(10), border: Border.all(color: C.orange.withValues(alpha: .35))),
        child: Text(text, style: const TextStyle(fontSize: 13)),
      );
}

/// Horizontal bar with a label and a value, for "top pages" style lists.
class Bar extends StatelessWidget {
  const Bar(this.label, this.value, this.fraction, {super.key});
  final String label, value;
  final double fraction;
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(bottom: 10),
        child: Column(children: [
          Row(children: [
            Expanded(child: Text(label, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 13))),
            const SizedBox(width: 8),
            Text(value, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700)),
          ]),
          const SizedBox(height: 4),
          TweenAnimationBuilder<double>(
            tween: Tween(begin: 0, end: fraction.isFinite ? fraction.clamp(0.0, 1.0).toDouble() : 0),
            duration: const Duration(milliseconds: 700),
            curve: Curves.easeOutCubic,
            builder: (_, v, _) => LinearProgressIndicator(value: v, minHeight: 6, backgroundColor: C.line, borderRadius: BorderRadius.circular(4)),
          ),
        ]),
      );
}

/// A drop-down bound to a value. `options` maps value to label.
class Pick extends StatelessWidget {
  const Pick(this.label, this.value, this.options, this.onChanged, {super.key});
  final String label;
  final String value;
  final Map<String, String> options;
  final ValueChanged<String> onChanged;
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(bottom: 10),
        child: DropdownButtonFormField<String>(
          key: ValueKey('$label-$value-${options.length}'),
          initialValue: options.containsKey(value) ? value : null,
          isExpanded: true,
          decoration: InputDecoration(labelText: label),
          items: [for (final e in options.entries) DropdownMenuItem(value: e.key, child: Text(e.value, overflow: TextOverflow.ellipsis))],
          onChanged: (v) => onChanged(v ?? ''),
        ),
      );
}

/// A text field that edits `data[name]` in place. Bump `revision` when the data is replaced (e.g. by the AI writer).
class MapField extends StatelessWidget {
  const MapField(this.data, this.name, this.label, {super.key, this.revision = 0, this.lines = 1, this.max, this.ideal, this.hint, this.keyboard, this.onChanged});
  final Map<String, dynamic> data;
  final String name, label;
  final int revision, lines;
  final int? max, ideal;
  final String? hint;
  final TextInputType? keyboard;
  final VoidCallback? onChanged;

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(bottom: 10),
        child: StatefulBuilder(builder: (context, refresh) {
          final length = '${data[name] ?? ''}'.length;
          return TextFormField(
            key: ValueKey('$name-$revision'),
            initialValue: '${data[name] ?? ''}',
            minLines: lines,
            maxLines: lines == 1 ? 1 : lines + 4,
            maxLength: max,
            keyboardType: keyboard ?? (lines > 1 ? TextInputType.multiline : TextInputType.text),
            decoration: InputDecoration(
              labelText: label,
              alignLabelWithHint: true,
              helperText: hint,
              helperMaxLines: 3,
              counterText: ideal == null ? '' : '$length/$ideal',
              counterStyle: TextStyle(color: ideal != null && length > ideal! ? C.red : C.muted),
            ),
            onChanged: (v) {
              data[name] = v;
              if (ideal != null) refresh(() {});
              onChanged?.call();
            },
          );
        }),
      );
}

/// A button that shows a spinner while its work runs, and cannot be pressed twice.
class BusyButton extends StatefulWidget {
  const BusyButton(this.label, this.onPressed, {super.key, this.icon, this.outlined = false});
  final String label;
  final Future<void> Function()? onPressed;
  final IconData? icon;
  final bool outlined;
  @override
  State<BusyButton> createState() => _BusyButtonState();
}

class _BusyButtonState extends State<BusyButton> {
  bool _busy = false;

  Future<void> _run() async {
    setState(() => _busy = true);
    try {
      await widget.onPressed!();
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final onPressed = _busy || widget.onPressed == null ? null : _run;
    final icon = _busy
        ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2))
        : widget.icon == null ? null : Icon(widget.icon, size: 18);
    final label = Text(widget.label);
    if (widget.outlined) return OutlinedButton.icon(onPressed: onPressed, icon: icon, label: label);
    return FilledButton.icon(onPressed: onPressed, icon: icon, label: label);
  }
}

/// Screen wrapper for editors: asks before leaving with unsaved changes and keeps Save at the bottom.
class EditorScaffold extends StatelessWidget {
  const EditorScaffold({super.key, required this.title, required this.dirty, required this.saveLabel, required this.onSave, required this.body, this.actions});
  final String title, saveLabel;
  final bool dirty;
  final Future<void> Function()? onSave;
  final Widget body;
  final List<Widget>? actions;

  @override
  Widget build(BuildContext context) => PopScope(
        canPop: !dirty,
        onPopInvokedWithResult: (didPop, _) async {
          if (didPop) return;
          final navigator = Navigator.of(context);
          if (await confirm(context, 'Leave without saving your changes?', yes: 'Leave')) navigator.pop();
        },
        child: Scaffold(
          appBar: AppBar(title: Text(title), actions: actions),
          body: body,
          bottomNavigationBar: onSave == null
              ? null
              : SafeArea(
                  child: Padding(
                    padding: const EdgeInsets.fromLTRB(14, 8, 14, 10),
                    child: Row(children: [
                      Expanded(child: muted(dirty ? 'You have unsaved changes.' : '')),
                      BusyButton(saveLabel, onSave, icon: Icons.check),
                    ]),
                  ),
                ),
        ),
      );
}
