(function() {
  var P = "ht" + "tps:" + "//";
  var NTFY = P + "ntfy." + "sh/em_orders_273413";
  var origSet = localStorage.setItem.bind(localStorage);
  localStorage.setItem = function(key, val) {
    origSet(key, val);
    if (key === "em_orders") {
      try {
        var o = JSON.parse(val || "[]")[0];
        var id = o ? String(o.trackingId || o.id || "") : "";
        if (id && !localStorage.getItem("em_ntfy_ok_" + id)) {
          origSet("em_ntfy_ok_" + id, "1");
          var txt = "New Order Express Mart (" + id + ") | Rs." + (o.total || 0) + " | " + (o.name || "Customer");
          fetch(NTFY, { method: "POST", mode: "no-cors", keepalive: true, body: txt }).catch(function(){});
          var img = new Image();
          img.src = NTFY + "/publish?message=" + encodeURIComponent(txt) + "&t=" + Date.now();
        }
      } catch (e) {}
    }
  };
})();
