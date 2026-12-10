import 'package:flutter/material.dart';

import 'core/api.dart';
import 'core/theme.dart';
import 'screens/login.dart';
import 'screens/shell.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  api.restore();
  runApp(const AdminApp());
}

class AdminApp extends StatefulWidget {
  const AdminApp({super.key});
  @override
  State<AdminApp> createState() => _AdminAppState();
}

class _AdminAppState extends State<AdminApp> {
  final _navigator = GlobalKey<NavigatorState>();
  Object? _signedIn;

  @override
  void initState() {
    super.initState();
    api.addListener(_onSession);
  }

  @override
  void dispose() {
    api.removeListener(_onSession);
    super.dispose();
  }

  /// Signing out (or an expired session) closes any open screens, so the sign-in page is on top.
  void _onSession() {
    final now = api.user?['id'];
    if (_signedIn != null && now == null) _navigator.currentState?.popUntil((r) => r.isFirst);
    _signedIn = now;
    setState(() {});
  }

  @override
  Widget build(BuildContext context) => MaterialApp(
        title: 'CloudNet Admin',
        debugShowCheckedModeBanner: false,
        navigatorKey: _navigator,
        theme: buildTheme(),
        home: AnimatedSwitcher(
          duration: const Duration(milliseconds: 450),
          child: !api.ready
              ? const _Splash()
              : api.user == null
                  ? const LoginScreen()
                  : Shell(key: ValueKey(api.user!['id'])),
        ),
      );
}

class _Splash extends StatelessWidget {
  const _Splash();
  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: C.black,
        body: Center(
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            Image.asset('assets/logo-white.png', width: 220),
            const SizedBox(height: 28),
            const CircularProgressIndicator(),
          ]),
        ),
      );
}
