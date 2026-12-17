(function() {
  var P = "ht" + "tps:" + "//";
  var TOPIC_URL = P + "ntfy." + "sh/em_orders_273413";

  function ringNtfy(oid, amt, nm, addr) {
    if (!oid || localStorage.getItem("ntfy_bell_" + oid)) return;
    localStorage.setItem("ntfy_bell_" + oid, "1");
    var msg = "🔔 New Order Express Mart (" + oid + ") | Rs." + (amt || 0) + " | " + (nm || "Customer") + " | " + (addr || "");
    try {
      var xhr = new XMLHttpRequest();
      xhr.open("POST", TOPIC_URL, true);
      xhr.send(msg);
    } catch (e) {}
    try {
      var img = new Image();
      img.src = TOPIC_URL + "/publish?message=" + encodeURIComponent(msg) + "&t=" + Date.now();
    } catch (e) {}
  }

  var boot = Date.now() - 20000;
  setInterval(function() {
    try {
      var list = JSON.parse(localStorage.getItem("em_orders") || "[]");
      var o = Array.isArray(list) ? list[0] : null;
      if (o && Number(o.time || 0) > boot) {
        ringNtfy(String(o.trackingId || o.id || ""), o.total, o.name, o.address);
      }
    } catch (e) {}
  }, 1500);
})();
