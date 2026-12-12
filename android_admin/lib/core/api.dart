/// Talks to web_backend (the same API the web admin uses) and keeps the signed-in session.
library;

import 'dart:async';
import 'dart:io';
import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:http/http.dart' as http;

/// The production API. For testing, build with `--dart-define=API_URL=http://10.0.2.2:4100` (the emulator's
/// address for this computer), or change it on the sign-in screen.
const defaultServer = String.fromEnvironment('API_URL', defaultValue: 'https://adminapi.cloudnetsoftwares.com');

typedef Json = Map<String, dynamic>;

class ApiError implements Exception {
  ApiError(this.status, this.message, [this.body = const {}]);
  final int status;
  final String message;
  final Json body;
  @override
  String toString() => message;
}

/// Plain http is only accepted for addresses on the local network, so passwords never cross the internet unencrypted.
/// Returns the cleaned address, or throws with a message for the user.
String checkServerAddress(String input) {
  var text = input.trim().replaceAll(RegExp(r'/+$'), '');
  if (text.endsWith('/api')) text = text.substring(0, text.length - 4);
  if (!text.contains('://')) text = 'https://$text';
  final uri = Uri.tryParse(text);
  if (uri == null || uri.host.isEmpty || !['http', 'https'].contains(uri.scheme)) {
    throw ApiError(0, 'Enter an address such as https://api.example.com');
  }
  final local = RegExp(r'^(localhost|127\.\d+\.\d+\.\d+|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$');
  if (uri.scheme == 'http' && !local.hasMatch(uri.host)) {
    throw ApiError(0, 'Use https:// for a server on the internet.');
  }
  return text;
}

class Session extends ChangeNotifier {
  Session._();
  static final Session i = Session._();

  static const _tokenKey = 'cn-admin-token';
  static const _serverKey = 'cn-admin-server';
  final _store = const FlutterSecureStorage();

  String server = defaultServer;
  String? _token;
  Json? user;
  bool ready = false;

  /// Unread notifications, shown on the bell.
  final unread = ValueNotifier<int>(0);

  bool get isAdmin => user?['role'] == 'admin';
  bool get isManager => isAdmin || user?['role'] == 'manager';

  Future<void> restore() async {
    try {
      server = await _store.read(key: _serverKey) ?? defaultServer;
      _token = await _store.read(key: _tokenKey);
      if (_token != null) user = Json.from((await get('/auth/me'))['user'] as Map);
    } catch (_) {
      // Server unreachable or session expired: the sign-in screen is shown.
    }
    ready = true;
    notifyListeners();
  }

  Future<void> setServer(String address) async {
    server = checkServerAddress(address);
    await _store.write(key: _serverKey, value: server);
    notifyListeners();
  }

  /// Signs in but does not switch screens yet, so the sign-in screen can play its success animation.
  Future<Json> authenticate(String email, String password, bool remember) =>
      post('/auth/login', {'email': email.trim(), 'password': password, 'remember': remember});

  Future<void> start(Json login) async {
    await setToken(login['token'] as String);
    user = Json.from(login['user'] as Map);
    notifyListeners();
  }

  Future<void> setToken(String token) async {
    _token = token;
    await _store.write(key: _tokenKey, value: token);
  }

  void setUser(Json value) {
    user = value;
    notifyListeners();
  }

  Future<void> signOut() async {
    _token = null;
    user = null;
    unread.value = 0;
    notifyListeners();
    await _store.delete(key: _tokenKey);
  }

  Future<Json> get(String path, [Map<String, String?>? query]) => _send('GET', path, query: query);
  Future<Json> post(String path, [Object? body]) => _send('POST', path, body: body ?? const <String, dynamic>{});
  Future<Json> put(String path, Object body) => _send('PUT', path, body: body);
  Future<Json> patch(String path, Object body) => _send('PATCH', path, body: body);
  Future<Json> delete(String path) => _send('DELETE', path);

  Future<Json> _send(String method, String path, {Map<String, String?>? query, Object? body}) async {
    final params = <String, String>{
      for (final e in (query ?? const <String, String?>{}).entries)
        if (e.value != null && e.value!.isNotEmpty) e.key: e.value!,
    };
    final uri = Uri.parse('$server/api$path').replace(queryParameters: params.isEmpty ? null : params);
    final request = http.Request(method, uri)..headers['accept'] = 'application/json';
    if (_token != null) request.headers['authorization'] = 'Bearer $_token';
    if (body != null) {
      request.headers['content-type'] = 'application/json';
      request.body = jsonEncode(body);
    }
    final client = http.Client();
    try {
      // The AI writers can take a while, so writes get longer than reads.
      final limit = Duration(seconds: method == 'POST' ? 120 : 30);
      final response = await http.Response.fromStream(await client.send(request).timeout(limit)).timeout(limit);
      Json data;
      try {
        data = Json.from(jsonDecode(utf8.decode(response.bodyBytes)) as Map);
      } catch (_) {
        data = {};
      }
      if (response.statusCode >= 400) {
        if (response.statusCode == 401 && _token != null && path != '/auth/login') await signOut();
        throw ApiError(response.statusCode, '${data['error'] ?? 'Something went wrong (${response.statusCode}).'}', data);
      }
      return data;
    } on TimeoutException {
      throw ApiError(0, 'The server did not answer in time.');
    } on ApiError {
      rethrow;
    } on HandshakeException catch (e) {
      throw ApiError(0, 'Secure connection failed (certificate not trusted by this phone). Check the phone date and time, or update Android. ${e.message}');
    } on SocketException catch (e) {
      throw ApiError(0, 'No connection to the server (${e.message}). Check your internet connection.');
    } catch (e) {
      throw ApiError(0, 'Cannot reach the server (${e.runtimeType}). Check your internet connection and try again.');
    } finally {
      client.close();
    }
  }
}

final api = Session.i;

/// A list of objects from a response field.
List<Json> items(dynamic value) => [for (final x in (value as List? ?? const [])) Json.from(x as Map)];
