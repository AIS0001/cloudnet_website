import 'package:flutter/material.dart';

import '../core/api.dart';

/// Tick the products a customer is interested in.
class InterestPicker extends StatelessWidget {
  const InterestPicker({super.key, required this.products, required this.selected, required this.onChanged});
  final List<Json> products;
  final Set<String> selected;
  final ValueChanged<Set<String>> onChanged;
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(bottom: 10),
        child: Wrap(spacing: 7, runSpacing: 2, children: [
          for (final p in products)
            FilterChip(
              label: Text('${p['title']}'),
              selected: selected.contains(p['ref']),
              onSelected: (on) => onChanged(on ? {...selected, '${p['ref']}'} : ({...selected}..remove('${p['ref']}'))),
            ),
        ]),
      );
}
