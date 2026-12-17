(function() {
  var S = String.fromCharCode(47, 47), P = "ht" + "tps:" + S;
  var TOPIC = P + "ntfy." + "sh/em_orders_273413";
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";

  function ringNow(o) {
    if (!o) return;
    var oid = String(o.trackingId || o.id || "");
    if (!oid || localStorage.getItem("em_ring_done_" + oid)) return;
    localStorage.setItem("em_ring_done_" + oid, "1");
    var msg = "🔔 नया ऑर्डर (" + oid + ") | Rs." + (o.total || o.amount || 0) + " | " + (o.customerName || o.customer || o.name || "");
    var im = new Image();
    im.src = TOPIC + "/publish?title=" + encodeURIComponent("Express Mart New Order") + "&priority=5&tags=bell&message=" + encodeURIComponent(msg) + "&t=" + Date.now();
  }

  setInterval(function() {
    try {
      var loc = JSON.parse(localStorage.getItem("em_orders") || "[]");
      if (Array.isArray(loc) && loc.length > 0) ringNow(loc[0]);
    } catch (e) {}

    fetch(FB + "/sync/en_orders.json?t=" + Date.now()).then(function(r){ return r.json(); }).then(function(d){
      if (!d || !d.val) return;
      var arr = JSON.parse(d.val);
      if (Array.isArray(arr) && arr.length > 0) {
        var topId = String(arr[0].trackingId || arr[0].id || "");
        var seen = localStorage.getItem("em_cloud_seen_id");
        if (!seen) { localStorage.setItem("em_cloud_seen_id", topId); return; }
        if (seen !== topId) {
          localStorage.setItem("em_cloud_seen_id", topId);
          ringNow(arr[0]);
        }
      }
    }).catch(function(){});
  }, 2000);
})();
