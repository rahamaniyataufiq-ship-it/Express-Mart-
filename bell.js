(function() {
  var P = "ht" + "tps:" + "//";
  var NTFY_TOPIC = P + "ntfy." + "sh/em_orders_273413";

  // ग्राहक के ऑर्डर सेव करते ही बिना रुके (keepalive) सीधे ntfy सर्वर पर अलर्ट भेजना
  var origSetItem = localStorage.setItem.bind(localStorage);
  localStorage.setItem = function(key, val) {
    origSetItem(key, val);
    if (key === "em_orders") {
      try {
        var list = JSON.parse(val || "[]");
        var latest = Array.isArray(list) ? list[0] : null;
        var oid = latest ? String(latest.trackingId || latest.id || "") : "";
        if (oid && !localStorage.getItem("em_ntfy_pushed_" + oid)) {
          origSetItem("em_ntfy_pushed_" + oid, "1");
          var msg = "🔔 नया ऑर्डर Express Mart!\nOrder ID: " + oid + "\nCustomer: " + (latest.name || "Customer") + "\nAmount: Rs." + (latest.total || 0) + "\nAddress: " + (latest.address || "");
          fetch(NTFY_TOPIC, {
            method: "POST",
            keepalive: true,
            body: msg
          }).catch(function() {});
        }
      } catch (e) {}
    }
  };
})();
