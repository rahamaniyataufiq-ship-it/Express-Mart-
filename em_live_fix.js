(function() {
  var S = String.fromCharCode(47, 47), P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fh-default-rtdb.firebaseio." + "com";
  var NTFY = P + "ntfy." + "sh/em_orders_273413";

  // 1. नया ऑर्डर आते ही तुरंत ntfy पर अलार्म भेजना
  function triggerNtfyAlert(o) {
    if (!o) return;
    var oid = String(o.trackingId || o.id || "");
    if (!oid || localStorage.getItem("em_ntfy_ok_" + oid)) return;
    localStorage.setItem("em_ntfy_ok_" + oid, "1");
    var msg = "🔔 नया ऑर्डर (" + oid + ")\nग्राहक: " + (o.customerName || o.customer || "") + "\nराशि: Rs." + (o.total || o.amount || 0) + "\nपता: " + (o.address || "");
    fetch(NTFY, { method: "POST", mode: "no-cors", body: msg }).catch(function(){});
  }

  // 2. कस्टमर के ऑर्डर बटन दबाते ही तुरंत भेजना
  if (typeof window.confirmSmartOrder === "function") {
    var origConfirm = window.confirmSmartOrder;
    window.confirmSmartOrder = async function() {
      await origConfirm.apply(this, arguments);
      try {
        var loc = JSON.parse(localStorage.getItem("en_orders") || "[]");
        if (Array.isArray(loc) && loc.length > 0) triggerNtfyAlert(loc[0]);
      } catch (e) {}
    };
  }

  // 3. हर 2.5 सेकंड में Firebase से नए ऑर्डर लाना और Admin लिस्ट व घंटी चलाना
  setInterval(function() {
    fetch(FB + "/sync/en_orders.json?t=" + Date.now())
      .then(function(r) { return r.json(); })
      .then(function(d) {
        if (!d || !d.val) return;
        var list = JSON.parse(d.val);
        if (!Array.isArray(list) || list.length === 0) return;

        var topId = String(list[0].trackingId || list[0].id || "");
        var lastId = localStorage.getItem("em_last_live_oid");
        if (!lastId) {
          localStorage.setItem("em_last_live_oid", topId);
        } else if (lastId !== topId) {
          localStorage.setItem("em_last_live_oid", topId);
          triggerNtfyAlert(list[0]);
          if (typeof window.playAdminBell === "function") window.playAdminBell();
        }

        if (localStorage.getItem("en_orders") !== d.val) {
          localStorage.setItem("en_orders", d.val);
          if (typeof window.loadAdminOrders === "function") window.loadAdminOrders();
        }
      }).catch(function(){});
  }, 2500);
})();
