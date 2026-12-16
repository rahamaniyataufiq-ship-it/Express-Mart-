(function() {
  var P = "ht" + "tps:" + "//";
  var NTFY = P + "ntfy." + "sh/em_orders_273413";
  function ringNtfy(oid, amt, nm) {
    if (!oid || sessionStorage.getItem("ntfy_ok_" + oid)) return;
    sessionStorage.setItem("ntfy_ok_" + oid, "1");
    var msg = "🔔 नया ऑर्डर Express Mart! ID: " + oid + " | Rs." + (amt || 0) + " | " + (nm || "Customer");
    try { if (navigator.sendBeacon) navigator.sendBeacon(NTFY, msg); } catch (e) {}
    try { fetch(NTFY, { method: "POST", mode: "no-cors", keepalive: true, body: msg }); } catch (e) {}
  }
  var startTs = Date.now() - 10000;
  setInterval(function() {
    try {
      var list = JSON.parse(localStorage.getItem("em_orders") || "[]");
      var o = Array.isArray(list) ? list[0] : null;
      if (o && Number(o.time || 0) > startTs) ringNtfy(String(o.trackingId || o.id || ""), o.total, o.name);
    } catch (e) {}
  }, 1000);
})();
