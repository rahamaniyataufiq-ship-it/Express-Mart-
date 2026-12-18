  if (location.href.indexOf("admin") === -1) return;

  function setupDeleteExact() {
    document.querySelectorAll("button").forEach(function (b) {
      if ((b.innerText || "").indexOf("Delete All") !== -1 && !b.dataset.exactDel) {
        b.dataset.exactDel = "1";
        var nb = b.cloneNode(true);
        b.parentNode.replaceChild(nb, b);
        nb.onclick = function (e) {
          e.preventDefault();
          e.stopImmediatePropagation();
          if (!confirm("⚠️ पक्का? सभी पुराने व नए ऑर्डर्स (Pending + Delivered) हमेशा के लिए मिटा दें?")) return;
          nb.innerText = "⏳ साफ़ हो रहा है...";
          var all = JSON.parse(localStorage.getItem("em_orders") || "[]").concat(JSON.parse(localStorage.getItem("en_orders") || "[]"));
          var wiped = JSON.parse(localStorage.getItem("em_admin_wiped_ids") || "[]");
          all.forEach(function (o) {
            var id = String(o && (o.trackingId || o.id) || "");
            if (id && wiped.indexOf(id) === -1) wiped.push(id);
          });
          localStorage.setItem("em_admin_wiped_ids", JSON.stringify(wiped));
          localStorage.setItem("em_orders", "[]");
          localStorage.setItem("en_orders", "[]");
          localStorage.setItem("em_return_requests", "[]");
          Promise.all([
            fetch(FB + "/sync/em_orders.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
            fetch(FB + "/sync/en_orders.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
            fetch(FB + "/sync/em_return_requests.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
            fetch(FB + "/orders.json", { method: "DELETE" })
          ]).then(function () {
            alert("✅ सभी पुराने व नए ऑर्डर्स हमेशा के लिए साफ़ हो गए!");
            location.reload();
          });
        };
      }
    });
  }
  setTimeout(setupDeleteExact, 800);
  setTimeout(setupDeleteExact, 2500);
})();
  if (location.href.indexOf("admin") === -1) return;

  function setupDeleteExact() {
    document.querySelectorAll("button").forEach(function (b) {
      if ((b.innerText || "").indexOf("Delete All") !== -1 && !b.dataset.exactDel) {
        b.dataset.exactDel = "1";
        var nb = b.cloneNode(true);
        b.parentNode.replaceChild(nb, b);
        nb.onclick = function (e) {
          e.preventDefault();
          e.stopImmediatePropagation();
          if (!confirm("⚠️ पक्का? सभी पुराने व नए ऑर्डर्स (Pending + Delivered) हमेशा के लिए मिटा दें?")) return;
          nb.innerText = "⏳ साफ़ हो रहा है...";
          var all = JSON.parse(localStorage.getItem("em_orders") || "[]").concat(JSON.parse(localStorage.getItem("en_orders") || "[]"));
          var wiped = JSON.parse(localStorage.getItem("em_admin_wiped_ids") || "[]");
          all.forEach(function (o) {
            var id = String(o && (o.trackingId || o.id) || "");
            if (id && wiped.indexOf(id) === -1) wiped.push(id);
          });
          localStorage.setItem("em_admin_wiped_ids", JSON.stringify(wiped));
          localStorage.setItem("em_orders", "[]");
          localStorage.setItem("en_orders", "[]");
          localStorage.setItem("em_return_requests", "[]");
          Promise.all([
            fetch(FB + "/sync/em_orders.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
            fetch(FB + "/sync/en_orders.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
            fetch(FB + "/sync/em_return_requests.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
            fetch(FB + "/orders.json", { method: "DELETE" })
          ]).then(function () {
            alert("✅ सभी पुराने व नए ऑर्डर्स हमेशा के लिए साफ़ हो गए!");
            location.reload();
          });
        };
      }
    });
  }
  setTimeout(setupDeleteExact, 800);
  setTimeout(setupDeleteExact, 2500);
})();

/* EXPRESS MART 100% EXACT SYSTEM - PART 3 OF 6 (CUSTOM OFFER + WELCOME POSTER) */
(function () {
  if (location.href.indexOf("admin") === -1) return;
  var FB = window.EM_MINI.FB;

  function setupOfferExact() {
    var sec4 = document.getElementById("sec4");
    if (sec4 && !document.getElementById("em-pro-offers")) {
      var d = document.createElement("div");
      d.id = "em-pro-offers";
      d.innerHTML =
        '<div class="card" style="border:2px dashed #e91e63;margin-bottom:12px;">' +
        '<h3 style="color:#d81b60;margin-top:0;">🔥 स्पेशल धमाका ऑफर (कस्टम आइटम व रेट)</h3>' +
        '<input id="em-of-title" value="🔥 ₹9 चीनी धमाका" placeholder="ऑफर हेडिंग" style="width:100%;margin-bottom:8px;">' +
        '<input id="em-of-item" value="1Kg चीनी (₹9 ऑफर)" placeholder="सामान का नाम (चीनी की जगह कुछ भी लिखें)" style="width:100%;margin-bottom:8px;">' +
        '<div style="display:flex;gap:8px;margin-bottom:8px;">' +
        '<input id="em-of-price" value="9" placeholder="Offer रेट ₹" style="width:50%;">' +
        '<input id="em-of-min" value="599" placeholder="कम से कम ऑर्डर ₹" style="width:50%;"></div>' +
        '<div style="display:flex;gap:6px;">' +
        '<button id="em-of-on" style="flex:1;background:#2e7d32;color:#fff;">🚀 ऑफर सेव & चालू</button>' +
        '<button id="em-of-off" style="flex:1;background:#c62828;color:#fff;">🛑 बंद करें</button></div></div>' +
        '<div class="card" style="border:2px dashed #ff9800;margin-bottom:12px;">' +
        '<h3 style="color:#e65100;margin-top:0;">🖼️ होम-स्क्रीन Welcome Poster</h3>' +
        '<input type="file" id="em-ps-f" accept="image/*" style="margin-bottom:8px;">' +
        '<div style="display:flex;gap:6px;">' +
        '<button id="em-ps-on" style="flex:1;background:#ef6c00;color:#fff;">🚀 Poster Live करें</button>' +
        '<button id="em-ps-off" style="flex:1;background:#555;color:#fff;">🛑 बंद करें</button></div></div>';
      sec4.insertBefore(d, sec4.firstChild);

      document.getElementById("em-of-on").onclick = function () {
        var s = JSON.stringify({ enabled: true, title: document.getElementById("em-of-title").value, name: document.getElementById("em-of-item").value, price: Number(document.getElementById("em-of-price").value) || 9, minCart: Number(document.getElementById("em-of-min").value) || 599 });
        localStorage.setItem("en_loss_leader", s);
        fetch(FB + "/sync/en_loss_leader.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () { alert("✅ स्पेशल ऑफर Live हो गया!"); });
      };
      document.getElementById("em-of-off").onclick = function () {
        var s = JSON.stringify({ enabled: false });
        localStorage.setItem("en_loss_leader", s);
        fetch(FB + "/sync/en_loss_leader.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () { alert("🛑 ऑफर बंद कर दिया गया!"); });
      };
      document.getElementById("em-ps-on").onclick = function () {
        var f = document.getElementById("em-ps-f").files[0];
        if (!f) return alert("पहले फोटो चुनें!");
        var r = new FileReader();
        r.onload = function (ev) {
          var s = JSON.stringify({ posterActive: true, posterImg: ev.target.result });
          localStorage.setItem("em_offer_cfg", s);
          fetch(FB + "/sync/em_offer_cfg.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () { alert("✅ Welcome Poster Live हो गया!"); });
        };
        r.readAsDataURL(f);
      };
      document.getElementById("em-ps-off").onclick = function () {
        var s = JSON.stringify({ posterActive: false });
        localStorage.setItem("em_offer_cfg", s);
        fetch(FB + "/sync/em_offer_cfg.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () { alert("🛑 Welcome Poster बंद हो गया!"); });
      };
    }
  }
  setTimeout(setupOfferExact, 900);
  setTimeout(setupOfferExact, 2600);
})();

/* EXPRESS MART 100% EXACT SYSTEM - PART 4 OF 6 (LIVE ASSIGN + PACKING INVOICE) */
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
      ["em_orders", "en_orders"].forEach(function (k) {
        var arr = JSON.parse(localStorage.getItem(k) || "[]");
        arr.forEach(function (o) { if ((o.trackingId || o.id) === tid) o.status = "Assigned"; });
        var s = JSON.stringify(arr);
        localStorage.setItem(k, s);
        fetch(FB + "/sync/" + k + ".json", { method: "PUT", body: JSON.stringify({ val: s }) });
      });
    }, 600);
  }, true);

  function setupInvoiceExact() {
    document.querySelectorAll("button").forEach(function (btn) {
      if ((btn.innerText || "").indexOf("2x6 Label") !== -1 && !btn.dataset.invSet) {
        btn.dataset.invSet = "1";
        var card = btn.parentElement.parentElement;
        var tid = (card.innerText.match(/EM-\d+/) || [""])[0];
        var b = document.createElement("button");
        b.innerText = "🧾 Sale & Packing Invoice";
        b.style.cssText = "background:#6a1b9a;color:#fff;border:none;padding:9px;border-radius:6px;font-weight:bold;margin-top:6px;width:100%;";
        b.onclick = function () {
          var all = JSON.parse(localStorage.getItem("em_orders") || "[]").concat(JSON.parse(localStorage.getItem("en_orders") || "[]"));
          var o = all.find(function (x) { return (x.trackingId || x.id) === tid; }) || {};
          var parts = (o.item || card.innerText.split("\n")[2] || "Order Item").split(/,\s*(?=\(SN-|\d+)/);
          var rows = parts.map(function (p, i) {
            var q = (p.match(/x(\d+)\s*$/i) || ["", "1"])[1];
            return "<tr><td style='border:1px solid #000;padding:8px;text-align:center;font-weight:bold;'>" + (i + 1) + "</td>" +
              "<td style='border:1px solid #000;padding:8px;'>" + p.replace(/x\d+\s*$/i, "").trim() + "</td>" +
              "<td style='border:1px solid #000;padding:8px;text-align:center;font-weight:bold;'>" + q + "</td></tr>";
          }).join("");
          var w = window.open("", "_blank");
          w.document.write("<html><body style='font-family:Arial;padding:20px;border:3px solid #000;'>" +
            "<h1 style='text-align:center;margin:0;font-size:30px;'>EXPRESS MART</h1>" +
            "<p style='text-align:center;font-weight:bold;margin:4px 0 12px;'>⚡ 24 Hours में डिलीवरी • 100% Open-Box Delivery • Kauriram (273413)</p>" +
            "<div style='border:1.5px solid #000;padding:10px;margin-bottom:12px;background:#f9f9f9;'><b>Order ID: " + tid + "</b><br>" +
            "<b>Customer:</b> " + (o.customer || "Customer") + " (" + (o.phone || "") + ")<br><b>Address:</b> " + (o.address || "Kauriram 273413") + "</div>" +
            "<table style='width:100%;border-collapse:collapse;'><tr><th style='border:1px solid #000;padding:8px;'>Sr</th><th style='border:1px solid #000;padding:8px;'>Item Description</th><th style='border:1px solid #000;padding:8px;'>Qty</th></tr>" + rows + "</table>" +
            "<h3 style='text-align:right;margin-top:14px;'>Grand Total Payable: ₹" + (o.total || 0) + "</h3></body></html>");
          w.document.close();
          setTimeout(function () { w.print(); }, 300);
        };
        card.appendChild(b);
      }
    });
  }
  setTimeout(setupInvoiceExact, 1000);
  setTimeout(setupInvoiceExact, 2800);
})();


/* EXPRESS MART 100% EXACT SYSTEM - PART 5 OF 6 (FIXED RETURN ASSIGN SYNC) */
(function () {
  if (location.href.indexOf("admin") === -1) return;
  var FB = window.EM_MINI.FB;

  function setupReturnBoxExact() {
    if (!document.getElementById("em-admin-returns")) {
      var rBox = document.createElement("div");
      rBox.id = "em-admin-returns";
      rBox.style.cssText = "background:#fce4ec;border:2px solid #c2185b;border-radius:10px;padding:10px;margin:10px;";
      rBox.innerHTML = "<b style='color:#880e4f;'>🔄 Customer Return Requests</b><div id='em-adm-ret-list' style='font-size:13px;margin-top:6px;'>लोड़ हो रहा है...</div>";
      document.body.insertBefore(rBox, document.body.children[1] || document.body.firstChild);
    }
    fetch(FB + "/sync/em_orders.json?t=" + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.val) return;
      var rets = JSON.parse(d.val).filter(function (o) { return o && o.returning; });
      var boys = JSON.parse(localStorage.getItem("em_delivery_boys") || "[]");
      var opts = boys.length ? boys.map(function (b, i) { return "<option value='" + i + "'>" + b.name + "</option>"; }).join("") : "<option value='0'>Rajkumar Singh</option>";
      var el = document.getElementById("em-adm-ret-list");
      if (el && rets.length) {
        el.innerHTML = rets.map(function (it) {
          var rid = it.trackingId || it.id || "";
          return "<div style='background:#fff;padding:8px;border-radius:6px;margin-top:6px;'><b>" + rid + "</b> - " + (it.customer || "Customer") + "<br>" +
            "<select id='sel-ret-" + rid + "' style='flex:1;padding:5px;'>" + opts + "</select> " +
            "<button onclick='window.enExactRetAssign(\"" + rid + "\")' style='background:#2e7d32;color:#fff;border:none;padding:6px 10px;border-radius:5px;font-weight:bold;'>✅ Approve & Assign</button></div>";
        }).join("");
      } else if (el) {
        el.innerHTML = "कोई नई रिक्वेस्ट नहीं है।";
      }
    }).catch(function () {});
  }
  setTimeout(setupReturnBoxExact, 1000);
  setTimeout(setupReturnBoxExact, 3000);

  window.enExactRetAssign = function (rid) {
    var boys = JSON.parse(localStorage.getItem("em_delivery_boys") || "[]");
    var sel = document.getElementById("sel-ret-" + rid);
    var rider = boys[sel ? Number(sel.value) : 0] || boys[0] || { name: "Rajkumar Singh", phone: "" };
    var arr = JSON.parse(localStorage.getItem("em_orders") || "[]");
    var target = null;
    arr.forEach(function (o) {
      if ((o.trackingId || o.id) === rid) {
        o.status = "Return Approved & Assigned";
        o.agentPhone = rider.phone || "";
        o.agentName = rider.name || "Rider";
        target = o;
      }
    });
    var s = JSON.stringify(arr);
    localStorage.setItem("em_orders", s);
    fetch(FB + "/sync/em_orders.json", { method: "PUT", body: JSON.stringify({ val: s }) });
    if (target) {
      var rObj = { trackingId: rid, id: rid, orderId: rid, customer: target.customer || "Customer", phone: target.phone || "", address: target.address || "Kauriram 273413", items: target.items || target.item || "Return Item", total: target.total || 0, status: "Return Approved & Assigned", type: "return", returning: true, agentName: rider.name || "Rider", agentPhone: rider.phone || "" };
      var rList = JSON.parse(localStorage.getItem("em_return_requests") || "[]").filter(function (r) { return (r.trackingId || r.orderId) !== rid; });
      rList.unshift(rObj);
      var rs = JSON.stringify(rList);
      localStorage.setItem("em_return_requests", rs);
      fetch(FB + "/sync/em_return_requests.json", { method: "PUT", body: JSON.stringify({ val: rs }) });

      var pList = JSON.parse(localStorage.getItem("em_logistics_packets") || "[]").filter(function (p) { return (p.trackingId || p.id) !== rid; });
      pList.unshift(rObj);
      var ps = JSON.stringify(pList);
      localStorage.setItem("em_logistics_packets", ps);
      fetch(FB + "/sync/em_logistics_packets.json", { method: "PUT", body: JSON.stringify({ val: ps }) });
    }
    alert("✅ Return Approve होकर " + (rider.name || "Rider") + " को Assign हो गया!");
  };
})();


/* EXPRESS MART 100% EXACT SYSTEM - PART 6 OF 6 (RIDER WHATSAPP + 100% PAKKA NTFY BELL) */
(function () {
  if (location.href.indexOf("delivery") === -1) return;
  var FB = window.EM_MINI.FB;
  var P = window.EM_MINI.P;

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
      wb.innerText = isRet ? "📲 Return Pickup (WhatsApp भेजें)" : "📲 Out for Delivery (WhatsApp भेजें)";
      wb.style.cssText = "background:" + (isRet ? "#6a1b9a" : "#ff6f00") + ";color:#fff;border:none;padding:9px;border-radius:6px;font-weight:bold;margin-top:6px;width:100%;";

      wb.onclick = function () {
        var all = JSON.parse(localStorage.getItem("em_orders") || "[]").concat(JSON.parse(localStorage.getItem("en_orders") || "[]"));
        var pkts = JSON.parse(localStorage.getItem("em_logistics_packets") || "[]");
        var o = all.find(function (x) { return (x.trackingId || x.id) === tid; }) || pkts.find(function (x) { return (x.trackingId || x.id) === tid; }) || {};
        var ph = String(o.phone || "").replace(/\D/g, "").slice(-10);
        var cname = o.customer || o.name || "ग्राहक";
        var addr = o.address || "Kauriram, Gorakhpur (273413)";
        var amt = o.total || o.amount || "";
        var riderName = o.agentName || (document.body.innerText.match(/EMP\s*•\s*([^\n]+)/) || ["", "Express Mart Rider"])[1].trim();

        var msg = isRet
          ? "नमस्ते! *Express Mart* में आपका स्वागत है। 🙏\n\n👤 *ग्राहक का नाम:* " + cname + "\n🆔 *रिटर्न ID:* " + tid + "\n📍 *पता:* " + addr + "\n\n🛵 *डिलीवरी पार्टनर:* " + riderName + "\n📦 आपका Return Pickup लेने हमारे राइडर जल्द ही पहुँच रहे हैं।"
          : "नमस्ते! *Express Mart* में आपका स्वागत है। 🙏\n\n👤 *ग्राहक का नाम:* " + cname + "\n🆔 *ऑर्डर ID:* " + tid + "\n📍 *पता:* " + addr + "\n💰 *कुल राशि:* ₹" + amt + "\n\n🛵 *डिलीवरी पार्टनर:* " + riderName + "\n🚚 आपका ऑर्डर *Out for Delivery* हो गया है और जल्द ही आपके पते पर पहुँच रहा है।\n⚡ 24 Hours Fast Delivery • 100% Open-Box Delivery उपलब्ध है।";

        if (!isRet) {
          ["em_orders", "en_orders"].forEach(function (k) {
            var arr = JSON.parse(localStorage.getItem(k) || "[]");
            arr.forEach(function (x) { if ((x.trackingId || x.id) === tid) x.status = "Out for Delivery"; });
            var s = JSON.stringify(arr);
            localStorage.setItem(k, s);
            fetch(FB + "/sync/" + k + ".json", { method: "PUT", body: JSON.stringify({ val: s }) });
          });
        }
        if (ph.length === 10) window.open(P + "wa." + "me/91" + ph + "?text=" + encodeURIComponent(msg), "_blank");
      };
      card.appendChild(wb);
    });
  }

  setTimeout(function () {
    var origRender = window.renderRiderDashboard;
    if (typeof origRender === "function") {
      window.renderRiderDashboard = function () {
        origRender.apply(this, arguments);
        addRiderWhatsApp();
      };
    }
    addRiderWhatsApp();
  }, 700);
})();

/* DIRECT ORDER SYNC TO ADMIN & 100% PAKKA NTFY BELL */
(function () {
  if (location.href.indexOf("admin") !== -1 || location.href.indexOf("delivery") !== -1) return;
  var S = String.fromCharCode(47, 47);
  var P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";
  var NTFY = P + "ntfy." + "sh/em_orders_273413";

  function ringBell(oid, amt, cust) {
    if (!oid || localStorage.getItem("em_ntfy_done_" + oid)) return;
    localStorage.setItem("em_ntfy_done_" + oid, "1");
    var msg = "नया ऑर्डर (" + oid + ") | Rs." + (amt || "") + " - " + (cust || "Customer");
    fetch(NTFY, {
      method: "POST",
      headers: { "Title": "Express Mart Order", "Priority": "5", "Tags": "bell" },
      body: msg
    }).catch(function () {});
  }

  setInterval(function () {
    try {
      var en = JSON.parse(localStorage.getItem("en_orders") || "[]");
      if (Array.isArray(en) && en.length) {
        var top = en[0];
        var oid = String(top.trackingId || top.id || "");
        ringBell(oid, top.total, top.customer);
        ["en_orders", "em_orders"].forEach(function (node) {
          fetch(FB + "/sync/" + node + ".json?t=" + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
            var cloud = [];
            try { if (d && d.val) cloud = JSON.parse(d.val); } catch (e) {}
            if (!Array.isArray(cloud)) cloud = [];
            if (oid && !cloud.some(function (x) { return String(x.trackingId || x.id) === oid; })) {
              cloud.unshift(top);
              fetch(FB + "/sync/" + node + ".json", { method: "PUT", body: JSON.stringify({ val: JSON.stringify(cloud) }) });
            }
          }).catch(function () {});
        });
      }
      var txt = document.body.innerText || "";
      if (txt.indexOf("Order Confirmed!") !== -1) {
        var m = txt.match(/EM-\d+/);
        if (m) ringBell(m[0], "", "New Customer");
      }
    } catch (e) {}
  }, 1500);
})();
