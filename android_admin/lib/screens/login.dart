/// Animated sign-in: a living data network behind an orbiting logo, with the form rising into place.
library;

import 'dart:async';
import 'dart:math' as math;
import 'dart:ui' show ImageFilter;

import 'package:flutter/material.dart';

import '../core/api.dart';
import '../core/theme.dart';
import '../widgets/common.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});
  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> with TickerProviderStateMixin {
  late final _flow = AnimationController(vsync: this, duration: const Duration(seconds: 24));
  late final _intro = AnimationController(vsync: this, duration: const Duration(milliseconds: 1800));
  late final _shine = AnimationController(vsync: this, duration: const Duration(milliseconds: 2600));
  late final _shake = AnimationController(vsync: this, duration: const Duration(milliseconds: 450));
  final _email = TextEditingController();
  final _password = TextEditingController();
  Timer? _words;
  int _word = 0;
  bool _remember = true, _busy = false, _done = false, _show = false, _still = false;
  String? _error;

  static const _taglines = ['Every lead in one place', 'Never miss a follow-up', 'See who visits your website', 'Be found by Google and AI', 'Clario works while you sleep'];

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    // Phones set to "remove animations" get a still picture.
    _still = MediaQuery.disableAnimationsOf(context);
    _words?.cancel();
    if (_still) {
      _flow.value = .2;
      _intro.value = 1;
      _shine.stop();
    } else {
      if (!_flow.isAnimating) _flow.repeat();
      if (!_shine.isAnimating) _shine.repeat();
      if (_intro.value == 0) _intro.forward();
      _words = Timer.periodic(const Duration(milliseconds: 2600), (_) => setState(() => _word = (_word + 1) % _taglines.length));
    }
  }

  @override
  void dispose() {
    _words?.cancel();
    for (final c in [_flow, _intro, _shine, _shake]) {
      c.dispose();
    }
    _email.dispose();
    _password.dispose();
    super.dispose();
  }

  Future<void> _signIn() async {
    if (_busy) return;
    FocusScope.of(context).unfocus();
    if (_email.text.trim().isEmpty || _password.text.isEmpty) {
      setState(() => _error = 'Enter your email and password.');
      _shake.forward(from: 0);
      return;
    }
    setState(() { _busy = true; _error = null; });
    try {
      final login = await api.authenticate(_email.text, _password.text, _remember);
      if (!mounted) return;
      setState(() => _done = true);
      await Future<void>.delayed(const Duration(milliseconds: 750));
      await api.start(login);
    } catch (e) {
      if (!mounted) return;
      setState(() { _error = '$e'; _busy = false; });
      _shake.forward(from: 0);
    }
  }

  Future<void> _changeServer() async {
    final answer = await ask(context, 'Server address', [(label: 'Address of web_backend', value: api.server, secret: false)]);
    if (answer == null || !mounted) return;
    await attempt(context, () => api.setServer(answer.first), 'Server saved.');
    if (mounted) setState(() {});
  }

  /// Fades and slides a child in during part of the intro.
  Widget _rise(double from, double to, Widget child) {
    final a = CurvedAnimation(parent: _intro, curve: Interval(from, to, curve: Curves.easeOutCubic));
    return AnimatedBuilder(
      animation: a,
      child: child,
      builder: (_, w) => Opacity(opacity: a.value, child: Transform.translate(offset: Offset(0, 36 * (1 - a.value)), child: w)),
    );
  }

  @override
  Widget build(BuildContext context) {
    final typing = MediaQuery.viewInsetsOf(context).bottom > 0;
    return Scaffold(
      backgroundColor: C.black,
      body: Stack(fit: StackFit.expand, children: [
        RepaintBoundary(child: AnimatedBuilder(animation: _flow, builder: (_, _) => CustomPaint(painter: _NetworkPainter(_flow.value)))),
        SafeArea(
          child: Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.fromLTRB(22, 12, 22, 18),
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 420),
                child: Column(children: [
                  AnimatedSize(
                    duration: const Duration(milliseconds: 250),
                    curve: Curves.easeOut,
                    child: typing ? const SizedBox(width: double.infinity) : _orbit(),
                  ),
                  _rise(.15, .6, Image.asset('assets/logo-white.png', height: 54)),
                  const SizedBox(height: 10),
                  _rise(.25, .7, _tagline()),
                  const SizedBox(height: 22),
                  _rise(.4, 1, AnimatedBuilder(
                    animation: _shake,
                    builder: (_, w) => Transform.translate(offset: Offset(math.sin(_shake.value * math.pi * 6) * 12 * (1 - _shake.value), 0), child: w),
                    child: _card(),
                  )),
                  const SizedBox(height: 10),
                  _rise(.6, 1, TextButton.icon(
                    onPressed: _busy ? null : _changeServer,
                    icon: const Icon(Icons.dns_outlined, size: 15, color: Colors.white54),
                    label: Text(api.server, style: const TextStyle(color: Colors.white54, fontSize: 12)),
                  )),
                ]),
              ),
            ),
          ),
        ),
      ]),
    );
  }

  /// A glowing core with two rings and the admin's features circling it.
  Widget _orbit() {
    const icons = [Icons.people_alt_outlined, Icons.event_available_outlined, Icons.visibility_outlined, Icons.search, Icons.auto_awesome];
    final pop = CurvedAnimation(parent: _intro, curve: const Interval(0, .65, curve: Curves.elasticOut));
    return SizedBox(
      height: 190,
      child: ScaleTransition(
        scale: pop,
        child: AnimatedBuilder(
          animation: _flow,
          builder: (_, _) {
            final spin = _flow.value * 2 * math.pi * 2;
            final pulse = .5 + .5 * math.sin(_flow.value * 2 * math.pi * 10);
            return Stack(alignment: Alignment.center, children: [
              CustomPaint(size: const Size(190, 190), painter: _RingPainter(_flow.value)),
              Container(
                width: 70 + pulse * 5,
                height: 70 + pulse * 5,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  gradient: const RadialGradient(colors: [Color(0xFFFFB066), C.orange, C.orangeDark]),
                  boxShadow: [BoxShadow(color: C.orange.withValues(alpha: .45 + .25 * pulse), blurRadius: 30 + 18 * pulse, spreadRadius: 2)],
                ),
                child: const Icon(Icons.cloud_done_outlined, color: Colors.white, size: 34),
              ),
              for (var i = 0; i < icons.length; i++)
                Transform.translate(
                  offset: Offset(math.cos(spin + i * 2 * math.pi / icons.length) * 80, math.sin(spin + i * 2 * math.pi / icons.length) * 80),
                  child: Container(
                    width: 34,
                    height: 34,
                    decoration: BoxDecoration(color: const Color(0xFF1B1B1B), shape: BoxShape.circle, border: Border.all(color: C.orange.withValues(alpha: .7))),
                    child: Icon(icons[i], size: 17, color: Colors.white),
                  ),
                ),
            ]);
          },
        ),
      ),
    );
  }

  Widget _tagline() => SizedBox(
        height: 22,
        child: AnimatedSwitcher(
          duration: const Duration(milliseconds: 450),
          transitionBuilder: (child, a) => FadeTransition(
            opacity: a,
            child: SlideTransition(position: Tween(begin: const Offset(0, .8), end: Offset.zero).animate(a), child: child),
          ),
          child: Text(_taglines[_word], key: ValueKey(_word), style: const TextStyle(color: Color(0xFFFFB066), fontSize: 14.5, fontWeight: FontWeight.w600, letterSpacing: .3)),
        ),
      );

  InputDecoration _decoration(String label, IconData icon, [Widget? suffix]) {
    OutlineInputBorder border(Color c, [double w = 1]) => OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide(color: c, width: w));
    return InputDecoration(
      labelText: label,
      labelStyle: const TextStyle(color: Colors.white60),
      floatingLabelStyle: const TextStyle(color: C.orange),
      prefixIcon: Icon(icon, size: 20, color: C.orange),
      suffixIcon: suffix,
      fillColor: Colors.white.withValues(alpha: .06),
      enabledBorder: border(Colors.white24),
      focusedBorder: border(C.orange, 1.8),
    );
  }

  Widget _card() => ClipRRect(
        borderRadius: BorderRadius.circular(22),
        child: BackdropFilter(
          filter: ImageFilter.blur(sigmaX: 12, sigmaY: 12),
          child: Container(
            padding: const EdgeInsets.fromLTRB(20, 20, 20, 20),
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(22),
              color: Colors.white.withValues(alpha: .06),
              border: Border.all(color: Colors.white.withValues(alpha: .14)),
            ),
            child: AutofillGroup(
              child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                const Text('Staff sign in', textAlign: TextAlign.center, style: TextStyle(color: Colors.white, fontSize: 21, fontWeight: FontWeight.w800)),
                const SizedBox(height: 16),
                AnimatedSize(
                  duration: const Duration(milliseconds: 200),
                  child: _error == null
                      ? const SizedBox(width: double.infinity)
                      : Container(
                          margin: const EdgeInsets.only(bottom: 12),
                          padding: const EdgeInsets.all(10),
                          decoration: BoxDecoration(color: C.red.withValues(alpha: .22), borderRadius: BorderRadius.circular(10)),
                          child: Text(_error!, style: const TextStyle(color: Color(0xFFFFB4AB), fontSize: 13)),
                        ),
                ),
                TextField(
                  controller: _email,
                  style: const TextStyle(color: Colors.white),
                  keyboardType: TextInputType.emailAddress,
                  textInputAction: TextInputAction.next,
                  autofillHints: const [AutofillHints.username],
                  decoration: _decoration('Email', Icons.mail_outline),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: _password,
                  style: const TextStyle(color: Colors.white),
                  obscureText: !_show,
                  autofillHints: const [AutofillHints.password],
                  onSubmitted: (_) => _signIn(),
                  decoration: _decoration(
                    'Password',
                    Icons.lock_outline,
                    IconButton(
                      tooltip: _show ? 'Hide password' : 'Show password',
                      icon: Icon(_show ? Icons.visibility_off : Icons.visibility, size: 20, color: Colors.white60),
                      onPressed: () => setState(() => _show = !_show),
                    ),
                  ),
                ),
                InkWell(
                  onTap: () => setState(() => _remember = !_remember),
                  child: Row(children: [
                    Checkbox(value: _remember, onChanged: (v) => setState(() => _remember = v ?? false), side: const BorderSide(color: Colors.white54, width: 1.5)),
                    const Expanded(child: Text('Keep me signed in for 30 days', style: TextStyle(color: Colors.white70, fontSize: 13))),
                  ]),
                ),
                const SizedBox(height: 6),
                Center(child: _button()),
              ]),
            ),
          ),
        ),
      );

  /// Full-width button with a moving shine; shrinks to a spinner, then a green tick.
  Widget _button() => LayoutBuilder(builder: (_, box) {
        final compact = _busy;
        return AnimatedBuilder(
          animation: _shine,
          builder: (_, _) => AnimatedContainer(
            duration: const Duration(milliseconds: 320),
            curve: Curves.easeInOutCubic,
            width: compact ? 52 : box.maxWidth,
            height: 52,
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(compact ? 26 : 12),
              gradient: LinearGradient(
                begin: Alignment(-1 + _shine.value * 4, 0),
                end: Alignment(1 + _shine.value * 4, 0),
                tileMode: TileMode.mirror,
                colors: _done ? const [C.green, Color(0xFF35B36B), C.green] : const [C.orangeDark, C.orange, Color(0xFFFF9A4D)],
              ),
              boxShadow: [BoxShadow(color: (_done ? C.green : C.orange).withValues(alpha: .4), blurRadius: 20, offset: const Offset(0, 6))],
            ),
            child: Material(
              color: Colors.transparent,
              child: InkWell(
                borderRadius: BorderRadius.circular(compact ? 26 : 12),
                onTap: _busy ? null : _signIn,
                child: Center(
                  child: AnimatedSwitcher(
                    duration: const Duration(milliseconds: 300),
                    transitionBuilder: (child, a) => ScaleTransition(scale: a, child: child),
                    child: _done
                        ? const Icon(Icons.check_rounded, key: ValueKey('done'), color: Colors.white, size: 30)
                        : _busy
                            ? const SizedBox(key: ValueKey('busy'), width: 22, height: 22, child: CircularProgressIndicator(strokeWidth: 2.5, color: Colors.white))
                            : const Text('SIGN IN', key: ValueKey('idle'), maxLines: 1, softWrap: false, style: TextStyle(color: Colors.white, fontWeight: FontWeight.w800, letterSpacing: 2.5)),
                  ),
                ),
              ),
            ),
          ),
        );
      });
}

/// Drifting colour clouds, connected moving points and pulses of "data" running along the connections.
class _NetworkPainter extends CustomPainter {
  _NetworkPainter(this.t);
  final double t;

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width, h = size.height;
    final turn = t * 2 * math.pi;
    canvas.drawRect(Offset.zero & size, Paint()..color = C.black);

    void cloud(double x, double y, double radius, Color color) {
      final centre = Offset(x, y);
      canvas.drawCircle(centre, radius, Paint()..shader = RadialGradient(colors: [color, color.withValues(alpha: 0)]).createShader(Rect.fromCircle(center: centre, radius: radius)));
    }

    cloud(w * (.2 + .15 * math.sin(turn)), h * (.18 + .08 * math.cos(turn * 2)), w * .85, C.orange.withValues(alpha: .30));
    cloud(w * (.9 + .1 * math.cos(turn * 2)), h * (.72 + .1 * math.sin(turn)), w * .9, const Color(0xFF7A2E00).withValues(alpha: .55));
    cloud(w * (.1 + .1 * math.cos(turn * 3)), h * (.95 + .04 * math.sin(turn * 2)), w * .6, const Color(0xFF123F6B).withValues(alpha: .35));

    // Every point loops a whole number of times per cycle, so the animation repeats without a jump.
    final random = math.Random(11);
    final points = <Offset>[];
    for (var i = 0; i < 42; i++) {
      final x = random.nextDouble() * w, y = random.nextDouble() * h;
      final speed = 1 + random.nextInt(3), phase = random.nextDouble() * 2 * math.pi, reach = 14 + random.nextDouble() * 30;
      points.add(Offset(x + math.cos(turn * speed + phase) * reach, y + math.sin(turn * speed + phase * 1.7) * reach));
    }

    final reach = w * .3;
    var link = 0;
    for (var i = 0; i < points.length; i++) {
      for (var j = i + 1; j < points.length; j++) {
        final distance = (points[i] - points[j]).distance;
        if (distance > reach) continue;
        final strength = 1 - distance / reach;
        canvas.drawLine(points[i], points[j], Paint()..color = C.orange.withValues(alpha: .22 * strength)..strokeWidth = 1);
        if (link++ % 6 == 0) {
          final along = (t * 14 + link * .137) % 1.0;
          final at = Offset.lerp(points[i], points[j], along)!;
          final alpha = math.sin(along * math.pi) * strength;
          canvas.drawCircle(at, 5, Paint()..color = C.orange.withValues(alpha: .25 * alpha));
          canvas.drawCircle(at, 1.8, Paint()..color = const Color(0xFFFFD0A8).withValues(alpha: alpha));
        }
      }
    }
    for (var i = 0; i < points.length; i++) {
      final twinkle = .5 + .5 * math.sin(turn * 8 + i);
      canvas.drawCircle(points[i], 1.4 + (i % 3) * .6, Paint()..color = Colors.white.withValues(alpha: .18 + .35 * twinkle));
    }
  }

  @override
  bool shouldRepaint(_NetworkPainter old) => old.t != t;
}

/// Two orbit rings with bright arcs turning in opposite directions, plus ripples from the centre.
class _RingPainter extends CustomPainter {
  _RingPainter(this.t);
  final double t;

  @override
  void paint(Canvas canvas, Size size) {
    final centre = size.center(Offset.zero);
    final line = Paint()..style = PaintingStyle.stroke..strokeWidth = 1..color = Colors.white.withValues(alpha: .12);
    canvas.drawCircle(centre, 80, line);
    canvas.drawCircle(centre, 56, line);
    void arc(double radius, double start, double sweep) {
      final rect = Rect.fromCircle(center: centre, radius: radius);
      canvas.drawArc(rect, start, sweep, false, Paint()..style = PaintingStyle.stroke..strokeWidth = 2.4..strokeCap = StrokeCap.round..color = C.orange);
    }

    final turn = t * 2 * math.pi;
    arc(80, turn * 4, 1.1);
    arc(80, turn * 4 + math.pi, .5);
    arc(56, -turn * 6, 1.6);
    for (var i = 0; i < 3; i++) {
      final grow = (t * 9 + i / 3) % 1.0;
      canvas.drawCircle(centre, 38 + grow * 52, Paint()..style = PaintingStyle.stroke..strokeWidth = 1.5..color = C.orange.withValues(alpha: .35 * (1 - grow)));
    }
  }

  @override
  bool shouldRepaint(_RingPainter old) => old.t != t;
}
