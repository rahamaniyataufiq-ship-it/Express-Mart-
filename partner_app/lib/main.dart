import 'package:flutter/material.dart';
import 'package:webview_flutter/webview_flutter.dart';

void main() => runApp(const MaterialApp(debugShowCheckedModeBanner: false, home: PartnerWeb()));

class PartnerWeb extends StatefulWidget {
  const PartnerWeb({super.key});
  @override
  State<PartnerWeb> createState() => _PartnerWebState();
}

class _PartnerWebState extends State<PartnerWeb> {
  late final WebViewController ctrl;
  @override
  void initState() {
    super.initState();
    ctrl = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..loadRequest(Uri.parse('https://github.io'));
  }
  @override
  Widget build(BuildContext context) => Scaffold(body: SafeArea(child: WebViewWidget(controller: ctrl)));
}
