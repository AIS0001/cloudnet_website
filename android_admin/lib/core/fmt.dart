/// Formatting and labels. The office works on Bangkok time, wherever the phone is.
library;

import 'package:intl/intl.dart';

import 'api.dart';

DateTime? _bangkok(dynamic v) {
  final parsed = v == null ? null : DateTime.tryParse('$v');
  return parsed?.toUtc().add(const Duration(hours: 7));
}

String date(dynamic v) {
  final d = _bangkok(v);
  return d == null ? '—' : DateFormat('d MMM yyyy').format(d);
}

String dateTime(dynamic v) {
  final d = _bangkok(v);
  return d == null ? '—' : DateFormat('d MMM yyyy, HH:mm').format(d);
}

/// A plain 'YYYY-MM-DD' (viewing dates), without any time-zone shifting.
String day(dynamic v) {
  final d = v == null ? null : DateTime.tryParse('${v}T00:00:00Z');
  return d == null ? '—' : DateFormat('EEE d MMM yyyy').format(d);
}

/// 'HH:MM:SS' to 'HH:MM'.
String clock(dynamic v) => v == null || '$v'.length < 5 ? '' : '$v'.substring(0, 5);

/// 'YYYY-MM-DD' in Bangkok, optionally some days ago.
String bangkokDay([int daysAgo = 0]) =>
    DateTime.now().toUtc().add(const Duration(hours: 7)).subtract(Duration(days: daysAgo)).toIso8601String().substring(0, 10);

bool isOverdue(dynamic v) {
  final d = v == null ? null : DateTime.tryParse('$v');
  return d != null && d.isBefore(DateTime.now());
}

int toInt(dynamic v) => num.tryParse('${v ?? ''}')?.round() ?? 0;

String baht(dynamic v) => '฿${NumberFormat('#,##0').format(toInt(v))}';

String duration(dynamic v) {
  final s = toInt(v);
  if (s == 0) return '—';
  if (s < 60) return '${s}s';
  if (s < 3600) return '${s ~/ 60}m ${s % 60}s';
  return '${s ~/ 3600}h ${(s % 3600) ~/ 60}m';
}

/// First value that is not empty.
String either(List<dynamic> values, [String fallback = '—']) {
  for (final v in values) {
    if (v != null && '$v'.isNotEmpty) return '$v';
  }
  return fallback;
}

String joined(List<dynamic> values, [String separator = ' · ']) =>
    values.where((v) => v != null && '$v'.isNotEmpty).join(separator);

String capital(String s) => s.isEmpty ? s : '${s[0].toUpperCase()}${s.substring(1)}';

const statusLabels = {'new': 'New', 'contacted': 'Contacted', 'viewing': 'Viewing', 'negotiation': 'Negotiation', 'won': 'Won', 'lost': 'Lost'};
const kindLabels = {'call': 'Call', 'whatsapp': 'WhatsApp', 'email': 'Email', 'meeting': 'Meeting', 'viewing': 'Viewing', 'note': 'Note', 'system': 'System'};
const sourceLabels = {
  'contact-form': 'Contact form', 'reseller': 'Reseller application', 'ai-chat': 'Clario chat', 'website': 'Website',
  'existing-customer': 'Existing customer', 'walk-in': 'Walk-in', 'phone': 'Phone call', 'line': 'LINE', 'facebook': 'Facebook',
  'referral': 'Referral', 'other': 'Other',
};

const _countries = {
  'TH': 'Thailand', 'US': 'United States', 'GB': 'United Kingdom', 'IN': 'India', 'KR': 'South Korea', 'CN': 'China', 'JP': 'Japan',
  'RU': 'Russia', 'DE': 'Germany', 'FR': 'France', 'AU': 'Australia', 'SG': 'Singapore', 'MY': 'Malaysia', 'VN': 'Vietnam',
  'ID': 'Indonesia', 'PH': 'Philippines', 'KH': 'Cambodia', 'LA': 'Laos', 'MM': 'Myanmar', 'HK': 'Hong Kong', 'TW': 'Taiwan',
  'AE': 'United Arab Emirates', 'CA': 'Canada', 'NL': 'Netherlands', 'SE': 'Sweden', 'NO': 'Norway', 'IT': 'Italy', 'ES': 'Spain',
  'CH': 'Switzerland', 'IL': 'Israel', 'SA': 'Saudi Arabia', 'PK': 'Pakistan', 'BD': 'Bangladesh', 'LK': 'Sri Lanka', 'NP': 'Nepal',
};
const _languages = {
  'en': 'English', 'th': 'Thai', 'ko': 'Korean', 'zh': 'Chinese', 'ja': 'Japanese', 'ru': 'Russian', 'de': 'German', 'fr': 'French',
  'hi': 'Hindi', 'es': 'Spanish', 'vi': 'Vietnamese', 'id': 'Indonesian', 'ar': 'Arabic', 'it': 'Italian', 'pt': 'Portuguese', 'nl': 'Dutch',
};

String countryName(dynamic code) => code == null ? '' : _countries['$code'] ?? '$code';
String languageName(dynamic code) => code == null ? '' : _languages['$code'] ?? '$code';

String flag(dynamic code) {
  final c = '${code ?? ''}';
  if (!RegExp(r'^[A-Z]{2}$').hasMatch(c)) return '🌐';
  return String.fromCharCodes(c.codeUnits.map((x) => 127397 + x));
}

String place(Json v) => either([joined([v['city'], countryName(v['country'])], ', ')], 'Unknown location');
