import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import 'package:url_launcher/url_launcher.dart';

void main() {
  runApp(const ExpressPartnerApp());
}

const String dbUrl = "https://firebaseio.com";
const String adminWa = "919278189704";
const String bizUpi = "8858819704-1@okbizaxis";

String getOrderOtp(String awb) {
  int s = 0;
  for (int i = 0; i < awb.length; i++) {
    s += awb.codeUnitAt(i) * (i + 7);
  }
  return (1000 + (s % 9000)).toString();
}

class ExpressPartnerApp extends StatelessWidget {
  const ExpressPartnerApp({super.key});
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Express Partner',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(primarySwatch: Colors.indigo, useMaterial3: true),
      home: const SplashCheck(),
    );
  }
}

class SplashCheck extends StatefulWidget {
  const SplashCheck({super.key});
  @override
  State<SplashCheck> createState() => _SplashCheckState();
}

class _SplashCheckState extends State<SplashCheck> {
  @override
  void initState() {
    super.initState();
    _checkLogin();
  }

  Future<void> _checkLogin() async {
    final prefs = await SharedPreferences.getInstance();
    final phone = prefs.getString('partner_phone');
    final name = prefs.getString('partner_name');
    if (!mounted) return;
    if (phone != null && name != null) {
      Navigator.pushReplacement(context, MaterialPageRoute(builder: (_) => DashboardScreen(phone: phone, name: name)));
    } else {
      Navigator.pushReplacement(context, MaterialPageRoute(builder: (_) => const LoginScreen()));
    }
  }

  @override
  Widget build(BuildContext context) {
    return const Scaffold(body: Center(child: CircularProgressIndicator()));
  }
}

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});
  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _phoneCtrl = TextEditingController();
  final _nameCtrl = TextEditingController();
  bool _loading = false;

  Future<void> _login() async {
    final p = _phoneCtrl.text.trim();
    final n = _nameCtrl.text.trim();
    if (p.length != 10 || n.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text("10-digit Mobile aur Naam dalein!")));
      return;
    }
    setState(() => _loading = true);
    try {
      await http.put(Uri.parse("$dbUrl/partners/$p.json"), body: jsonEncode({"name": n, "phone": p}));
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('partner_phone', p);
      await prefs.setString('partner_name', n);
      if (!mounted) return;
      Navigator.pushReplacement(context, MaterialPageRoute(builder: (_) => DashboardScreen(phone: p, name: n)));
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text("Error: $e")));
      }
    }
    if (mounted) {
      setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF0F172A),
      body: Center(
        child: Card(
          margin: const EdgeInsets.all(20),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(Icons.local_shipping, size: 60, color: Color(0xFF1E3A8A)),
                const SizedBox(height: 10),
                const Text("Express Logistics Pro", style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
                const SizedBox(height: 20),
                TextField(controller: _nameCtrl, decoration: const InputDecoration(labelText: "Partner Name", border: OutlineInputBorder())),
                const SizedBox(height: 12),
                TextField(controller: _phoneCtrl, keyboardType: TextInputType.phone, maxLength: 10, decoration: const InputDecoration(labelText: "10-Digit Mobile", border: OutlineInputBorder())),
                const SizedBox(height: 16),
                SizedBox(
                  width: double.infinity,
                  height: 48,
                  child: ElevatedButton(
                    style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFF2563EB), foregroundColor: Colors.white),
                    onPressed: _loading ? null : _login,
                    child: _loading ? const CircularProgressIndicator(color: Colors.white) : const Text("Login & Start Duty", style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class DashboardScreen extends StatefulWidget {
  final String phone;
  final String name;
  const DashboardScreen({super.key, required this.phone, required this.name});
  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  List<dynamic> _orders = [];
  bool _loading = true;
  final _awbCtrl = TextEditingController();

  @override
  void initState() {
    super.initState();
    _fetchOrders();
  }

  Future<void> _fetchOrders() async {
    setState(() => _loading = true);
    try {
      final res = await http.get(Uri.parse("$dbUrl/orders.json"));
      if (res.statusCode == 200 && res.body != "null") {
        final data = jsonDecode(res.body);
        final list = data is List ? data : (data as Map).values.toList();
        if (mounted) {
          setState(() {
            _orders = list.where((o) => o != null && o['assignedTo'] == widget.phone).toList();
          });
        }
      }
    } catch (_) {}
    if (mounted) {
      setState(() => _loading = false);
    }
  }

  Future<void> _pickupOrder() async {
    final id = _awbCtrl.text.trim().toUpperCase();
    if (id.isEmpty) return;
    await http.patch(Uri.parse("$dbUrl/orders/$id.json"), body: jsonEncode({"assignedTo": widget.phone, "partnerName": widget.name, "status": "Out for Delivery"}));
    _awbCtrl.clear();
    _fetchOrders();
  }

  void _openDeliverySheet(Map<String, dynamic> order) {
    final id = order['trackingId'].toString();
    final amt = order['total'] ?? 0;
    final mode = (order['paymentMode'] ?? 'COD').toString();
    final isPrepaid = mode.toLowerCase() != 'cod';
    final otpCtrl = TextEditingController();
    final scanCtrl = TextEditingController();
    bool verifiedScan = false;
    bool showQr = false;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      builder: (ctx) {
        return StatefulBuilder(
          builder: (ctx, setModalState) {
            final upiData = Uri.encodeComponent("upi://pay?pa=$bizUpi&pn=Express%20Mart&am=$amt&cu=INR");
            final qrUrl = "https://qrserver.com";

            return Padding(
              padding: EdgeInsets.fromLTRB(16, 16, 16, MediaQuery.of(ctx).viewInsets.bottom + 20),
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text("Deliver Order #$id", style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                    const SizedBox(height: 8),
                    Text("Amount: Rs.$amt ($mode)", style: const TextStyle(fontSize: 16, color: Colors.green, fontWeight: FontWeight.bold)),
                    const SizedBox(height: 12),
                    Row(
                      children: [
                        Expanded(
                          child: TextField(
                            controller: scanCtrl,
                            decoration: const InputDecoration(labelText: "Verify AWB / Scan ID", border: OutlineInputBorder(), isDense: true),
                          ),
                        ),
                        const SizedBox(width: 8),
                        ElevatedButton(
                          onPressed: () {
                            if (scanCtrl.text.trim().toUpperCase() == id.toUpperCase()) {
                              setModalState(() => verifiedScan = true);
                            } else {
                              ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text("AWB Match nahi hua!")));
                            }
                          },
                          child: Text(verifiedScan ? "Verified" : "Verify"),
                        ),
                      ],
                    ),
                    if (!isPrepaid) ...[
                      const SizedBox(height: 10),
                      ElevatedButton.icon(
                        style: ElevatedButton.styleFrom(backgroundColor: Colors.indigo, foregroundColor: Colors.white),
                        onPressed: () => setModalState(() => showQr = !showQr),
                        icon: const Icon(Icons.qr_code),
                        label: Text(showQr ? "Hide Company UPI QR" : "Show Company UPI QR"),
                      ),
                      if (showQr) Padding(padding: const EdgeInsets.all(8.0), child: Image.network(qrUrl, height: 160)),
                    ],
                    if (isPrepaid) ...[
                      const SizedBox(height: 12),
                      TextField(
                        controller: otpCtrl,
                        keyboardType: TextInputType.number,
                        maxLength: 4,
                        decoration: const InputDecoration(labelText: "Enter Customer 4-Digit Delivery OTP", border: OutlineInputBorder()),
                      ),
                    ],
