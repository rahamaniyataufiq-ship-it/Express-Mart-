import 'dart:convert';
import 'dart:math';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

void main() => runApp(const ExpressCustomerApp());

const String dbUrl = "https://firebaseio.com";

String getOrderOtp(String awb) {
  int s = 0;
  for (int i = 0; i < awb.length; i++) {
    s += awb.codeUnitAt(i) * (i + 7);
  }
  return (1000 + (s % 9000)).toString();
}

class ExpressCustomerApp extends StatelessWidget {
  const ExpressCustomerApp({super.key});
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Express Mart',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        primaryColor: const Color(0xFF2874F0),
        colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF2874F0)),
        useMaterial3: true,
      ),
      home: const MainHomeScreen(),
    );
  }
}

class MainHomeScreen extends StatefulWidget {
  const MainHomeScreen({super.key});
  @override
  State<MainHomeScreen> createState() => _MainHomeScreenState();
}

class _MainHomeScreenState extends State<MainHomeScreen> {
  int _tab = 0;
  List<dynamic> _products = [];
  Map<String, dynamic> _stockStatus = {};
  List<dynamic> _myOrders = [];
  final List<Map<String, dynamic>> _cart = [];
  bool _loading = true;
  String _search = "";
  String _savedPhone = "";

  @override
  void initState() {
    super.initState();
    _initLoad();
  }

  Future<void> _initLoad() async {
    final prefs = await SharedPreferences.getInstance();
    _savedPhone = prefs.getString('cust_phone') ?? "";
    await _loadAllData();
  }

  Future<void> _loadAllData() async {
    setState(() => _loading = true);
    try {
      final res = await http.get(Uri.parse("$dbUrl/products.json"));
      if (res.statusCode == 200 && res.body != "null") {
        final data = jsonDecode(res.body);
        final list = data is List ? data : (data as Map).values.toList();
        _products = list.where((e) => e != null).toList();
      }
      final sRes = await http.get(Uri.parse("$dbUrl/stock_status.json"));
      if (sRes.statusCode == 200 && sRes.body != "null") {
        _stockStatus = Map<String, dynamic>.from(jsonDecode(sRes.body));
      }
      if (_savedPhone.isNotEmpty) {
        final oRes = await http.get(Uri.parse("$dbUrl/orders.json"));
        if (oRes.statusCode == 200 && oRes.body != "null") {
          final oData = jsonDecode(oRes.body);
          final oList = oData is List ? oData : (oData as Map).values.toList();
          _myOrders = oList.where((o) => o != null && (o['customerName'] ?? '').toString().contains(_savedPhone)).toList().reversed.toList();
        }
      }
    } catch (_) {}

    if (_products.isEmpty) {
      _products = [
        {"name": "Fortune Sunlite Oil 1L", "price": 135, "mrp": 165, "img": "https://flaticon.com"},
        {"name": "Aashirvaad Shudh Atta 5kg", "price": 230, "mrp": 270, "img": "https://flaticon.com"},
        {"name": "India Gate Basmati Rice 1kg", "price": 110, "mrp": 140, "img": "https://flaticon.com"},
        {"name": "Cotton Formal Shirt", "price": 499, "mrp": 999, "img": "https://flaticon.com"},
      ];
    }
    setState(() => _loading = false);
  }

  bool _isProductOutOfStock(String name) {
    final safeKey = name.replaceAll(RegExp(r'[^a-zA-Z0-9]'), '_');
    return _stockStatus[safeKey] == false;
  }

  void _addToCart(Map<String, dynamic> item) {
    setState(() => _cart.add(item));
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(
      content: Text("${item['name']} Cart me add ho gaya!"),
      duration: const Duration(seconds: 1),
      backgroundColor: Colors.green,
    ));
  }

  Future<void> _placeOrder(String name, String phone, String address, String payMode) async {
    if (_cart.isEmpty) return;
    num total = 0;
    for (var i in _cart) {
      total += num.tryParse(i['price'].toString()) ?? 0;
    }
    final awb = "EM-${100000 + Random().nextInt(899999)}";
    final orderData = {
      "trackingId": awb,
      "customerName": "$name ($phone)",
      "address": address,
      "total": total,
      "paymentMode": payMode,
      "status": "Confirmed",
      "items": _cart.map((e) => e['name']).join(", "),
    };
    await http.put(Uri.parse("$dbUrl/orders/$awb.json"), body: jsonEncode(orderData));
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('cust_phone', phone);
    _savedPhone = phone;

    setState(() {
      _cart.clear();
      _tab = 2;
    });
    await _loadAllData();
    if (!mounted) return;
    showDialog(
      context: context,
      builder: (_) => AlertDialog(
        title: const Text("🎉 Order Confirmed!"),
        content: Text("Order ID: #$awb\nTotal: Rs.$total ($payMode)\nAap 'My Orders' me live status dekh sakte hain!"),
        actions: [TextButton(onPressed: () => Navigator.pop(context), child: const Text("OK"))],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final filtered = _products.where((p) => (p['name'] ?? '').toString().toLowerCase().contains(_search.toLowerCase())).toList();

    return Scaffold(
      backgroundColor: const Color(0xFFF1F3F6),
      appBar: AppBar(
        backgroundColor: const Color(0xFF2874F0),
        foregroundColor: Colors.white,
        title: const Text("Express Mart", style: TextStyle(fontWeight: FontWeight.bold, fontStyle: FontStyle.italic)),
        actions: [IconButton(icon: const Icon(Icons.refresh), onPressed: _loadAllData)],
        bottom: _tab == 0
            ? PreferredSize(
                preferredSize: const Size.fromHeight(54),
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(12, 0, 12, 10),
                  child: TextField(
                    onChanged: (v) => setState(() => _search = v),
                    decoration: InputDecoration(
                      hintText: "Search Products, Grocery & Fashion...",
                      prefixIcon: const Icon(Icons.search),
                      filled: true,
                      fillColor: Colors.white,
                      contentPadding: EdgeInsets.zero,
                      border: OutlineInputBorder(borderRadius: BorderRadius.circular(8), borderSide: BorderSide.none),
                    ),
                  ),
                ),
              )
            : null,
      ),
      body: _tab == 0 ? _buildShop(filtered) : (_tab == 1 ? _buildCart() : _buildOrders()),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tab,
        onDestinationSelected: (i) {
          setState(() => _tab = i);
          if (i == 2) _loadAllData();
        },
        destinations: [
          const NavigationDestination(icon: Icon(Icons.storefront_outlined), selectedIcon: Icon(Icons.storefront), label: "Shop"),
          NavigationDestination(
            icon: Badge(label: Text("${_cart.length}"), child: const Icon(Icons.shopping_cart_outlined)),
            label: "Cart",
          ),
          const NavigationDestination(icon: Icon(Icons.local_shipping_outlined), selectedIcon: Icon(Icons.local_shipping), label: "My Orders"),
        ],
      ),
    );
  }

  Widget _buildShop(List<dynamic> items) {
    if (_loading) return const Center(child: CircularProgressIndicator());
    return ListView(
      padding: const EdgeInsets.all(10),
      children: [
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            gradient: const LinearGradient(colors: [Color(0xFF0F172A), Color(0xFF2874F0)]),
            borderRadius: BorderRadius.circular(12),
          ),
          child: const Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text("⚡ EXPRESS FAST DELIVERY", style: TextStyle(color: Colors.amber, fontWeight: FontWeight.bold)),
              SizedBox(height: 4),
              Text("Ghar Baithe Mangaye Sab Kuch!", style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold)),
              Text("Cash on Delivery & Online UPI Available", style: TextStyle(color: Colors.white70, fontSize: 12)),
            ],
          ),
        ),
        const SizedBox(height: 12),
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(crossAxisCount: 2, childAspectRatio: 0.70, crossAxisSpacing: 8, mainAxisSpacing: 8),
          itemCount: items.length,
          itemBuilder: (_, i) {
            final p = Map<String, dynamic>.from(items[i]);
            final pName = (p['name'] ?? 'Product').toString();
            final isOut = _isProductOutOfStock(pName);

            return Card(
              color: Colors.white,
              elevation: 1,
              child: Stack(
                children: [
                  Opacity(
                    opacity: isOut ? 0.55 : 1.0,
                    child: Padding(
                      padding: const EdgeInsets.all(8),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Expanded(child: Center(child: Image.network(p['img'] ?? "", errorBuilder: (_, __, ___) => const Icon(Icons.shopping_bag, size: 50, color: Colors.blue)))),
                          Text(pName, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
                          const SizedBox(height: 4),
                          Row(children: [
                            Text("₹${p['price']}", style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16, color: Colors.green)),
                            const SizedBox(width: 6),
