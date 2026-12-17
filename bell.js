(function() {
  var P = "ht" + "tps:" + "//";
  var TOPIC_URL = P + "ntfy." + "sh/em_orders_273413";

  setInterval(function() {
    try {
      var list = JSON.parse(localStorage.getItem("en_orders") || "[]");
      if (!Array.isArray(list) || !list.length) return;
      var oid = String(list[0].trackingId || list[0].id || "");
      if (!oid) return;

      var lastSeen = localStorage.getItem("em_ntfy_last_id");
      if (!lastSeen) {
        localStorage.setItem("em_ntfy_last_id", oid);
        return;
      }
      if (lastSeen !== oid) {
        localStorage.setItem("em_ntfy_last_id", oid);
        var msg = "🔔 New Order Express Mart (" + oid + ") | Rs." + (list[0].total || 0);
        var xhr = new XMLHttpRequest();
        xhr.open("POST", TOPIC_URL, true);
        xhr.send(msg);
        var img = new Image();
        img.src = TOPIC_URL + "/publish?message=" + encodeURIComponent(msg) + "&t=" + Date.now();
      }
    } catch (e) {}
  }, 1500);
})();
