import 'package:flutter/material.dart';
import 'package:webview_flutter/webview_flutter.dart';

void main() => runApp(const MaterialApp(debugShowCheckedModeBanner: false, home: CustomerWeb()));

class CustomerWeb extends StatefulWidget {
  const CustomerWeb({super.key});
  @override
  State<CustomerWeb> createState() => _CustomerWebState();
}

class _CustomerWebState extends State<CustomerWeb> {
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
