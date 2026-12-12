/// Bottom tabs for the daily work, a side menu for everything else.
library;

import 'dart:async';

import 'package:flutter/material.dart';

import '../core/api.dart';
import '../core/theme.dart';
import '../widgets/common.dart';
import 'content/aeo.dart';
import 'content/company.dart';
import 'content/geo.dart';
import 'content/seo.dart';
import 'dashboard.dart';
import 'jobs.dart';
import 'leads.dart';
import 'manage.dart';
import 'visitors.dart';
import 'work.dart';

class Shell extends StatefulWidget {
  const Shell({super.key});
  @override
  State<Shell> createState() => _ShellState();
}

class _ShellState extends State<Shell> {
  int _tab = 0;
  Timer? _poll;
  final _scaffold = GlobalKey<ScaffoldState>();

  static const _titles = ['Dashboard', 'Leads', 'Viewings', 'Follow-ups'];

  @override
  void initState() {
    super.initState();
    _checkUnread();
    _poll = Timer.periodic(const Duration(minutes: 1), (_) => _checkUnread());
  }

  @override
  void dispose() {
    _poll?.cancel();
    super.dispose();
  }

  Future<void> _checkUnread() async {
    try {
      api.unread.value = (await api.get('/notifications/unread-count'))['count'] as int? ?? 0;
    } catch (_) {
      // The badge is a convenience; a failed check is retried in a minute.
    }
  }

  /// Closes the menu, opens a screen and refreshes the badge on return.
  Future<void> _open(Widget screen) async {
    _scaffold.currentState?.closeDrawer();
    await push(context, screen);
    _checkUnread();
  }

  Widget _bell() => ValueListenableBuilder<int>(
        valueListenable: api.unread,
        builder: (_, count, _) => IconButton(
          tooltip: 'Notifications',
          onPressed: () => _open(const NotificationsScreen()),
          icon: Badge(isLabelVisible: count > 0, label: Text(count > 99 ? '99+' : '$count'), backgroundColor: C.orange, child: const Icon(Icons.notifications_outlined)),
        ),
      );

  Widget _drawer() {
    final user = api.user!;
    Widget section(String title) => Padding(padding: const EdgeInsets.fromLTRB(20, 14, 20, 4), child: Text(title.toUpperCase(), style: const TextStyle(color: Colors.white38, fontSize: 11, letterSpacing: 1.4)));
    Widget link(IconData icon, String label, VoidCallback onTap, {bool selected = false}) => ListTile(
          dense: true,
          leading: Icon(icon, color: selected ? C.orange : Colors.white70, size: 22),
          title: Text(label, style: TextStyle(color: selected ? C.orange : Colors.white, fontSize: 14.5)),
          onTap: onTap,
        );
    Widget tab(IconData icon, int index) => link(icon, _titles[index], () {
          _scaffold.currentState?.closeDrawer();
          setState(() => _tab = index);
        }, selected: _tab == index);

    return Drawer(
      backgroundColor: C.black,
      child: SafeArea(
        child: Column(children: [
          Padding(padding: const EdgeInsets.fromLTRB(20, 18, 20, 8), child: Image.asset('assets/logo-white.png', height: 50)),
          Expanded(
            child: ListView(padding: EdgeInsets.zero, children: [
              tab(Icons.dashboard_outlined, 0),
              section('Sales'),
              tab(Icons.people_alt_outlined, 1),
              tab(Icons.event_available_outlined, 2),
              tab(Icons.schedule, 3),
              link(Icons.notifications_outlined, 'Notifications', () => _open(const NotificationsScreen())),
              if (api.isManager) ...[
                section('Website'),
                link(Icons.visibility_outlined, 'Visitors', () => _open(const VisitorsScreen())),
                link(Icons.search, 'SEO', () => _open(const SeoScreen())),
                link(Icons.question_answer_outlined, 'AEO', () => _open(const AeoScreen())),
                link(Icons.public, 'GEO', () => _open(const GeoScreen())),
                section('Manage'),
                link(Icons.apartment, 'Company', () => _open(const CompanyScreen())),
                link(Icons.group_outlined, 'Staff', () => _open(const StaffScreen())),
                link(Icons.work_outline, 'Jobs / Vacancies', () => _open(const JobsScreen())),
                link(Icons.auto_awesome, 'Clario Assistant', () => _open(const ClarioScreen())),
              ],
              section('Account'),
              link(Icons.person_outline, 'My profile', () => _open(const ProfileScreen())),
            ]),
          ),
          const Divider(color: Colors.white12),
          ListTile(
            title: Text('${user['name']}', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700)),
            subtitle: Text('${user['role']}', style: const TextStyle(color: C.orange, fontSize: 12)),
            trailing: IconButton(
              tooltip: 'Sign out',
              icon: const Icon(Icons.logout, color: Colors.white70),
              onPressed: () async {
                if (await confirm(context, 'Sign out?', yes: 'Sign out')) await api.signOut();
              },
            ),
          ),
        ]),
      ),
    );
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        key: _scaffold,
        appBar: AppBar(title: Text(_titles[_tab]), actions: [_bell()]),
        drawer: _drawer(),
        body: switch (_tab) {
          1 => const LeadsView(),
          2 => const ViewingsView(),
          3 => const FollowUpsView(),
          _ => const DashboardView(),
        },
        bottomNavigationBar: NavigationBar(
          selectedIndex: _tab,
          onDestinationSelected: (i) {
            if (i == 4) {
              _scaffold.currentState?.openDrawer();
            } else {
              setState(() => _tab = i);
            }
          },
          destinations: const [
            NavigationDestination(icon: Icon(Icons.dashboard_outlined), label: 'Home'),
            NavigationDestination(icon: Icon(Icons.people_alt_outlined), label: 'Leads'),
            NavigationDestination(icon: Icon(Icons.event_available_outlined), label: 'Viewings'),
            NavigationDestination(icon: Icon(Icons.schedule), label: 'Follow-ups'),
            NavigationDestination(icon: Icon(Icons.menu), label: 'More'),
          ],
        ),
      );
}
