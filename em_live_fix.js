(function() {
  var S = String.fromCharCode(47, 47), P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fh-default-rtdb.firebaseio." + "com";
  var NTFY = P + "ntfy." + "sh/em_orders_273413";

  // 1. सफ़ेद स्क्रीन और बार-बार OTP को जड़ से खत्म करना
  function forceAdminState() {
    var lk = document.getElementById("adminLock");
    var bd = document.getElementById("adminBody");
    if (!lk && !bd) return;
    if (localStorage.getItem("em_owner_unlocked") === "1") {
      if (lk) lk.style.setProperty("display", "none", "important");
      if (bd) bd.style.setProperty("display", "block", "important");
    } else {
      if (lk) lk.style.setProperty("display", "block", "important");
      if (bd) bd.style.setProperty("display", "none", "important");
    }
  }
  forceAdminState();
  setInterval(forceAdminState, 250);

  document.addEventListener("click", function(e) {
    var btn = e.target && e.target.closest ? e.target.closest("button") : null;
    if (!btn) return;
    if (btn.id === "lockBtn") {
      localStorage.removeItem("em_owner_unlocked");
      forceAdminState();
      return;
    }
    if ((btn.innerText || "").indexOf("Master Panel") !== -1) {
      var pass = (document.getElementById("admPass") && document.getElementById("admPass").value || "").trim();
      var otpIn = (document.getElementById("admOtpIn") && document.getElementById("admOtpIn").value || "").trim();
      var otpShow = (document.getElementById("admOtpShow") && document.getElementById("admOtpShow").innerText || "").trim();
      if (pass === "273413" && otpIn && otpIn === otpShow) {
        localStorage.setItem("em_owner_unlocked", "1");
        forceAdminState();
        if (typeof window.loadAdminOrders === "function") window.loadAdminOrders();
      }
    }
  }, true);

  // 2. नया ऑर्डर होते ही 100% डायरेक्ट ntfy अलार्म भेजना
  function fireDirectNtfy(o) {
    if (!o) return;
    var oid = String(o.trackingId || o.id || "");
    if (!oid || localStorage.getItem("em_sent_ntfy_" + oid)) return;
    localStorage.setItem("em_sent_ntfy_" + oid, "1");
    var msg = "🔔 नया ऑर्डर (" + oid + ")\nग्राहक: " + (o.customerName || o.customer || "") + "\nराशि: Rs." + (o.total || o.amount || 0) + "\nपता: " + (o.address || "");
    fetch(NTFY, { method: "POST", mode: "no-cors", body: msg }).catch(function(){});
    var im = new Image();
    im.src = NTFY + "/publish?message=" + encodeURIComponent(msg) + "&t=" + Date.now();
  }

  // कस्टमर के ऑर्डर बटन दबाते ही तुरंत फायर करना
  if (typeof window.confirmSmartOrder === "function") {
    var origConf = window.confirmSmartOrder;
    window.confirmSmartOrder = async function() {
      await origConf.apply(this, arguments);
      try {
        var arr = JSON.parse(localStorage.getItem("en_orders") || "[]");
        if (arr[0]) fireDirectNtfy(arr[0]);
      } catch(e){}
    };
  }

  // 3. Firebase से लाइव ऑर्डर लाकर Admin में दिखाना और घंटी बजाना
  setInterval(function() {
    fetch(FB + "/sync/en_orders.json?t=" + Date.now())
      .then(function(r) { return r.json(); })
      .then(function(d) {
        if (!d || !d.val) return;
        var list = JSON.parse(d.val);
        if (!Array.isArray(list)) return;
        if (list.length > 0) {
          var topId = String(list[0].trackingId || list[0].id || "");
          var prevId = localStorage.getItem("em_top_oid_track");
          if (!prevId) localStorage.setItem("em_top_oid_track", topId);
          else if (prevId !== topId) {
            localStorage.setItem("em_top_oid_track", topId);
            fireDirectNtfy(list[0]);
            if (typeof window.playAdminBell === "function") window.playAdminBell();
          }
        }
        if (localStorage.getItem("em_orders") !== d.val || localStorage.getItem("en_orders") !== d.val) {
          localStorage.setItem("en_orders", d.val);
          localStorage.setItem("em_orders", d.val);
          if (typeof window.loadAdminOrders === "function") window.loadAdminOrders();
        }
      }).catch(function(){});
  }, 2500);
})();
