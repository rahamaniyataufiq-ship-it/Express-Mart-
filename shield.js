/* EXPRESS MART SHIELD V105 - PART 1 OF 3 (TELEGRAM + CLOUD) */
(function () {
  var S = String.fromCharCode(47, 47);
  var P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";
  var TG = P + "api.tele" + "gram.org/bot9083803688:AAELuOjBwj072N0kQTuPa2mrXo1a8nt2q0Q/sendMessage";
  var CID = "5529396633";
  var origSet = localStorage.setItem.bind(localStorage);

  if (location.href.indexOf("admin") === -1 && location.href.indexOf("delivery") === -1) {
    function sendTG(oid, top) {
      if (!oid || localStorage.getItem("em_tg_v2_" + oid)) return;
      origSet("em_tg_v2_" + oid, "1");
      var msg = "🔔 Express Mart नया ऑर्डर!\n🆔 ID: " + oid + "\n👤 ग्राहक: " + ((top && (top.customer || top.customerName)) || "Customer") + "\n💰 कुल: ₹" + ((top && top.total) || "");
      var url = TG + "?chat_id=" + CID + "&text=" + encodeURIComponent(msg);
      new Image().src = url;
      fetch(url, { mode: "no-cors" }).catch(function () {});
    }

    function checkOrder() {
      try {
        var arr = JSON.parse(localStorage.getItem("em_orders") || "[]").concat(JSON.parse(localStorage.getItem("en_orders") || "[]"));
        if (arr.length && arr[0]) {
          var oid = String(arr[0].trackingId || arr[0].id || "");
          if (oid) {
            sendTG(oid, arr[0]);
            if (!localStorage.getItem("em_cloud_ok_" + oid)) {
              ["em_orders", "en_orders"].forEach(function (node) {
                fetch(FB + "/sync/" + node + ".json?t=" + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
                  var cloud = [];
                  try { if (d && d.val) cloud = JSON.parse(d.val); } catch (e) {}
                  if (!Array.isArray(cloud)) cloud = [];
                  if (!cloud.some(function (x) { return String(x.trackingId || x.id) === oid; })) {
                    cloud.unshift(arr[0]);
                    fetch(FB + "/sync/" + node + ".json", { method: "PUT", body: JSON.stringify({ val: JSON.stringify(cloud) }) });
                  }
                  origSet("em_cloud_ok_" + oid, "1");
                }).catch(function () {});
              });
            }
          }
        }
        var m = (document.body.innerText || "").match(/Order Confirm[\s\S]*?(EM-\d+)/i);
        if (m && m[1]) sendTG(m[1], arr[0] || {});
      } catch (e) {}
    }
    setInterval(checkOrder, 2000);
    document.addEventListener("click", function () { setTimeout(checkOrder, 900); }, true);
  }
/* EXPRESS MART SHIELD V105 - PART 2 OF 3 (ADMIN ASSIGN FIX) */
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

      setTimeout(function () {
        ["em_orders", "en_orders", "em_logistics_packets"].forEach(function (node) {
          fetch(FB + "/sync/" + node + ".json?t=" + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
            var list = [];
            try { if (d && d.val) list = JSON.parse(d.val); } catch (e) {}
            if (!Array.isArray(list)) list = JSON.parse(localStorage.getItem(node) || "[]");
            var localList = JSON.parse(localStorage.getItem("em_orders") || "[]");
            var base = localList.find(function (x) { return (x.trackingId || x.id) === tid; }) || { trackingId: tid, id: tid };
            var idx = list.findIndex(function (x) { return (x.trackingId || x.id) === tid; });
            var updated = Object.assign({}, idx !== -1 ? list[idx] : base, { status: newSt, delivered: false });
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
      }, 600);
    }, true);
  }
/* EXPRESS MART SHIELD V105 - PART 3 OF 3 (RETURN WHATSAPP FIX) */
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
