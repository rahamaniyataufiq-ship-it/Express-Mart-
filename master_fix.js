/* EXPRESS MART ZERO-HANG & ULTRA-FAST - PART 1 OF 2 */
(function () {
  if (window.__EM_FAST_LOCK) return;
  window.__EM_FAST_LOCK = true;

  var S = String.fromCharCode(47, 47);
  var P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";
  var TOPIC = P + "ntfy." + "sh/em_orders_273413";
  window.EM_MINI = { FB: FB, P: P };

  function pingNtfy(title, msg) {
    try {
      var x = new XMLHttpRequest();
      x.open("POST", TOPIC, true);
      x.setRequestHeader("Title", title);
      x.setRequestHeader("Priority", "5");
      x.send(msg);
    } catch (e) {}
  }

  // 1. Customer App: Order Confirm & Return Submit par turant Sync + Notification
  document.addEventListener("click", function (e) {
    var b = e.target && (e.target.closest ? e.target.closest("button") : e.target);
    if (!b) return;
    var t = (b.innerText || "").trim();
    if (t.indexOf("ऑर्डर कन्फर्म") !== -1 || t.indexOf("Order Confirm") !== -1 || t.indexOf("Place Order") !== -1) {
      localStorage.removeItem("em_wiped");
      setTimeout(function () {
        var m = (document.body.innerText || "").match(/EM-\d+/);
        pingNtfy("New Order - Express Mart", "🔔 नया ऑर्डर आया है! ID: " + (m ? m[0] : "NEW"));
      }, 800);
    }
  }, true);

  setTimeout(function () {
    if (typeof window.submitRet === "function" && !window.submitRet._ok) {
      var orig = window.submitRet;
      window.submitRet = function (tid, type) {
        orig.apply(this, arguments);
        setTimeout(function () {
          var s = localStorage.getItem("em_orders") || "[]";
          fetch(FB + "/sync/em_orders.json", { method: "PUT", body: JSON.stringify({ val: s }) });
          pingNtfy("Return Request: " + tid, "🔄 Customer ne Return Request bheji hai: " + tid);
        }, 300);
      };
      window.submitRet._ok = true;
    }
  }, 1000);

  // 2. ADMIN PANEL: ZERO-HANG UI + PERMANENT DELETE ALL + CUSTOM OFFER
  if (location.href.indexOf("admin") === -1) return;

  // Purane deleted orders ko wapas aane se rokna (Anti-Hang & Anti-Refill)
  var _set = localStorage.setItem;
  localStorage.setItem = function (k, v) {
    if (localStorage.getItem("em_wiped") === "1" && (k === "em_orders" || k === "en_orders" || k === "em_logistics_packets") && v && v.length > 5) {
      return;
    }
    _set.apply(this, arguments);
  };

  function setupAdminOnce() {
    document.querySelectorAll("button").forEach(function (b) {
      if (b.innerText.indexOf("Delete All") !== -1 && !b.dataset.ok) {
        b.dataset.ok = "1";
        b.onclick = function (e) {
          e.preventDefault();
          e.stopImmediatePropagation();
          if (!confirm("⚠️ पक्का! सभी पुराने ऑर्डर्स और रिटर्न हमेशा के लिए साफ़ कर दें?")) return;
          b.innerText = "⏳ साफ़ हो रहा है...";
          localStorage.setItem("em_wiped", "1");
          ["en_orders", "em_orders", "em_logistics_packets", "em_return_requests"].forEach(function (k) { _set.call(localStorage, k, "[]"); });
          Promise.all([
            fetch(FB + "/sync/en_orders.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
            fetch(FB + "/sync/em_orders.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
            fetch(FB + "/sync/em_logistics_packets.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
            fetch(FB + "/sync/em_return_requests.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
            fetch(FB + "/orders.json", { method: "DELETE" }),
            fetch(FB + "/live_orders.json", { method: "DELETE" })
          ]).then(function () {
            alert("✅ सारा डेटा हमेशा के लिए साफ़ हो गया!");
            location.reload();
          });
        };
      }
    });

    var sec4 = document.getElementById("sec4");
    if (sec4 && !document.getElementById("em-pro-offers")) {
      var d = document.createElement("div");
      d.id = "em-pro-offers";
      d.innerHTML =
        "<div class='card' style='border:2px dashed #e91e63;margin-bottom:12px;'>" +
        "<h3 style='color:#d81b60;margin-top:0;'>🔥 स्पेशल धमाका ऑफर (कस्टम आइटम व रेट)</h3>" +
        "<input id='em-of-title' value='🔥 ₹9 चीनी धमाका' style='width:100%;margin-bottom:6px;'>" +
        "<input id='em-of-item' value='1Kg चीनी (₹9 ऑफर)' style='width:100%;margin-bottom:6px;'>" +
        "<div style='display:flex;gap:6px;margin-bottom:8px;'>" +
        "<input id='em-of-price' value='9' style='width:50%;'><input id='em-of-min' value='599' style='width:50%;'></div>" +
        "<div style='display:flex;gap:6px;'>" +
        "<button id='em-of-on' style='flex:1;background:#2e7d32;color:#fff;'>✅ ऑफर सेव & चालू</button>" +
        "<button id='em-of-off' style='flex:1;background:#c62828;color:#fff;'>⛔ बंद करें</button></div></div>" +
        "<div class='card' style='border:2px dashed #ff9800;margin-bottom:12px;'>" +
        "<h3 style='color:#e65100;margin-top:0;'>🖼️ होम-स्क्रीन Welcome Poster</h3>" +
        "<input type='file' id='em-ps-f' accept='image/*' style='margin-bottom:6px;'>" +
        "<div style='display:flex;gap:6px;'>" +
        "<button id='em-ps-on' style='flex:1;background:#ef6c00;color:#fff;'>🚀 Poster Live करें</button>" +
        "<button id='em-ps-off' style='flex:1;background:#555;color:#fff;'>⛔ बंद करें</button></div></div>";
      sec4.insertBefore(d, sec4.firstChild);

      document.getElementById("em-of-on").onclick = function () {
        var s = JSON.stringify({ enabled: true, title: document.getElementById("em-of-title").value, name: document.getElementById("em-of-item").value, price: Number(document.getElementById("em-of-price").value), minAmount: Number(document.getElementById("em-of-min").value) });
        _set.call(localStorage, "en_loss_leader", s);
        fetch(FB + "/sync/en_loss_leader.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () { alert("✅ स्पेशल ऑफर चालू!"); });
      };
      document.getElementById("em-of-off").onclick = function () {
        var s = JSON.stringify({ enabled: false });
        _set.call(localStorage, "en_loss_leader", s);
        fetch(FB + "/sync/en_loss_leader.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () { alert("⛔ बंद!"); });
      };
      document.getElementById("em-ps-on").onclick = function () {
        var f = document.getElementById("em-ps-f").files[0];
        if (!f) return alert("फोटो चुनें!");
        var r = new FileReader();
        r.onload = function (ev) {
          var s = JSON.stringify({ posterActive: true, posterImg: ev.target.result });
          _set.call(localStorage, "em_offer_cfg", s);
          fetch(FB + "/sync/em_offer_cfg.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () { alert("✅ Poster Live!"); });
        };
        r.readAsDataURL(f);
      };
      document.getElementById("em-ps-off").onclick = function () {
        var s = JSON.stringify({ posterActive: false });
        _set.call(localStorage, "em_offer_cfg", s);
        fetch(FB + "/sync/em_offer_cfg.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () { alert("⛔ बंद!"); });
      };
    }
  }
  setTimeout(setupAdminOnce, 800);
  setTimeout(setupAdminOnce, 2500);
})();
/* EXPRESS MART ZERO-HANG - PART 2A (ASSIGN BRIDGE + SERIAL INVOICE) */
(function () {
  if (location.href.indexOf("admin") === -1) return;
  var FB = window.EM_MINI.FB;

  document.addEventListener("click", function (e) {
    var b = e.target && (e.target.closest ? e.target.closest("button") : e.target);
    if (!b || (b.innerText || "").indexOf("Assign") === -1) return;
    var card = b.closest(".card, div");
    var m = (card && card.innerText || "").match(/EM-\d+/);
    if (!m) return;
    var tid = m[0];
    setTimeout(function () {
      var all = JSON.parse(localStorage.getItem("em_orders") || "[]").concat(JSON.parse(localStorage.getItem("en_orders") || "[]"));
      var o = all.find(function (x) { return (x.trackingId || x.id) === tid; });
      if (!o) return;
      var rider = JSON.parse(localStorage.getItem("em_delivery_boys") || "[]")[0] || {};
      var pkts = JSON.parse(localStorage.getItem("em_logistics_packets") || "[]").filter(function (p) { return p.id !== tid; });
      pkts.unshift({
        id: tid, customer: o.customer || o.name || "Customer", phone: o.phone || "",
        address: o.address || "Kauriram 273413", amount: o.total || 0, status: "Assigned",
        agentName: o.agentName || rider.name || "", agentPhone: o.agentPhone || rider.phone || ""
      });
      var ps = JSON.stringify(pkts);
      localStorage.setItem("em_logistics_packets", ps);
      fetch(FB + "/sync/em_logistics_packets.json", { method: "PUT", body: JSON.stringify({ val: ps }) });
    }, 500);
  }, true);

  function addInvoiceBtns() {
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
            return "<tr><td style='border:1px solid #000;padding:8px;text-align:center;font-weight:bold;'>" + (i + 1) + "</td>" +
              "<td style='border:1px solid #000;padding:8px;'>" + p.replace(/x\d+\s*$/i, "").trim() + "</td>" +
              "<td style='border:1px solid #000;padding:8px;text-align:center;font-weight:bold;'>" + q + "</td></tr>";
          }).join("");
          var w = window.open("", "_blank");
          w.document.write("<html><body style='font-family:Arial;padding:20px;border:3px solid #000;'>" +
            "<h1 style='text-align:center;margin:0;font-size:30px;'>EXPRESS MART</h1>" +
            "<p style='text-align:center;font-weight:bold;margin:4px 0 12px;'>⚡ 24 Hours में डिलीवरी • 100% Open-Box Delivery | Kauriram 273413</p>" +
            "<div style='border:1.5px solid #000;padding:10px;margin-bottom:12px;background:#f9f9f9;'><b>Order ID:</b> " + tid + " | <b>Payment:</b> " + String(o.payMode || "COD").toUpperCase() + "<br>" +
            "<b>Customer:</b> " + (o.customer || "Customer") + " (" + (o.phone || "") + ")<br><b>Address:</b> " + (o.address || "Kauriram 273413") + "</div>" +
            "<table style='width:100%;border-collapse:collapse;'><tr><th style='border:1px solid #000;padding:8px;background:#eee;'>S.No</th><th style='border:1px solid #000;padding:8px;background:#eee;text-align:left;'>Product Description</th><th style='border:1px solid #000;padding:8px;background:#eee;'>Qty</th></tr>" + rows + "</table>" +
            "<h3 style='text-align:right;margin-top:14px;'>Grand Total Payable: ₹" + (o.total || 0) + "</h3></body></html>");
          w.document.close();
          setTimeout(function () { w.print(); }, 300);
        };
        card.appendChild(b);
      }
    });
  }
  setTimeout(addInvoiceBtns, 1000);
  setTimeout(addInvoiceBtns, 3000);
})();
/* EXPRESS MART ZERO-HANG - PART 2B (RETURN ASSIGN + DELIVERY WHATSAPP) */
(function () {
  var FB = window.EM_MINI.FB;
  var P = window.EM_MINI.P;

  if (location.href.indexOf("admin") !== -1) {
    function loadReturnBoxOnce() {
      if (!document.getElementById("em-admin-returns")) {
        var rBox = document.createElement("div");
        rBox.id = "em-admin-returns";
        rBox.style.cssText = "background:#fce4ec;border:2px solid #c2185b;border-radius:10px;padding:10px;margin:10px;";
        rBox.innerHTML = "<b style='color:#880e4f;'>🔄 Customer Return Requests</b><div id='em-adm-ret-list' style='font-size:13px;margin-top:4px;'>कोई नई रिक्वेस्ट नहीं है।</div>";
        document.body.insertBefore(rBox, document.body.children[1] || document.body.firstChild);
      }
      fetch(FB + "/sync/em_orders.json?t=" + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
        if (!d || !d.val) return;
        var rets = JSON.parse(d.val).filter(function (o) { return o && o.returning; });
        var boys = JSON.parse(localStorage.getItem("em_delivery_boys") || "[]");
        var opts = boys.length ? boys.map(function (b, i) { return "<option value='" + i + "'>" + b.name + "</option>"; }).join("") : "<option value='0'>Default Rider</option>";
        var el = document.getElementById("em-adm-ret-list");
        if (el && rets.length) {
          el.innerHTML = rets.map(function (it) {
            var rid = it.trackingId || it.id || "";
            return "<div style='background:#fff;padding:8px;border-radius:6px;margin-top:6px;'><b>" + rid + "</b> • " + (it.customer || "") + " (" + (it.returnReason || "Return") + ")<div style='display:flex;gap:6px;margin-top:5px;'>" +
              "<select id='sel-ret-" + rid + "' style='flex:1;padding:5px;'>" + opts + "</select>" +
              "<button onclick=\"window.emMiniAssign('" + rid + "')\" style='background:#2e7d32;color:#fff;border:none;padding:5px 10px;border-radius:4px;font-weight:bold;'>✅ Approve & Assign</button></div></div>";
          }).join("");
        }
      }).catch(function () {});
    }
    setTimeout(loadReturnBoxOnce, 1200);

    window.emMiniAssign = function (rid) {
      var boys = JSON.parse(localStorage.getItem("em_delivery_boys") || "[]");
      var sel = document.getElementById("sel-ret-" + rid);
      var rider = boys[sel ? Number(sel.value) : 0] || boys[0] || {};
      var arr = JSON.parse(localStorage.getItem("em_orders") || "[]");
      var target = null;
      arr.forEach(function (o) {
        if ((o.trackingId || o.id) === rid) {
          o.status = "Return Approved & Assigned"; o.agentPhone = rider.phone || ""; o.agentName = rider.name || ""; target = o;
        }
      });
      var s = JSON.stringify(arr);
      localStorage.setItem("em_orders", s);
      fetch(FB + "/sync/em_orders.json", { method: "PUT", body: JSON.stringify({ val: s }) });
      if (target) {
        var pkts = JSON.parse(localStorage.getItem("em_logistics_packets") || "[]").filter(function (p) { return p.id !== rid; });
        pkts.unshift({ id: rid, customer: target.customer || "Customer", phone: target.phone || "", address: target.address || "Kauriram", amount: target.total || 0, status: "Return Assigned", isReturn: true, returnReason: target.returnReason || "Return Pickup", agentPhone: rider.phone || "" });
        var ps = JSON.stringify(pkts);
        localStorage.setItem("em_logistics_packets", ps);
        fetch(FB + "/sync/em_logistics_packets.json", { method: "PUT", body: JSON.stringify({ val: ps }) });
      }
      alert("✅ Return Approve होकर " + (rider.name || "Rider") + " को Assign हो गया!");
    };
  }

  if (location.href.indexOf("delivery") !== -1) {
    function addRiderWhatsApp() {
      document.querySelectorAll("button").forEach(function (btn) {
        var bTxt = (btn.innerText || "").trim();
        var isDel = bTxt.indexOf("Delivered") !== -1;
        var isRet = bTxt.indexOf("Return Picked") !== -1;
        if (!isDel && !isRet) return;
        var card = btn.parentElement && btn.parentElement.parentElement;
        if (!card || card.querySelector(".em-final-wa")) return;
        var tid = (card.innerText.match(/EM-\d+/) || [""])[0];
        if (!tid) return;

        var wb = document.createElement("button");
        wb.className = "em-final-wa";
        wb.innerText = isRet ? "🔄 Return Pickup (WhatsApp भेजें)" : "🚚 Out for Delivery (WhatsApp भेजें)";
        wb.style.cssText = "background:" + (isRet ? "#6a1b9a" : "#ff6f00") + ";color:#fff;border:none;padding:10px;border-radius:8px;font-weight:bold;margin-top:8px;width:100%;font-size:14px;";
        wb.onclick = function () {
          var all = JSON.parse(localStorage.getItem("em_orders") || "[]").concat(JSON.parse(localStorage.getItem("en_orders") || "[]"));
          var pkts = JSON.parse(localStorage.getItem("em_logistics_packets") || "[]");
          var o = all.find(function (x) { return (x.trackingId || x.id) === tid; }) || pkts.find(function (x) { return x.id === tid; }) || {};
          var ph = String(o.phone || "").replace(/\D/g, "").slice(-10);
          var cname = o.customer || o.name || "ग्राहक";
          var addr = o.address || "Kauriram, Gorakhpur (273413)";
          var amt = o.total || o.amount || "";
          var riderName = o.agentName || (document.body.innerText.match(/EMP\s*•\s*([^\n]+)/) || ["", "Express Mart Rider"])[1].trim();

          var msg = isRet
            ? "नमस्ते! *Express Mart* में आपका स्वागत है। 🙏\n\n👤 *ग्राहक:* " + cname + "\n🆔 *रिटर्न ID:* " + tid + "\n📍 *पता:* " + addr + "\n\n🛵 *डिलीवरी पार्टनर:* " + riderName + "\n🔄 आपका *Return Pickup* अप्रूव हो गया है और राइडर सामान लेने आ रहा है।"
            : "नमस्ते! *Express Mart* में आपका स्वागत है। 🙏\n\n👤 *ग्राहक:* " + cname + "\n🆔 *ऑर्डर ID:* " + tid + "\n📍 *पता:* " + addr + "\n💰 *कुल राशि:* ₹" + amt + "\n\n🛵 *डिलीवरी पार्टनर:* " + riderName + "\n🚚 आपका ऑर्डर *Out for Delivery* हो गया है! ⚡ 24 Hours Fast Delivery • 100% Open-Box Delivery";

          if (!isRet) {
            all.forEach(function (x) { if ((x.trackingId || x.id) === tid) x.status = "Out for Delivery"; });
            var s = JSON.stringify(all);
            localStorage.setItem("em_orders", s);
            fetch(FB + "/sync/em_orders.json", { method: "PUT", body: JSON.stringify({ val: s }) });
          }
          if (ph.length === 10) window.open(P + "wa." + "me/91" + ph + "?text=" + encodeURIComponent(msg), "_blank");
        };
        card.appendChild(wb);
      });
    }
    setTimeout(addRiderWhatsApp, 1000);
    setTimeout(addRiderWhatsApp, 3000);
  }
})();
