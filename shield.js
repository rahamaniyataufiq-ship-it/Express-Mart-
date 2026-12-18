/* EXPRESS MART UNBREAKABLE SHIELD - PART 1 OF 4 */
(function () {
  var S = String.fromCharCode(47, 47);
  var P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";
  var NTFY = P + "ntfy." + "sh/em_orders_273413";
  var RANK = { "Pending": 1, "Confirmed": 1, "Packed": 2, "Assigned": 3, "Out for Delivery": 4, "Delivered": 5, "Return Requested": 6, "Return Approved & Assigned": 7, "Return Picked": 8 };

  var origSet = localStorage.setItem.bind(localStorage);
  localStorage.setItem = function (k, v) {
    if (k === "em_orders" || k === "en_orders" || k === "em_logistics_packets") {
      try {
        var list = JSON.parse(v);
        var locks = JSON.parse(localStorage.getItem("em_status_locks") || "{}");
        if (Array.isArray(list)) {
          list.forEach(function (o) {
            var id = String((o && (o.trackingId || o.id)) || "");
            if (!id) return;
            var cur = o.status || "Packed";
            var saved = locks[id];
            if (saved && (RANK[saved] || 0) > (RANK[cur] || 0)) o.status = saved;
            else if ((RANK[cur] || 0) > (RANK[saved] || 0)) locks[id] = cur;
          });
          origSet("em_status_locks", JSON.stringify(locks));
          v = JSON.stringify(list);
        }
      } catch (e) {}
    }
    origSet(k, v);
  };
/* EXPRESS MART UNBREAKABLE SHIELD - PART 2 OF 4 (NTFY BELL) */
  if (location.href.indexOf("admin") === -1 && location.href.indexOf("delivery") === -1) {
    setInterval(function () {
      try {
        var arr = JSON.parse(localStorage.getItem("em_orders") || "[]").concat(JSON.parse(localStorage.getItem("en_orders") || "[]"));
        if (arr.length && arr[0]) {
          var oid = String(arr[0].trackingId || arr[0].id || "");
          if (oid && !localStorage.getItem("em_shield_bell_" + oid)) {
            origSet("em_shield_bell_" + oid, "1");
            var msg = "New Order (" + oid + ") | Rs." + (arr[0].total || "0");
            fetch(NTFY, { method: "POST", headers: { "Title": "Express Mart Order", "Priority": "5", "Tags": "bell" }, body: msg }).catch(function () {});
            new Image().src = NTFY + "/publish?message=" + encodeURIComponent(msg) + "&title=Express+Mart+Order&priority=5&tags=bell&t=" + Date.now();
          }
        }
      } catch (e) {}
    }, 2500);
  }
/* EXPRESS MART UNBREAKABLE SHIELD - PART 3 OF 4 (ADMIN SYNC & LOCK) */
  if (location.href.indexOf("admin") !== -1) {
    document.addEventListener("click", function (e) {
      var b = e.target && (e.target.closest ? e.target.closest("button") : e.target);
      if (!b) return;
      var txt = b.innerText || "";
      if (txt.indexOf("Assign") === -1 && txt.indexOf("Dispatch") === -1) return;
      var card = b.closest(".card, div");
      var m = ((card && card.innerText) || "").match(/EM-\d+/);
      if (!m) return;
      var tid = m[0];
      var newSt = txt.indexOf("Dispatch") !== -1 ? "Out for Delivery" : "Assigned";
      var locks = JSON.parse(localStorage.getItem("em_status_locks") || "{}");
      locks[tid] = newSt;
      origSet("em_status_locks", JSON.stringify(locks));

      setTimeout(function () {
        var em = JSON.parse(localStorage.getItem("em_orders") || "[]");
        var en = JSON.parse(localStorage.getItem("en_orders") || "[]");
        var target = em.find(function (x) { return (x.trackingId || x.id) === tid; }) || en.find(function (x) { return (x.trackingId || x.id) === tid; });
        if (!target) return;
        target.status = newSt;
        ["em_orders", "en_orders", "em_logistics_packets"].forEach(function (node) {
          var list = JSON.parse(localStorage.getItem(node) || "[]");
          var idx = list.findIndex(function (x) { return (x.trackingId || x.id) === tid; });
          if (idx !== -1) list[idx] = Object.assign({}, list[idx], target);
          else list.unshift(target);
          var s = JSON.stringify(list);
          origSet(node, s);
          fetch(FB + "/sync/" + node + ".json", { method: "PUT", body: JSON.stringify({ val: s }) });
        });
      }, 600);
    }, true);
  }
/* EXPRESS MART UNBREAKABLE SHIELD - PART 4 OF 4 (RETURN WHATSAPP FIX) */
  if (location.href.indexOf("delivery") !== -1) {
    document.addEventListener("click", function (e) {
      var b = e.target && (e.target.closest ? e.target.closest("button") : e.target);
      if (!b) return;
      var txt = (b.innerText || "").trim();
      var card = b.closest(".card, div");
      var cardTxt = (card && card.innerText) || "";
      var isReturnCard = cardTxt.indexOf("RETURN PICKUP") !== -1 || cardTxt.indexOf("Return Picked") !== -1 || txt.indexOf("Return Pickup") !== -1;
      if (!isReturnCard || (txt.indexOf("WhatsApp") === -1 && txt !== "WA")) return;

      e.preventDefault();
      e.stopImmediatePropagation();
      var tid = (cardTxt.match(/EM-\d+/) || [""])[0];
      var all = JSON.parse(localStorage.getItem("em_orders") || "[]").concat(JSON.parse(localStorage.getItem("en_orders") || "[]"), JSON.parse(localStorage.getItem("em_logistics_packets") || "[]"));
      var o = all.find(function (x) { return (x.trackingId || x.id) === tid; }) || {};
      var ph = String(o.phone || "").replace(/\D/g, "").slice(-10);
      var cname = o.customer || o.name || "ग्राहक";
      var addr = o.address || "Kauriram, Gorakhpur (273413)";
      var rName = o.agentName || o.riderName || (document.body.innerText.match(/EMP\s*•\s*([^\n]+)/) || ["", "Express Mart Rider"])[1].trim();

      var msg = "नमस्ते! *Express Mart* में आपका स्वागत है। 🙏\n\n👤 *ग्राहक का नाम:* " + cname + "\n🆔 *रिटर्न ID:* " + tid + "\n📍 *पता:* " + addr + "\n\n🛵 *डिलीवरी पार्टनर:* " + rName + "\n📦 आपका *Return Pickup* लेने हमारे राइडर जल्द ही आपके पते पर पहुँच रहे हैं। कृपया पैकेट तैयार रखें।";
      if (ph.length === 10) window.open(P + "wa." + "me/91" + ph + "?text=" + encodeURIComponent(msg), "_blank");
    }, true);
  }
})();
