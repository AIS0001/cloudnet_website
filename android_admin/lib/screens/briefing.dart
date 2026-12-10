/// The customer briefing as a PDF, to print, save or share. Same layout as the web admin's.
library;

import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart' show rootBundle;
import 'package:pdf/pdf.dart';
import 'package:pdf/widgets.dart' as pw;
import 'package:printing/printing.dart';

import '../core/api.dart';
import '../core/fmt.dart';

class BriefingScreen extends StatelessWidget {
  const BriefingScreen(this.data, {super.key});
  final Json data;

  @override
  Widget build(BuildContext context) {
    final lead = data['lead'] as Map;
    return Scaffold(
      appBar: AppBar(title: const Text('Customer briefing')),
      body: PdfPreview(
        build: (_) => buildBriefing(data),
        pdfFileName: 'Briefing - ${lead['name']} - Lead ${lead['id']}.pdf'.replaceAll(RegExp(r'[\\/:*?"<>|]'), ''),
        canChangeOrientation: false,
        canChangePageFormat: false,
        canDebug: false,
      ),
    );
  }
}

const _dark = PdfColor.fromInt(0xFF141414);
const _orange = PdfColor.fromInt(0xFFF26B1D);
const _soft = PdfColor.fromInt(0xFFF6F6F6);
const _grey = PdfColor.fromInt(0xFF6B6B6B);
const _line = PdfColor.fromInt(0xFFE2E2E2);

const _company = {
  'company': 'CloudNet Softwares',
  'phone': '+66 94 871 2350',
  'email': 'info@cloudnetsoftwares.com',
  'address': '109/19, Soi 14, Pattaya, Moo 10, Nong Prue, Banglamung, Chonburi',
};

/// Fonts that cover Thai, Korean and the baht sign are downloaded once and cached. Without a connection
/// to fetch them the PDF still builds with the built-in font.
Future<pw.ThemeData> _theme() async {
  try {
    return pw.ThemeData.withFont(
      base: await PdfGoogleFonts.notoSansRegular(),
      bold: await PdfGoogleFonts.notoSansBold(),
      fontFallback: [await PdfGoogleFonts.notoSansThaiRegular(), await PdfGoogleFonts.notoSansKRRegular()],
    );
  } catch (_) {
    return pw.ThemeData.base();
  }
}

Future<Uint8List> buildBriefing(Json data) async {
  final lead = Json.from(data['lead'] as Map);
  final followups = items(data['followups']);
  final interests = items(data['interests']);
  final transcript = items(data['transcript']);
  final profile = [for (final x in data['profile'] as List) '$x'];
  final visitor = data['visitor'] == null ? null : Json.from(data['visitor'] as Map);
  final open = followups.where((f) => f['done_at'] == null && f['due_at'] != null).toList();
  final history = followups.where((f) => f['done_at'] != null).toList();

  var business = Json.from(_company);
  try {
    final saved = (await api.get('/public/site'))['company'];
    if (saved != null) business = Json.from(saved as Map);
  } catch (_) {
    // The built-in details are used.
  }

  final logo = pw.MemoryImage((await rootBundle.load('assets/logo-white.png')).buffer.asUint8List());
  final doc = pw.Document(theme: await _theme(), title: 'Customer briefing - ${lead['name']}');

  pw.Widget heading(String text) => pw.Container(
        margin: const pw.EdgeInsets.only(top: 14, bottom: 7),
        padding: const pw.EdgeInsets.only(left: 7),
        decoration: const pw.BoxDecoration(border: pw.Border(left: pw.BorderSide(color: _orange, width: 3))),
        child: pw.Text(text.toUpperCase(), style: pw.TextStyle(fontWeight: pw.FontWeight.bold, fontSize: 10.5, letterSpacing: .8)),
      );

  pw.Widget tile(String label, String value) => pw.Expanded(
        child: pw.Container(
          height: 44,
          margin: const pw.EdgeInsets.symmetric(horizontal: 2),
          padding: const pw.EdgeInsets.all(7),
          decoration: const pw.BoxDecoration(color: _soft, border: pw.Border(top: pw.BorderSide(color: _orange, width: 2))),
          child: pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.start, children: [
            pw.Text(label.toUpperCase(), style: const pw.TextStyle(fontSize: 6.5, color: _grey)),
            pw.SizedBox(height: 3),
            pw.Text(value, maxLines: 2, style: pw.TextStyle(fontSize: 9, fontWeight: pw.FontWeight.bold)),
          ]),
        ),
      );

  pw.Widget table(List<String> headers, List<List<String>> rows, Map<int, pw.TableColumnWidth> widths) => pw.TableHelper.fromTextArray(
        headers: headers,
        data: rows,
        columnWidths: widths,
        border: const pw.TableBorder(horizontalInside: pw.BorderSide(color: _line, width: .5), bottom: pw.BorderSide(color: _line, width: .5)),
        headerStyle: pw.TextStyle(color: PdfColors.white, fontSize: 8, fontWeight: pw.FontWeight.bold),
        headerDecoration: const pw.BoxDecoration(color: _dark),
        headerAlignment: pw.Alignment.centerLeft,
        cellStyle: const pw.TextStyle(fontSize: 8.5),
        cellAlignment: pw.Alignment.topLeft,
        cellPadding: const pw.EdgeInsets.all(5),
      );

  final details = [
    ['Company', lead['company']],
    ['Phone', lead['phone']],
    ['Email', lead['email']],
    ['Product', lead['product']],
    ['Subject', lead['topic']],
    ['Source', sourceLabels[lead['source']] ?? lead['source']],
    ['Sent from', lead['page_url']],
    ['Deal value', toInt(lead['deal_value']) > 0 ? baht(lead['deal_value']) : null],
    ['Lost because', lead['lost_reason']],
  ].where((r) => r[1] != null && '${r[1]}'.isNotEmpty);

  doc.addPage(pw.MultiPage(
    maxPages: 100,
    pageTheme: const pw.PageTheme(pageFormat: PdfPageFormat.a4, margin: pw.EdgeInsets.fromLTRB(36, 20, 36, 22)),
    header: (_) => pw.Container(
      margin: const pw.EdgeInsets.only(bottom: 14),
      padding: const pw.EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      decoration: const pw.BoxDecoration(color: _dark, border: pw.Border(bottom: pw.BorderSide(color: _orange, width: 3))),
      child: pw.Row(mainAxisAlignment: pw.MainAxisAlignment.spaceBetween, children: [
        pw.Image(logo, height: 32),
        pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.end, children: [
          pw.Text('CUSTOMER BRIEFING', style: pw.TextStyle(color: PdfColors.white, fontSize: 13, fontWeight: pw.FontWeight.bold, letterSpacing: 1.5)),
          pw.Text('Lead #${lead['id']} · Prepared ${date(DateTime.now().toIso8601String())}', style: const pw.TextStyle(color: PdfColors.grey400, fontSize: 8)),
        ]),
      ]),
    ),
    footer: (context) => pw.Container(
      margin: const pw.EdgeInsets.only(top: 10),
      padding: const pw.EdgeInsets.only(top: 6),
      decoration: const pw.BoxDecoration(border: pw.Border(top: pw.BorderSide(color: _orange, width: 1.2))),
      child: pw.Row(crossAxisAlignment: pw.CrossAxisAlignment.end, children: [
        pw.Expanded(
          child: pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.start, children: [
            pw.Text('${business['company']}', style: pw.TextStyle(fontSize: 8, fontWeight: pw.FontWeight.bold)),
            pw.Text(joined([business['phone'], business['email']]), style: const pw.TextStyle(fontSize: 7, color: _grey)),
            pw.Text('${business['address'] ?? ''}', style: const pw.TextStyle(fontSize: 7, color: _grey)),
          ]),
        ),
        pw.Text('CONFIDENTIAL · Page ${context.pageNumber} of ${context.pagesCount}', style: const pw.TextStyle(fontSize: 7, color: _orange)),
      ]),
    ),
    build: (_) => [
      pw.Text('${lead['name']}', style: pw.TextStyle(fontSize: 22, fontWeight: pw.FontWeight.bold)),
      pw.Text(
        joined([
          lead['company'],
          'Received ${dateTime(lead['created_at'])}',
          statusLabels[lead['status']],
          lead['ai_temperature'] == null ? null : '${capital('${lead['ai_temperature']}')} ${lead['ai_score'] ?? ''}/100',
        ]),
        style: const pw.TextStyle(fontSize: 9, color: _grey),
      ),
      pw.SizedBox(height: 10),
      pw.Row(children: [
        tile('Phone', either([lead['phone']])),
        tile('Assigned to', either([lead['assignee_name']], 'Nobody yet')),
        tile('Viewing / demo', lead['viewing_date'] == null ? 'Not booked' : '${day(lead['viewing_date'])} ${clock(lead['viewing_time'])}'),
        tile('Next follow-up', open.isEmpty ? 'None planned' : dateTime((open..sort((a, b) => '${a['due_at']}'.compareTo('${b['due_at']}'))).first['due_at'])),
      ]),
      heading('Customer details'),
      for (final r in details)
        pw.Container(
          padding: const pw.EdgeInsets.symmetric(vertical: 3.5),
          decoration: const pw.BoxDecoration(border: pw.Border(bottom: pw.BorderSide(color: _line, width: .5))),
          child: pw.Row(crossAxisAlignment: pw.CrossAxisAlignment.start, children: [
            pw.SizedBox(width: 90, child: pw.Text('${r[0]}', style: const pw.TextStyle(fontSize: 8.5, color: _grey))),
            pw.Expanded(child: pw.Text('${r[1]}', style: const pw.TextStyle(fontSize: 9.5))),
          ]),
        ),
      if ('${lead['message'] ?? ''}'.isNotEmpty) ...[pw.SizedBox(height: 8), pw.Paragraph(text: '${lead['message']}', style: const pw.TextStyle(fontSize: 9.5))],
      if (interests.isNotEmpty) ...[heading('Interested products'), for (final i in interests) pw.Bullet(text: '${i['title']}', style: const pw.TextStyle(fontSize: 9.5))],
      if (profile.isNotEmpty || lead['ai_summary'] != null) ...[
        heading('Clario Assistant insights'),
        for (final p in profile) pw.Bullet(text: p, style: const pw.TextStyle(fontSize: 9.5)),
        if (lead['ai_summary'] != null) pw.Paragraph(text: '${lead['ai_summary']}', style: const pw.TextStyle(fontSize: 9.5)),
      ],
      if (open.isNotEmpty) ...[
        heading('Open follow-ups'),
        table(['Due', 'Type', 'Note', 'By'], [for (final f in open) [dateTime(f['due_at']), kindLabels[f['kind']] ?? '', '${f['note']}', either([f['user_name']])]],
            const {0: pw.FixedColumnWidth(90), 1: pw.FixedColumnWidth(55), 2: pw.FlexColumnWidth(), 3: pw.FixedColumnWidth(80)}),
      ],
      if (history.isNotEmpty) ...[
        heading('Contact history'),
        table(['Date', 'Type', 'Note', 'By'], [for (final f in history) [dateTime(f['done_at']), kindLabels[f['kind']] ?? '', '${f['note']}', either([f['user_name']])]],
            const {0: pw.FixedColumnWidth(90), 1: pw.FixedColumnWidth(55), 2: pw.FlexColumnWidth(), 3: pw.FixedColumnWidth(80)}),
      ],
      if (transcript.isNotEmpty) ...[
        heading('Chat with Clario Assistant'),
        for (final m in transcript) ...[
          pw.Text(m['role'] == 'user' ? '${lead['name']}' : 'Clario Assistant', style: pw.TextStyle(fontSize: 7.5, color: m['role'] == 'user' ? _orange : _grey, fontWeight: pw.FontWeight.bold)),
          pw.Paragraph(text: '${m['content']}', style: const pw.TextStyle(fontSize: 9), margin: const pw.EdgeInsets.only(bottom: 6)),
        ],
      ],
      if (visitor != null) ...[
        heading('Website activity'),
        pw.Text('${place(visitor)} · ${visitor['device']} · ${visitor['visits']} visit(s) · ${visitor['pages']} page views', style: const pw.TextStyle(fontSize: 9.5)),
      ],
      heading('Meeting notes'),
      for (var i = 0; i < 6; i++) pw.Container(height: 24, decoration: const pw.BoxDecoration(border: pw.Border(bottom: pw.BorderSide(color: PdfColors.grey400, width: .5)))),
    ],
  ));
  return doc.save();
}
