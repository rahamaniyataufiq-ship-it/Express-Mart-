/* EXPRESS MART FINAL SHIELD (TELEGRAM + SYNC + LOCK) - PART 1 OF 2 */
(function () {
  var S = String.fromCharCode(47, 47);
  var P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";
  var TG = P + "api.tele" + "gram.org/bot9083803688:AAELuOjBwj072N0kQTuPa2mrXo1a8nt2q0Q/sendMessage";
  var CID = "5529396633";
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

  if (location.href.indexOf("admin") === -1 && location.href.indexOf("delivery") === -1) {
    function syncAndNotify() {
      try {
        var arr = JSON.parse(localStorage.getItem("em_orders") || "[]").concat(JSON.parse(localStorage.getItem("en_orders") || "[]"));
        if (!arr.length) return;
        var top = arr[0];
        var oid = String((top && (top.trackingId || top.id)) || "");
        if (!oid) return;

        if (!localStorage.getItem("em_tg_sent_" + oid)) {
          origSet("em_tg_sent_" + oid, "1");
          var msg = "🔔 Express Mart नया ऑर्डर!\n🆔 ID: " + oid + "\n👤 ग्राहक: " + (top.customer || top.customerName || "Customer") + "\n📞 फोन: " + (top.phone || "") + "\n💰 कुल: ₹" + (top.total || "0") + "\n📍 पता: " + (top.address || "Kauriram 273413");
          fetch(TG + "?chat_id=" + CID + "&text=" + encodeURIComponent(msg)).catch(function () {});
        }

        if (!localStorage.getItem("em_cloud_ok_" + oid)) {
          ["em_orders", "en_orders"].forEach(function (node) {
            fetch(FB + "/sync/" + node + ".json?t=" + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
              var cloud = [];
              try { if (d && d.val) cloud = JSON.parse(d.val); } catch (e) {}
              if (!Array.isArray(cloud)) cloud = [];
              if (!cloud.some(function (x) { return String(x.trackingId || x.id) === oid; })) {
                cloud.unshift(top);
                fetch(FB + "/sync/" + node + ".json", { method: "PUT", body: JSON.stringify({ val: JSON.stringify(cloud) }) });
              }
              origSet("em_cloud_ok_" + oid, "1");
            }).catch(function () {});
          });
        }
      } catch (e) {}
    }
    setInterval(syncAndNotify, 2000);
    document.addEventListener("click", function () { setTimeout(syncAndNotify, 900); }, true);
  }
/* EXPRESS MART FINAL SHIELD - PART 2 OF 3 (ADMIN SYNC & LOCK) */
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
      var sel = card && card.querySelector("select");
      var rName = (sel && sel.options[sel.selectedIndex] && sel.options[sel.selectedIndex].text) || "";

      var locks = JSON.parse(localStorage.getItem("em_status_locks") || "{}");
      locks[tid] = newSt;
      origSet("em_status_locks", JSON.stringify(locks));

      setTimeout(function () {
        ["em_orders", "en_orders", "em_logistics_packets"].forEach(function (node) {
          fetch(FB + "/sync/" + node + ".json?t=" + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
            var list = [];
            try { if (d && d.val) list = JSON.parse(d.val); } catch (e) {}
            if (!Array.isArray(list)) list = JSON.parse(localStorage.getItem(node) || "[]");
            var localList = JSON.parse(localStorage.getItem("em_orders") || "[]");
            var base = localList.find(function (x) { return (x.trackingId || x.id) === tid; }) || { trackingId: tid, id: tid };
            var idx = list.findIndex(function (x) { return (x.trackingId || x.id) === tid; });
            var updated = Object.assign({}, idx !== -1 ? list[idx] : base, { status: newSt });
            if (rName && rName.indexOf("--") === -1) {
              updated.agentName = rName;
              updated.riderName = rName;
              updated.deliveryBoy = rName;
            }
            if (idx !== -1) list[idx] = updated;
            else list.unshift(updated);
            var s = JSON.stringify(list);
            origSet(node, s);
            fetch(FB + "/sync/" + node + ".json", { method: "PUT", body: JSON.stringify({ val: s }) });
          }).catch(function () {});
        });
      }, 500);
    }, true);
  }
/* EXPRESS MART FINAL SHIELD - PART 3 OF 3 (RETURN WHATSAPP FIX) */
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
  // 4. PAKKA TELEGRAM BELL (NO-CORS + IMAGE PING)
  if (location.href.indexOf("admin") === -1 && location.href.indexOf("delivery") === -1) {
    setInterval(function () {
      var m = (document.body.innerText || "").match(/Order Confirmed![\s\S]*?(EM-\d+)/);
      if (m && m[1] && !localStorage.getItem("em_tg_img_" + m[1])) {
        origSet("em_tg_img_" + m[1], "1");
        var txt = "🔔 Express Mart नया ऑर्डर! ID: " + m[1];
        var u = TG + "?chat_id=" + CID + "&text=" + encodeURIComponent(txt);
        new Image().src = u;
        fetch(u, { mode: "no-cors" }).catch(function () {});
      }
    }, 1500);
  }

  // 5. FULL DELETE ALL (RETURN + LOGISTICS SAHIT)
  if (location.href.indexOf("admin") !== -1) {
    document.addEventListener("click", function (e) {
      var b = e.target && (e.target.closest ? e.target.closest("button") : e.target);
      if (!b || (b.innerText || "").indexOf("Delete All") === -1) return;
      setTimeout(function () {
        ["em_orders", "en_orders", "em_return_requests", "em_logistics_packets"].forEach(function (n) {
          origSet(n, "[]");
          fetch(FB + "/sync/" + n + ".json", { method: "PUT", body: JSON.stringify({ val: "[]" }) });
        });
      }, 800);
    }, true);
  }
