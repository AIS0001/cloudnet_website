import 'package:flutter/material.dart';

/// CloudNet colours, matching the web admin.
class C {
  static const black = Color(0xFF0E0E0E);
  static const orange = Color(0xFFFF6A00);
  static const orangeDark = Color(0xFFC85200);
  static const orangeSoft = Color(0xFFFFF0E5);
  static const bg = Color(0xFFF5F5F5);
  static const line = Color(0xFFE5E5E5);
  static const muted = Color(0xFF6E6E6E);
  static const red = Color(0xFFC62828);
  static const green = Color(0xFF1F8A4C);
  static const amber = Color(0xFFB7791F);
  static const blue = Color(0xFF2563A8);
}

ThemeData buildTheme() {
  final scheme = ColorScheme.fromSeed(seedColor: C.orange, primary: C.orange, onPrimary: Colors.white, surface: Colors.white);
  OutlineInputBorder border(Color c, [double w = 1]) => OutlineInputBorder(borderRadius: BorderRadius.circular(10), borderSide: BorderSide(color: c, width: w));
  const shape = RoundedRectangleBorder(borderRadius: BorderRadius.all(Radius.circular(10)));
  return ThemeData(
    colorScheme: scheme,
    scaffoldBackgroundColor: C.bg,
    appBarTheme: const AppBarTheme(backgroundColor: C.black, foregroundColor: Colors.white, surfaceTintColor: Colors.transparent),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: Colors.white,
      isDense: true,
      contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 13),
      border: border(const Color(0xFFCFCFCF)),
      enabledBorder: border(const Color(0xFFCFCFCF)),
      focusedBorder: border(C.orange, 1.8),
    ),
    filledButtonTheme: FilledButtonThemeData(style: FilledButton.styleFrom(shape: shape, minimumSize: const Size(0, 46), textStyle: const TextStyle(fontWeight: FontWeight.w700))),
    outlinedButtonTheme: OutlinedButtonThemeData(style: OutlinedButton.styleFrom(shape: shape, minimumSize: const Size(0, 42), foregroundColor: C.black, side: const BorderSide(color: Color(0xFFCFCFCF)))),
    cardTheme: CardThemeData(
      color: Colors.white,
      elevation: 0,
      margin: const EdgeInsets.only(bottom: 12),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14), side: const BorderSide(color: C.line)),
      clipBehavior: Clip.antiAlias,
    ),
    navigationBarTheme: const NavigationBarThemeData(backgroundColor: Colors.white, indicatorColor: C.orangeSoft),
    floatingActionButtonTheme: const FloatingActionButtonThemeData(backgroundColor: C.orange, foregroundColor: Colors.white),
    dividerTheme: const DividerThemeData(color: C.line, space: 1),
  );
}
