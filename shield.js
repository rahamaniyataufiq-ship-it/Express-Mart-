/* EXPRESS MART FINAL FIX - PART 1 OF 2 (CLOUD SYNC + FULL DELETE ALL) */
(function () {
  var S = String.fromCharCode(47, 47);
  var P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";
  var origSet = localStorage.setItem.bind(localStorage);

  // 1. CUSTOMER APP: Naya Order seedhe Cloud par bhejna
  if (location.href.indexOf("admin") === -1 && location.href.indexOf("delivery") === -1) {
    function pushOrder() {
      try {
        var arr = JSON.parse(localStorage.getItem("em_orders") || "[]").concat(JSON.parse(localStorage.getItem("en_orders") || "[]"));
        if (!arr.length || !arr[0]) return;
        var top = arr[0], oid = String(top.trackingId || top.id || "");
        if (!oid || localStorage.getItem("em_pushed_" + oid)) return;
        ["em_orders", "en_orders"].forEach(function (n) {
          fetch(FB + "/sync/" + n + ".json?t=" + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
            var c = [];
            try { if (d && d.val) c = JSON.parse(d.val); } catch (e) {}
            if (!Array.isArray(c)) c = [];
            if (!c.some(function (x) { return String(x.trackingId || x.id) === oid; })) {
              c.unshift(top);
              fetch(FB + "/sync/" + n + ".json", { method: "PUT", body: JSON.stringify({ val: JSON.stringify(c) }) });
            }
            origSet("em_pushed_" + oid, "1");
          }).catch(function () {});
        });
      } catch (e) {}
    }
    setInterval(pushOrder, 2500);
    document.addEventListener("click", function () { setTimeout(pushOrder, 900); }, true);
  }

  // 2. ADMIN PANEL: 100% PAKKA DELETE ALL
  if (location.href.indexOf("admin") !== -1) {
    localStorage.removeItem("em_status_locks");
    document.addEventListener("click", function (e) {
      var b = e.target && (e.target.closest ? e.target.closest("button") : e.target);
      if (!b || (b.innerText || "").toLowerCase().indexOf("delete all") === -1) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!confirm("पक्का? सभी ऑर्डर्स और रिटर्न हमेशा के लिए मिटा दें?")) return;
      b.innerText = "⏳ मिटा रहा है...";
      ["em_orders", "en_orders", "em_return_requests", "em_logistics_packets"].forEach(function (k) { origSet(k, "[]"); });
      Promise.all([
        fetch(FB + "/sync/em_orders.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
        fetch(FB + "/sync/en_orders.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
        fetch(FB + "/sync/em_return_requests.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
        fetch(FB + "/sync/em_logistics_packets.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
        fetch(FB + "/orders.json", { method: "DELETE" })
      ]).then(function () {
        alert("✅ सब कुछ पूरी तरह साफ़ हो गया!");
        location.reload();
      });
    }, true);
  }
/* EXPRESS MART FINAL FIX - PART 2 OF 2 (PAKKA ASSIGN + RETURN WHATSAPP) */
  // 3. ADMIN PANEL: Assign karne par kabhi Delivered nahi hoga
  if (location.href.indexOf("admin") !== -1) {
    document.addEventListener("click", function (e) {
      var b = e.target && (e.target.closest ? e.target.closest("button") : e.target);
      if (!b) return;
      var txt = (b.innerText || "").trim();
      if (txt.indexOf("Assign") === -1 || txt.indexOf("Approve") !== -1) return;
      var card = b.closest(".card, div");
      var card = b.closest(".card") || (b.parentElement && b.parentElement.parentElement) || b.parentElement;
      if (!m) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      var tid = m[0];
      var sel = card && card.querySelector("select");
      var rName = (sel && sel.options[sel.selectedIndex] && sel.options[sel.selectedIndex].text) || "Rider";
      if (rName.indexOf("--") !== -1) return alert("पहले डिलीवरी बॉय चुनें!");
      var boys = JSON.parse(localStorage.getItem("em_delivery_boys") || "[]");
      var boy = boys.find(function (x) { return x && x.name === rName; }) || {};
      var rPhone = boy.phone || "";
      b.innerText = "⏳ Assign हो रहा है...";

      var tasks = ["em_orders", "en_orders", "em_logistics_packets"].map(function (node) {
        return fetch(FB + "/sync/" + node + ".json?t=" + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
          var list = [];
          try { if (d && d.val) list = JSON.parse(d.val); } catch (er) {}
          if (!Array.isArray(list)) list = JSON.parse(localStorage.getItem(node) || "[]");
          var base = JSON.parse(localStorage.getItem("em_orders") || "[]").find(function (x) { return (x.trackingId || x.id) === tid; }) || { trackingId: tid, id: tid };
          var idx = list.findIndex(function (x) { return (x.trackingId || x.id) === tid; });
          var up = Object.assign({}, idx !== -1 ? list[idx] : base, { status: "Assigned", delivered: false, completed: false, agentName: rName, riderName: rName, deliveryBoy: rName, agentPhone: rPhone, riderPhone: rPhone, deliveryPhone: rPhone });
          if (idx !== -1) list[idx] = up;
          else list.unshift(up);
          var s = JSON.stringify(list);
          origSet(node, s);
          return fetch(FB + "/sync/" + node + ".json", { method: "PUT", body: JSON.stringify({ val: s }) });
        }).catch(function () {});
      });

      Promise.all(tasks).then(function () {
        alert("✅ ऑर्डर " + tid + " सीधे " + rName + " को Assign हो गया!");
        location.reload();
      });
    }, true);
  }

  // 4. DELIVERY APP: Return Pickup par sahi Return WhatsApp message
  if (location.href.indexOf("delivery") !== -1) {
    document.addEventListener("click", function (e) {
      var b = e.target && (e.target.closest ? e.target.closest("button") : e.target);
      if (!b) return;
      var txt = (b.innerText || "").trim();
      var card = b.closest(".card, div");
      var cardTxt = (card && card.innerText) || "";
      var isRet = cardTxt.indexOf("RETURN PICKUP") !== -1 || cardTxt.indexOf("Return Picked") !== -1 || txt.indexOf("Return Pickup") !== -1;
      if (!isRet || (txt.indexOf("WhatsApp") === -1 && txt !== "WA")) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      var tid = (cardTxt.match(/EM-\d+/) || [""])[0];
      var all = JSON.parse(localStorage.getItem("em_orders") || "[]").concat(JSON.parse(localStorage.getItem("en_orders") || "[]"), JSON.parse(localStorage.getItem("em_logistics_packets") || "[]"));
      var o = all.find(function (x) { return (x.trackingId || x.id) === tid; }) || {};
      var ph = String(o.phone || "").replace(/\D/g, "").slice(-10);
      var cname = o.customer || o.name || "ग्राहक";
      var addr = o.address || "Kauriram, Gorakhpur (273413)";
      var rName = o.agentName || o.riderName || "Express Mart Rider";
      var msg = "नमस्ते! *Express Mart* में आपका स्वागत है। 🙏\n\n👤 *ग्राहक का नाम:* " + cname + "\n🆔 *रिटर्न ID:* " + tid + "\n📍 *पता:* " + addr + "\n\n🛵 *डिलीवरी पार्टनर:* " + rName + "\n📦 आपका *Return Pickup* लेने हमारे राइडर जल्द ही पहुँच रहे हैं। कृपया पैकेट तैयार रखें।";
      if (ph.length === 10) window.open(P + "wa." + "me/91" + ph + "?text=" + encodeURIComponent(msg), "_blank");
    }, true);
  }
})();
