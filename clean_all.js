/* EXPRESS MART - ONE CLEAN FILE (clean_all.js) */
(function () {
  var S = String.fromCharCode(47, 47);
  var FB = "ht" + "tps:" + S + "express-mart-c14fb-default-rtdb.firebaseio." + "com";
  var href = location.href.toLowerCase();

  // 1. Live Check Badge (taaki aapko pakka dikhe ki file chal rahi hai)
  if (document.body) {
    var tag = document.createElement("div");
    tag.innerText = "✅ Clean System Active";
    tag.style.cssText = "position:fixed;bottom:10px;right:10px;background:#2e7d32;color:#fff;padding:6px 12px;border-radius:6px;font-size:12px;font-weight:bold;z-index:999999;";
    document.body.appendChild(tag);
    setTimeout(function () { tag.remove(); }, 4000);
  }

  function findCard(el) {
    var cur = el;
    for (var i = 0; i < 6 && cur; i++) {
      if ((cur.innerText || "").match(/EM-\d+/)) return cur;
      cur = cur.parentElement;
    }
    return null;
  }

  // 2. ADMIN PANEL: Pakka Delete All + Pakka Assign (No Delivered)
  if (href.indexOf("admin") !== -1) {
    localStorage.removeItem("em_status_locks");
    document.addEventListener("click", function (e) {
      var b = e.target && (e.target.closest ? e.target.closest("button") : e.target);
      if (!b) return;
      var txt = (b.innerText || "").toLowerCase();

      if (txt.indexOf("delete all") !== -1) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (!confirm("पक्का? सभी ऑर्डर्स और रिटर्न हमेशा के लिए मिटा दें?")) return;
        b.innerText = "⏳ मिटा रहा है...";
        ["em_orders", "en_orders", "em_return_requests", "em_logistics_packets"].forEach(function (k) { localStorage.setItem(k, "[]"); });
        Promise.all([
          fetch(FB + "/sync/em_orders.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
          fetch(FB + "/sync/en_orders.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
          fetch(FB + "/sync/em_return_requests.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
          fetch(FB + "/sync/em_logistics_packets.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
          fetch(FB + "/orders.json", { method: "DELETE" })
        ]).then(function () { alert("✅ सब कुछ साफ़ हो गया!"); location.reload(); });
        return;
      }

      if (txt.indexOf("assign") !== -1 && txt.indexOf("approve") === -1) {
        var card = findCard(b);
        if (!card) return;
        var tid = (card.innerText.match(/EM-\d+/) || [""])[0];
        if (!tid) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        var sel = card.querySelector("select");
        var rName = (sel && sel.options[sel.selectedIndex] && sel.options[sel.selectedIndex].text) || "Rider";
        if (rName.indexOf("--") !== -1) return alert("पहले डिलीवरी बॉय चुनें!");
        b.innerText = "⏳ Assign...";
        var boys = JSON.parse(localStorage.getItem("em_delivery_boys") || "[]");
        var boy = boys.find(function (x) { return x && x.name === rName; }) || {};
        var rPhone = boy.phone || "";
        var tasks = ["em_orders", "en_orders", "em_logistics_packets"].map(function (n) {
          return fetch(FB + "/sync/" + n + ".json?t=" + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
            var list = [];
            try { if (d && d.val) list = JSON.parse(d.val); } catch (er) {}
            if (!Array.isArray(list)) list = [];
            var base = JSON.parse(localStorage.getItem("em_orders") || "[]").find(function (x) { return (x.trackingId || x.id) === tid; }) || { trackingId: tid, id: tid };
            var idx = list.findIndex(function (x) { return (x.trackingId || x.id) === tid; });
            var up = Object.assign({}, idx !== -1 ? list[idx] : base, { status: "Assigned", delivered: false, completed: false, agentName: rName, riderName: rName, deliveryBoy: rName, agentPhone: rPhone, riderPhone: rPhone });
            if (idx !== -1) list[idx] = up; else list.unshift(up);
            var s = JSON.stringify(list);
            localStorage.setItem(n, s);
            return fetch(FB + "/sync/" + n + ".json", { method: "PUT", body: JSON.stringify({ val: s }) });
          }).catch(function () {});
        });
        Promise.all(tasks).then(function () { alert("✅ " + tid + " -> " + rName + " को Assign हो गया!"); location.reload(); });
      }
    }, true);
  }
})();
