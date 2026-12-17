(function() {
  var P = "ht" + "tps:" + "//";
  var NTFY_ROOT = P + "ntfy." + "sh";
  var TOPIC = "em_orders_273413";

  function ringNtfy(oid, amt, nm, addr) {
    if (!oid || localStorage.getItem("ntfy_done_" + oid)) return;
    localStorage.setItem("ntfy_done_" + oid, "1");
    var payload = JSON.stringify({
      topic: TOPIC,
      title: "New Order Express Mart (" + oid + ")",
      message: "Customer: " + (nm || "Customer") + " | Amount: Rs." + (amt || 0) + " | " + (addr || ""),
      priority: 5,
      tags: ["bell", "shopping_cart"]
    });
    fetch(NTFY_ROOT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: payload
    }).catch(function() {});
  }

  var boot = Date.now() - 15000;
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
