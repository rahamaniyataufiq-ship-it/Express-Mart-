/* EXPRESS MART MINI MASTER - PART 1 (DELETE ALL + OFFER + POSTER + NTFY) */
(function () {
  var S = String.fromCharCode(47, 47);
  var P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";
  var TOPIC = P + "ntfy." + "sh/em_orders_273413";
  window.EM_MINI = { FB: FB, P: P };

  // 1. Ntfy Beacon on Order Confirm
  document.addEventListener("click", function (e) {
    var b = e.target && (e.target.closest ? e.target.closest("button") : e.target);
    if (!b) return;
    var t = (b.innerText || "").trim();
    if (t.indexOf("ऑर्डर कन्फर्म") !== -1 || t.indexOf("Order Confirm") !== -1 || t.indexOf("Place Order") !== -1) {
      setTimeout(function () {
        var m = (document.body.innerText || "").match(/EM-\d+/);
        var msg = "Express Mart New Order: " + (m ? m[0] : "Check Admin");
        if (navigator.sendBeacon) navigator.sendBeacon(TOPIC, msg);
        fetch(TOPIC, { method: "POST", mode: "no-cors", body: msg }).catch(function () {});
      }, 800);
    }
  }, true);

  // 2. Admin: Delete All + Offer & Poster
  if (location.href.indexOf("admin") === -1) return;
  setInterval(function () {
    document.querySelectorAll("button").forEach(function (b) {
      if (b.innerText.indexOf("Delete All") !== -1 && !b.dataset.ok) {
        b.dataset.ok = "1";
        b.onclick = function (e) {
          e.preventDefault();
          if (!confirm("सारे पुराने ऑर्डर्स और रिटर्न मिटा दें?")) return;
          ["en_orders", "em_orders", "em_logistics_packets", "em_return_requests"].forEach(function (k) { localStorage.setItem(k, "[]"); });
          Promise.all([
            fetch(FB + "/sync/en_orders.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
            fetch(FB + "/sync/em_orders.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
            fetch(FB + "/sync/em_logistics_packets.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
            fetch(FB + "/orders.json", { method: "DELETE" })
          ]).then(function () { alert("सब साफ़ हो गया!"); location.reload(); });
        };
      }
    });

    var sec4 = document.getElementById("sec4");
    if (sec4 && !document.getElementById("em-pro-offers")) {
      var d = document.createElement("div");
      d.id = "em-pro-offers";
      d.innerHTML = "<div class='card' style='border:2px dashed #e91e63;margin-bottom:10px;'><h3>🔥 ₹9 चीनी ऑफर & Welcome Poster</h3>" +
        "<div style='display:flex;gap:6px;margin-bottom:8px;'><button id='em-of-on' style='flex:1;background:#2e7d32;color:#fff;'>₹9 चीनी ON</button><button id='em-of-off' style='flex:1;background:#c62828;color:#fff;'>OFF</button></div>" +
        "<input type='file' id='em-ps-f' accept='image/*' style='margin-bottom:6px;'><button id='em-ps-on' style='width:100%;background:#ef6c00;color:#fff;'>🖼️ Welcome Poster Live करें</button></div>";
      sec4.insertBefore(d, sec4.firstChild);
      document.getElementById("em-of-on").onclick = function () {
        var s = JSON.stringify({ enabled: true, title: "🔥 ₹9 चीनी धमाका", name: "1Kg चीनी (₹9 ऑफर)", price: 9, minAmount: 599 });
        localStorage.setItem("en_loss_leader", s);
        fetch(FB + "/sync/en_loss_leader.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () { alert("✅ ₹9 चीनी ON!"); });
      };
      document.getElementById("em-of-off").onclick = function () {
        var s = JSON.stringify({ enabled: false });
        localStorage.setItem("en_loss_leader", s);
        fetch(FB + "/sync/en_loss_leader.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () { alert("⛔ बंद!"); });
      };
      document.getElementById("em-ps-on").onclick = function () {
        var f = document.getElementById("em-ps-f").files[0];
        if (!f) return alert("फोटो चुनें!");
        var r = new FileReader();
        r.onload = function (ev) {
          var s = JSON.stringify({ posterActive: true, posterImg: ev.target.result });
          localStorage.setItem("em_offer_cfg", s);
          fetch(FB + "/sync/em_offer_cfg.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () { alert("✅ Poster Live!"); });
        };
        r.readAsDataURL(f);
      };
    }
  }, 2500);
})();
/* EXPRESS MART MINI MASTER - PART 2 (INVOICE + RETURN ASSIGN + DELIVERY WHATSAPP) */
(function () {
  var FB = window.EM_MINI.FB;
  var P = window.EM_MINI.P;

  // 1. ADMIN: SERIAL INVOICE + RETURN ASSIGN
  if (location.href.indexOf("admin") !== -1) {
    setInterval(function () {
      document.querySelectorAll("button").forEach(function (btn) {
        if (btn.innerText.indexOf("2x6 Label") !== -1 && !btn.dataset.invSet) {
          btn.dataset.invSet = "1";
          var card = btn.parentElement.parentElement;
          var tid = (card.innerText.match(/EM-\d+/) || [""])[0];
          var b = document.createElement("button");
          b.innerText = "📄 Sale & Packing Invoice";
          b.style.cssText = "background:#6a1b9a;color:#fff;border:none;padding:9px;border-radius:6px;font-weight:bold;margin-top:6px;width:100%;";
          b.onclick = function () {
            var all = JSON.parse(localStorage.getItem("em_orders") || "[]").concat(JSON.parse(localStorage.getItem("en_orders") || "[]"));
            var o = all.find(function (x) { return (x.trackingId || x.id) === tid; }) || {};
            var parts = (o.item || card.innerText.split("\n")[2] || "Order Item").split(/,\s*(?=\(SN-|\(\d+|🔥|1Kg)/);
            var rows = parts.map(function (p, i) {
              var q = (p.match(/x(\d+)\s*$/i) || ["", "1"])[1];
              return "<tr><td style='border:1px solid #000;padding:8px;text-align:center;'>" + (i + 1) + "</td><td style='border:1px solid #000;padding:8px;'>" + p.replace(/x\d+\s*$/i, "").trim() + "</td><td style='border:1px solid #000;padding:8px;text-align:center;'>" + q + "</td></tr>";
            }).join("");
            var w = window.open("", "_blank");
            w.document.write("<html><body style='font-family:Arial;padding:20px;border:2px solid #000;'><h2 style='text-align:center;margin:0;'>EXPRESS MART</h2><p style='text-align:center;margin:4px 0 12px;'>⚡ 24 Hours में डिलीवरी • 100% Open-Box Delivery</p><p><b>Order:</b> " + tid + " | <b>Customer:</b> " + (o.customer || "Customer") + " (" + (o.phone || "") + ")<br><b>Address:</b> " + (o.address || "Kauriram 273413") + "</p><table style='width:100%;border-collapse:collapse;'><tr><th style='border:1px solid #000;padding:8px;'>S.No</th><th style='border:1px solid #000;padding:8px;'>Item</th><th style='border:1px solid #000;padding:8px;'>Qty</th></tr>" + rows + "</table><h3 style='text-align:right;'>Total: ₹" + (o.total || 0) + "</h3></body></html>");
            w.document.close();
            setTimeout(function () { w.print(); }, 300);
          };
          card.appendChild(b);
        }
      });

      if (!document.getElementById("em-admin-returns")) {
        var rBox = document.createElement("div");
        rBox.id = "em-admin-returns";
        rBox.style.cssText = "background:#fce4ec;border:2px solid #c2185b;border-radius:10px;padding:10px;margin:10px;";
        rBox.innerHTML = "<b>🔄 Customer Return Requests</b><div id='em-adm-ret-list' style='font-size:13px;margin-top:4px;'>कोई नई रिक्वेस्ट नहीं है।</div>";
        document.body.insertBefore(rBox, document.body.children[1] || document.body.firstChild);
      }
    }, 2500);

    setInterval(function () {
      fetch(FB + "/sync/em_orders.json?t=" + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
        if (!d || !d.val) return;
        var rets = JSON.parse(d.val).filter(function (o) { return o && o.returning; });
        var el = document.getElementById("em-adm-ret-list");
        if (el && rets.length) {
          el.innerHTML = rets.map(function (it) {
            var rid = it.trackingId || it.id || "";
            return "<div style='background:#fff;padding:8px;border-radius:6px;margin-top:6px;'><b>" + rid + "</b> • " + (it.customer || "") + " (" + (it.returnReason || "Return") + ") <button onclick=\"window.emMiniAssign('" + rid + "')\" style='background:#2e7d32;color:#fff;border:none;padding:5px 8px;border-radius:4px;margin-left:6px;'>✅ Assign</button></div>";
          }).join("");
        }
      }).catch(function () {});
    }, 5000);

    window.emMiniAssign = function (rid) {
      var rider = JSON.parse(localStorage.getItem("em_delivery_boys") || "[]")[0] || {};
      var arr = JSON.parse(localStorage.getItem("em_orders") || "[]");
      arr.forEach(function (o) { if ((o.trackingId || o.id) === rid) { o.status = "Return Approved & Assigned"; o.agentPhone = rider.phone || ""; } });
      var s = JSON.stringify(arr);
      localStorage.setItem("em_orders", s);
      fetch(FB + "/sync/em_orders.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () { alert("✅ Return Assigned!"); });
    };
  }

  // 2. DELIVERY: OUT FOR DELIVERY WHATSAPP
  if (location.href.indexOf("delivery") !== -1) {
    setInterval(function () {
      document.querySelectorAll("button").forEach(function (btn) {
        if (btn.innerText.indexOf("Delivered") !== -1 && !btn.dataset.waSet) {
          btn.dataset.waSet = "1";
          var card = btn.parentElement.parentElement;
          var tid = (card.innerText.match(/EM-\d+/) || [""])[0];
          var wb = document.createElement("button");
          wb.innerText = "🚚 Out for Delivery (WhatsApp)";
          wb.style.cssText = "background:#ff6f00;color:#fff;border:none;padding:10px;border-radius:8px;font-weight:bold;margin-top:8px;width:100%;";
          wb.onclick = function () {
            var all = JSON.parse(localStorage.getItem("em_orders") || "[]").concat(JSON.parse(localStorage.getItem("en_orders") || "[]"));
            var o = all.find(function (x) { return (x.trackingId || x.id) === tid; }) || {};
            var ph = String(o.phone || "").replace(/\D/g, "").slice(-10);
            var msg = "नमस्ते! *Express Mart* में आपका स्वागत है। 🙏\n\n👤 *ग्राहक:* " + (o.customer || "ग्राहक") + "\n🆔 *ऑर्डर ID:* " + tid + "\n📍 *पता:* " + (o.address || "Kauriram") + "\n💰 *राशि:* ₹" + (o.total || "") + "\n\n🚚 आपका ऑर्डर *Out for Delivery* हो गया है! ⚡ 24 Hours Fast Delivery";
            if (ph.length === 10) window.open(P + "wa." + "me/91" + ph + "?text=" + encodeURIComponent(msg), "_blank");
          };
          card.appendChild(wb);
        }
      });
    }, 2500);
  }
})();
