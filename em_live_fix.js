(function() {
  var S = String.fromCharCode(47, 47), P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fh-default-rtdb.firebaseio." + "com";
  var NTFY = P + "ntfy." + "sh/em_orders_273413";

  // 1. Admin लॉगिन को पक्का रखना (सफ़ेद स्क्रीन और बार-बार OTP से बचाव)
  function keepAdminOpen() {
    if (Date.now() < Number(localStorage.getItem("em_adm_keep_until") || 0)) {
      var lk = document.getElementById("adminLock");
      var bd = document.getElementById("adminBody");
      if (lk && lk.style.display !== "none") lk.style.display = "none";
      if (bd && bd.style.display !== "block") bd.style.display = "block";
    }
  }
  keepAdminOpen();
  setInterval(keepAdminOpen, 500);

  document.addEventListener("click", function(e) {
    var btn = e.target && e.target.closest ? e.target.closest("button") : null;
    if (!btn) return;
    if (btn.id === "lockBtn") {
      localStorage.removeItem("em_adm_keep_until");
      return;
    }
    if ((btn.innerText || "").indexOf("Master Panel") !== -1) {
      var pass = (document.getElementById("admPass") && document.getElementById("admPass").value || "").trim();
      var otpIn = (document.getElementById("admOtpIn") && document.getElementById("admOtpIn").value || "").trim();
      var otpShow = (document.getElementById("admOtpShow") && document.getElementById("admOtpShow").innerText || "").trim();
      if (pass === "273413" && otpIn && otpIn === otpShow) {
        localStorage.setItem("em_adm_keep_until", String(Date.now() + 86400000));
        keepAdminOpen();
      }
    }
  }, true);

  // 2. नया ऑर्डर आते ही ntfy घंटी बजाना
  function triggerNtfyAlert(o) {
    if (!o) return;
    var oid = String(o.trackingId || o.id || "");
    if (!oid || localStorage.getItem("em_ntfy_ok_" + oid)) return;
    localStorage.setItem("em_ntfy_ok_" + oid, "1");
    var msg = "🔔 नया ऑर्डर (" + oid + ")\nग्राहक: " + (o.customerName || o.customer || "") + "\nराशि: Rs." + (o.total || o.amount || 0) + "\nपता: " + (o.address || "");
    fetch(NTFY, { method: "POST", mode: "no-cors", body: msg }).catch(function(){});
  }

  // 3. Firebase से ऑर्डर लाकर en_orders और em_orders दोनों को एक साथ सिंक करना
  setInterval(function() {
    fetch(FB + "/sync/en_orders.json?t=" + Date.now())
      .then(function(r) { return r.json(); })
      .then(function(d) {
        if (!d || !d.val) return;
        var list = JSON.parse(d.val);
        if (!Array.isArray(list)) return;

        if (list.length > 0) {
          var topId = String(list[0].trackingId || list[0].id || "");
          var lastId = localStorage.getItem("em_last_live_oid");
          if (!lastId) {
            localStorage.setItem("em_last_live_oid", topId);
          } else if (lastId !== topId) {
            localStorage.setItem("em_last_live_oid", topId);
            triggerNtfyAlert(list[0]);
            if (typeof window.playAdminBell === "function") window.playAdminBell();
          }
        }

        if (localStorage.getItem("em_orders") !== d.val || localStorage.getItem("en_orders") !== d.val) {
          localStorage.setItem("en_orders", d.val);
          localStorage.setItem("em_orders", d.val);
          if (typeof window.loadAdminOrders === "function") window.loadAdminOrders();
        }
      }).catch(function(){});
  }, 3000);
})();
