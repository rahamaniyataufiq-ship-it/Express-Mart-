(function() {
  var P = "ht" + "tps:" + "//";
  var TOPIC_URL = P + "ntfy." + "sh/em_orders_273413";
  var FB = P + "express-mart-c14fh-default-rtdb.firebaseio." + "com";

  function sendNtfyNow(oid, name, total, addr) {
    if (!oid || localStorage.getItem("em_ntfy_sent_" + oid)) return;
    localStorage.setItem("em_ntfy_sent_" + oid, "1");
    var msg = "🔔 नया ऑर्डर (" + oid + ")\nग्राहक: " + (name || "Customer") + "\nराशि: Rs." + (total || 0) + "\nपता: " + (addr || "");
    fetch(TOPIC_URL, {
      method: "POST",
      mode: "no-cors",
      body: msg
    }).catch(function(){});
  }

  // 1. कस्टमर के फोन से ऑर्डर होते ही तुरंत भेजना
  setInterval(function() {
    try {
      var list = JSON.parse(localStorage.getItem("en_orders") || "[]");
      if (Array.isArray(list) && list.length > 0) {
        var o = list[0];
        sendNtfyNow(String(o.trackingId || o.id || ""), o.customerName || o.customer, o.total || o.amount, o.address);
      }
    } catch (e) {}
  }, 1500);

  // 2. Admin / Rider पेज खुला हो तो Firebase से भी नया ऑर्डर पकड़कर भेजना
  setInterval(function() {
    fetch(FB + "/sync/en_orders.json").then(function(r){ return r.json(); }).then(function(d){
      if (!d || !d.val) return;
      var list = JSON.parse(d.val);
      if (Array.isArray(list) && list.length > 0) {
        var o = list[0];
        var oid = String(o.trackingId || o.id || "");
        var prev = localStorage.getItem("em_fb_last_oid");
        if (!prev) { localStorage.setItem("em_fb_last_oid", oid); return; }
        if (prev !== oid) {
          localStorage.setItem("em_fb_last_oid", oid);
          sendNtfyNow(oid, o.customerName || o.customer, o.total || o.amount, o.address);
        }
      }
    }).catch(function(){});
  }, 3000);
})();
