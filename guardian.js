/* EXPRESS MART - SAFE GUARDIAN FILE */
(function () {
  var S = String.fromCharCode(47, 47);
  var P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";
  var NTFY = P + "ntfy." + "sh/em_orders_273413";
  var href = location.href.toLowerCase();

  // 1. Admin & Delivery me hang aur auto-status change rokna
  if (href.indexOf("admin") !== -1 || href.indexOf("delivery") !== -1) {
    var rawInt = window.setInterval;
    window.setInterval = function (fn, ms) {
      if (ms && ms <= 3500) return 0;
      return rawInt(fn, ms);
    };
  }

  // 2. Customer App se Ntfy ghanti aur seedha cloud sync
  if (href.indexOf("admin") === -1 && href.indexOf("delivery") === -1) {
    document.addEventListener("click", function (e) {
      var b = e.target && (e.target.closest ? e.target.closest("button") : e.target);
      var txt = ((b && b.innerText) || "").toLowerCase();
      if (txt.indexOf("confirm order") !== -1 || txt.indexOf("place order") !== -1 || txt.indexOf("submit return") !== -1) {
        setTimeout(function () {
          ["em_orders", "en_orders", "em_return_requests"].forEach(function (node) {
            try {
              var arr = JSON.parse(localStorage.getItem(node) || "[]");
              if (!Array.isArray(arr) || !arr[0]) return;
              var top = arr[0];
              var oid = String(top.trackingId || top.orderId || top.id || "");
              if (!oid || localStorage.getItem("em_g_ok_" + node + "_" + oid)) return;
              localStorage.setItem("em_g_ok_" + node + "_" + oid, "1");
              var msg = (node === "em_return_requests" ? "Return: " : "New Order: ") + oid + " | Rs." + (top.total || "");
              fetch(NTFY, { method: "POST", body: msg }).catch(function () {});
              fetch(FB + "/guardian/" + node + "/" + oid + ".json", { method: "PUT", keepalive: true, body: JSON.stringify(top) });
            } catch (er) {}
          });
        }, 600);
      }
    }, true);
  }

  // 3. Admin & Delivery me naye order/return safely lana
  if (href.indexOf("admin") !== -1 || href.indexOf("delivery") !== -1) {
    setInterval(function () {
      ["em_orders", "em_return_requests"].forEach(function (node) {
        fetch(FB + "/guardian/" + node + ".json?t=" + Date.now()).then(function (r) { return r.json(); }).then(function (obj) {
          if (!obj || typeof obj !== "object") return;
          var cur = JSON.parse(localStorage.getItem(node) || "[]");
          if (!Array.isArray(cur)) cur = [];
          var added = false;
          Object.keys(obj).forEach(function (k) {
            if (obj[k] && !cur.some(function (x) { return String(x.trackingId || x.orderId || x.id) === k; })) {
              cur.unshift(obj[k]);
              added = true;
            }
          });
          if (added) {
            var s = JSON.stringify(cur);
            localStorage.setItem(node, s);
            localStorage.setItem("en_orders", s);
          }
        }).catch(function () {});
      });
    }, 5000);
  }
})();
