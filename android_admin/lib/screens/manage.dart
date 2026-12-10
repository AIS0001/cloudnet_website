/// Staff accounts, Clario Assistant status and the signed-in person's profile.
library;

import 'package:flutter/material.dart';

import '../core/api.dart';
import '../core/fmt.dart';
import '../core/theme.dart';
import '../widgets/common.dart';
import 'content/aeo.dart';
import 'content/company.dart';
import 'lead_detail.dart';

const _roleLabels = {'admin': 'Admin', 'manager': 'Manager', 'staff': 'Staff'};

class StaffScreen extends StatefulWidget {
  const StaffScreen({super.key});
  @override
  State<StaffScreen> createState() => _StaffScreenState();
}

class _StaffScreenState extends State<StaffScreen> {
  final _list = GlobalKey<LoaderState<Json>>();

  Future<void> _update(int id, Json body, String message) async {
    if (await attempt(context, () => api.patch('/users/$id', body), message)) {
      if (id == api.user?['id'] && body['action'] == 'contact') api.setUser({...api.user!, 'phone': body['phone'], 'whatsapp': body['whatsapp']});
    }
    await _list.currentState?.reload();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Staff')),
        body: Loader<Json>(
          key: _list,
          load: () => api.get('/users'),
          builder: (context, data, reload) => [
            for (final u in items(data['users'])) _userCard(u),
            _NewUser(roles: [for (final r in data['creatableRoles'] as List) '$r'], onCreated: reload),
          ],
        ),
      );

  Widget _userCard(Json u) {
    final id = u['id'] as int;
    final self = id == api.user?['id'];
    final canEdit = api.isAdmin || u['role'] == 'staff';
    final active = u['active'] == 1 || u['active'] == true;
    return Panel(
      title: '${u['name']}${self ? ' (you)' : ''}',
      trailing: Pill(active ? 'Active' : 'Disabled', color: active ? C.green : C.red),
      children: [
        Text('${u['email']}'),
        muted(either([joined([u['phone'], u['whatsapp'] == null ? null : 'WhatsApp ${u['whatsapp']}'])], 'No phone saved')),
        muted('Last sign-in: ${dateTime(u['last_login'])}'),
        const SizedBox(height: 8),
        if (api.isAdmin && !self)
          Pick('Role', '${u['role']}', _roleLabels, (v) => _update(id, {'action': 'role', 'role': v}, 'Role updated.'))
        else
          Align(alignment: Alignment.centerLeft, child: Pill('${_roleLabels[u['role']]}', color: C.black)),
        if (canEdit)
          Wrap(spacing: 8, children: [
            OutlinedButton(
              onPressed: () async {
                final answer = await ask(context, 'Contact — ${u['name']}', [
                  (label: 'Phone', value: '${u['phone'] ?? ''}', secret: false),
                  (label: 'WhatsApp', value: '${u['whatsapp'] ?? ''}', secret: false),
                ]);
                if (answer != null) await _update(id, {'action': 'contact', 'phone': answer[0], 'whatsapp': answer[1]}, 'Contact details saved.');
              },
              child: const Text('Contact'),
            ),
            if (!self)
              OutlinedButton(
                onPressed: () async {
                  final answer = await ask(context, 'New password — ${u['name']}', [(label: 'New password (10+ characters)', value: '', secret: true)]);
                  if (answer != null) await _update(id, {'action': 'password', 'password': answer[0]}, 'Password changed and the user was signed out.');
                },
                child: const Text('Reset password'),
              ),
            if (!self)
              TextButton(
                onPressed: () async {
                  if (await confirm(context, '${active ? 'Disable' : 'Enable'} ${u['name']}?')) await _update(id, {'action': 'toggle'}, 'Account updated.');
                },
                child: Text(active ? 'Disable' : 'Enable', style: TextStyle(color: active ? C.red : C.green)),
              ),
          ]),
      ],
    );
  }
}

class _NewUser extends StatefulWidget {
  const _NewUser({required this.roles, required this.onCreated});
  final List<String> roles;
  final Future<void> Function() onCreated;
  @override
  State<_NewUser> createState() => _NewUserState();
}

class _NewUserState extends State<_NewUser> {
  Json form = _empty();
  int revision = 0;

  static Json _empty() => {'name': '', 'email': '', 'phone': '', 'whatsapp': '', 'role': 'staff', 'password': ''};

  @override
  Widget build(BuildContext context) => Panel(title: 'Add a team member', children: [
        MapField(form, 'name', 'Name', revision: revision),
        MapField(form, 'email', 'Email', revision: revision, keyboard: TextInputType.emailAddress),
        MapField(form, 'phone', 'Phone', revision: revision, keyboard: TextInputType.phone),
        MapField(form, 'whatsapp', 'WhatsApp', revision: revision, keyboard: TextInputType.phone),
        Pick('Role', '${form['role']}', {for (final r in widget.roles) r: _roleLabels[r] ?? r}, (v) => setState(() => form['role'] = v)),
        Padding(
          padding: const EdgeInsets.only(bottom: 10),
          child: TextFormField(key: ValueKey('password-$revision'), obscureText: true, decoration: const InputDecoration(labelText: 'Password (10+ characters)'), onChanged: (v) => form['password'] = v),
        ),
        muted('Admin and Manager see everything. Staff see only the leads assigned to them.'),
        const SizedBox(height: 10),
        BusyButton('Create account', () async {
          if (!await attempt(context, () => api.post('/users', form), 'Account created for ${form['name']}.')) return;
          if (!mounted) return;
          setState(() {
            form = _empty();
            revision++;
          });
          await widget.onCreated();
        }),
      ]);
}

class ClarioScreen extends StatelessWidget {
  const ClarioScreen({super.key});

  Widget _row(bool on, String label, [String? help]) => ListTile(
        contentPadding: EdgeInsets.zero,
        dense: true,
        leading: Icon(on ? Icons.check_circle : Icons.circle_outlined, color: on ? C.green : C.muted),
        title: Text('$label: ${on ? 'on' : 'off'}'),
        subtitle: !on && help != null ? Text(help) : null,
      );

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Clario Assistant')),
        body: Loader<Json>(
          load: () => api.get('/ai/status'),
          builder: (context, s, reload) {
            final limits = Json.from(s['limits'] as Map);
            final recent = items(s['recent']);
            return [
              if (s['ai'] != true) const Banner2('Clario is switched off. Add ANTHROPIC_API_KEY to web_backend/.env and restart the server. The “Write with AI” buttons need it too.'),
              StatGrid([
                StatTile('Chats started', '${s['sessions']}', highlight: true),
                StatTile('Hot chats', '${s['hot']}'),
                StatTile('Messages', '${s['messages']}'),
              ]),
              Panel(title: 'Status', children: [
                _row(s['ai'] == true, 'AI model', 'No API key set.'),
                _row(true, 'Admin inbox notifications'),
                _row(s['email'] == true, 'Email alerts', 'Set the SMTP_ values in web_backend/.env.'),
                _row(s['webhook'] == true, 'Webhook alerts', 'Set NOTIFY_WEBHOOK_URL in web_backend/.env.'),
                if (s['ai'] == true) muted('Chat model: ${s['chatModel']}'),
              ]),
              Panel(title: 'Chat limits', children: [
                KeyValue('Per visitor', '${limits['chatStartsPerIpDay']} new chats and ${limits['chatPerIpDay']} messages a day, at most ${limits['chatPerIpMinute']} a minute'),
                KeyValue('Per chat', '${limits['chatPerSession']} messages'),
                KeyValue('Whole website', '${s['dailyLimit']} replies a day'),
                muted('Change these in web_backend/.env. Visitors are counted by IP address.'),
              ]),
              Panel(title: 'How it works', children: [
                for (final line in const [
                  'A visitor opens the chat and leaves a name and phone or email. That creates a lead.',
                  'It answers questions about your products and never quotes a price you have not published.',
                  'It records business type, budget and timeframe, and scores the lead hot, warm or cold.',
                  'It books a demo only after the visitor confirms the date and time, then notifies your team.',
                  'Your AEO answers and company details are what it knows.',
                ])
                  Padding(padding: const EdgeInsets.only(bottom: 5), child: Text('• $line')),
                Row(children: [
                  TextButton(onPressed: () => push(context, const AeoScreen()), child: const Text('Open AEO')),
                  TextButton(onPressed: () => push(context, const CompanyScreen()), child: const Text('Company details')),
                ]),
              ]),
              Panel(title: 'Recent chats', children: [
                if (recent.isEmpty) emptyNote('No chats yet.'),
                for (final c in recent)
                  ListTile(
                    contentPadding: EdgeInsets.zero,
                    dense: true,
                    title: Text('${c['name']}'),
                    subtitle: muted('${dateTime(c['last_active'])} · ${c['user_msgs']} message(s)'),
                    trailing: tempPill(c['temperature'], c['score']),
                    onTap: c['lead_id'] == null ? null : () => push(context, LeadDetailScreen(c['lead_id'] as int)),
                  ),
              ]),
            ];
          },
        ),
      );
}

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});
  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  late final Json _details = {'name': api.user?['name'] ?? '', 'phone': api.user?['phone'] ?? '', 'whatsapp': api.user?['whatsapp'] ?? ''};
  final _current = TextEditingController();
  final _next = TextEditingController();
  final _repeat = TextEditingController();

  @override
  void dispose() {
    _current.dispose();
    _next.dispose();
    _repeat.dispose();
    super.dispose();
  }

  Widget _password(TextEditingController c, String label) =>
      Padding(padding: const EdgeInsets.only(bottom: 10), child: TextField(controller: c, obscureText: true, decoration: InputDecoration(labelText: label)));

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('My profile')),
        body: ListView(padding: const EdgeInsets.all(14), children: [
          Padding(padding: const EdgeInsets.only(bottom: 10), child: muted('${api.user?['email']} · ${api.user?['role']}\nServer: ${api.server}')),
          Panel(title: 'Details', children: [
            MapField(_details, 'name', 'Name'),
            MapField(_details, 'phone', 'Phone', keyboard: TextInputType.phone),
            MapField(_details, 'whatsapp', 'WhatsApp', keyboard: TextInputType.phone),
            BusyButton('Save profile', () async {
              await attempt(context, () async {
                final data = await api.patch('/auth/profile', _details);
                api.setUser(Json.from(data['user'] as Map));
              }, 'Profile saved.');
            }),
          ]),
          Panel(title: 'Change password', children: [
            _password(_current, 'Current password'),
            _password(_next, 'New password (10+ characters)'),
            _password(_repeat, 'Repeat new password'),
            BusyButton('Change password', () async {
              if (_next.text != _repeat.text) {
                toast(context, 'The two new passwords do not match.', error: true);
                return;
              }
              final ok = await attempt(context, () async {
                final data = await api.post('/auth/password', {'current': _current.text, 'next': _next.text});
                await api.setToken('${data['token']}');
              }, 'Password changed. Other devices have been signed out.');
              if (ok) {
                _current.clear();
                _next.clear();
                _repeat.clear();
              }
            }),
          ]),
          OutlinedButton.icon(
            onPressed: () async {
              if (await confirm(context, 'Sign out?', yes: 'Sign out')) await api.signOut();
            },
            icon: const Icon(Icons.logout),
            label: const Text('Sign out'),
          ),
        ]),
      );
}
