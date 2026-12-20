/* EXPRESS MART 100% EXACT SYSTEM - PART 1 OF 4 */
(function () {
  var S = String.fromCharCode(47, 47);
  var P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";
  window.EM_MINI = { FB: FB, P: P };

  if (location.href.indexOf("admin") === -1 && location.href.indexOf("delivery") === -1) {
    setTimeout(function () {
      if (typeof window.submitRet === "function" && !window.submitRet._ok) {
        var orig = window.submitRet;
        window.submitRet = function (tid, type) {
          orig.apply(this, arguments);
          setTimeout(function () {
            var arr = JSON.parse(localStorage.getItem("em_orders") || "[]");
            var retObj = arr.find(function (x) { return (x.trackingId || x.id) === tid; }) || { trackingId: tid, status: "Pending", reason: type };
            var rets = JSON.parse(localStorage.getItem("em_return_requests") || "[]").filter(function (r) { return (r.trackingId || r.orderId) !== tid; });
            rets.unshift({ trackingId: tid, orderId: tid, customer: retObj.customer || "Customer", phone: retObj.phone || "", reason: retObj.returnReason || type, status: "Pending" });
            var rs = JSON.stringify(rets);
            localStorage.setItem("em_return_requests", rs);
            fetch(FB + "/sync/em_return_requests.json", { method: "PUT", body: JSON.stringify({ val: rs }) });
            fetch(FB + "/sync/em_orders.json", { method: "PUT", body: JSON.stringify({ val: JSON.stringify(arr) }) });
          }, 300);
        };
        window.submitRet._ok = true;
      }
    }, 1000);
  }

  if (location.href.indexOf("admin") === -1) return;

  function setupDeleteExact() {
    document.querySelectorAll("button").forEach(function (b) {
      if (b.innerText.indexOf("Delete All") !== -1 && !b.dataset.exactDel) {
        b.dataset.exactDel = "1";
        var nb = b.cloneNode(true);
        b.parentNode.replaceChild(nb, b);
        nb.onclick = function (e) {
          e.preventDefault();
          e.stopImmediatePropagation();
          if (!confirm("⚠️ पक्का! सभी पुराने व नए ऑर्डर्स (Pending + Delivered) हमेशा के लिए मिटा दें?")) return;
          nb.innerText = "⏳ साफ़ हो रहा है...";
          var all = JSON.parse(localStorage.getItem("em_orders") || "[]").concat(JSON.parse(localStorage.getItem("en_orders") || "[]"));
          var wiped = JSON.parse(localStorage.getItem("em_admin_wiped_ids") || "[]");
          all.forEach(function (o) {
            var id = String(o && (o.trackingId || o.id) || "");
            if (id && wiped.indexOf(id) === -1) wiped.push(id);
          });
          localStorage.setItem("em_admin_wiped_ids", JSON.stringify(wiped));
          localStorage.setItem("en_orders", "[]");
          localStorage.setItem("em_orders", "[]");
          localStorage.setItem("em_return_requests", "[]");
          Promise.all([
            fetch(FB + "/sync/en_orders.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
            fetch(FB + "/sync/em_orders.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
            fetch(FB + "/sync/em_return_requests.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
            fetch(FB + "/orders.json", { method: "DELETE" })
          ]).then(function () {
            alert("✅ सभी पुराने से पुराने ऑर्डर्स हमेशा के लिए साफ़ हो गए!");
            location.reload();
          });
        };
      }
    });
  }
  setTimeout(setupDeleteExact, 800);
  setTimeout(setupDeleteExact, 2500);
})();
/* EXPRESS MART 100% EXACT SYSTEM - PART 2 OF 4 (CUSTOM OFFER + WELCOME POSTER) */
(function () {
  if (location.href.indexOf("admin") === -1) return;
  var FB = window.EM_MINI.FB;

  function setupOfferExact() {
    var sec4 = document.getElementById("sec4");
    if (sec4 && !document.getElementById("em-pro-offers")) {
      var d = document.createElement("div");
      d.id = "em-pro-offers";
      d.innerHTML =
        "<div class='card' style='border:2px dashed #e91e63;margin-bottom:12px;'>" +
        "<h3 style='color:#d81b60;margin-top:0;'>🔥 स्पेशल धमाका ऑफर (कस्टम आइटम व रेट)</h3>" +
        "<input id='em-of-title' value='🔥 ₹9 चीनी धमाका' placeholder='ऑफर हेडिंग' style='width:100%;margin-bottom:6px;'>" +
        "<input id='em-of-item' value='1Kg चीनी (₹9 ऑफर)' placeholder='सामान का नाम (चीनी की जगह कुछ भी लिखें)' style='width:100%;margin-bottom:6px;'>" +
        "<div style='display:flex;gap:6px;margin-bottom:8px;'>" +
        "<input id='em-of-price' value='9' placeholder='Offer रेट ₹' style='width:50%;'>" +
        "<input id='em-of-min' value='599' placeholder='कम से कम ऑर्डर ₹' style='width:50%;'></div>" +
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
        localStorage.setItem("en_loss_leader", s);
        fetch(FB + "/sync/en_loss_leader.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () { alert("✅ स्पेशल ऑफर सेव व चालू हो गया!"); });
      };
      document.getElementById("em-of-off").onclick = function () {
        var s = JSON.stringify({ enabled: false });
        localStorage.setItem("en_loss_leader", s);
        fetch(FB + "/sync/en_loss_leader.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () { alert("⛔ बंद!"); });
      };
      document.getElementById("em-ps-on").onclick = function () {
        var f = document.getElementById("em-ps-f").files[0];
        if (!f) return alert("पहले फोटो चुनें!");
        var r = new FileReader();
        r.onload = function (ev) {
          var s = JSON.stringify({ posterActive: true, posterImg: ev.target.result });
          localStorage.setItem("em_offer_cfg", s);
          fetch(FB + "/sync/em_offer_cfg.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () { alert("✅ Poster Live!"); });
        };
        r.readAsDataURL(f);
      };
      document.getElementById("em-ps-off").onclick = function () {
        var s = JSON.stringify({ posterActive: false });
        localStorage.setItem("em_offer_cfg", s);
        fetch(FB + "/sync/em_offer_cfg.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () { alert("⛔ बंद!"); });
      };
    }
  }
  setTimeout(setupOfferExact, 900);
  setTimeout(setupOfferExact, 2600);
})();
/* EXPRESS MART 100% EXACT SYSTEM - PART 3 OF 4 (INVOICE + RETURN ASSIGN + SYNC) */
(function () {
  if (location.href.indexOf("admin") === -1) return;
  var FB = window.EM_MINI.FB;

  // 1. Admin me Assign dabate hi /sync/en_orders.json me "Assigned" bhejna (taaki delivery.html ke Assigned tab me aaye)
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

  // 2. Serial Number Invoice + Return Box
  function setupInvoiceAndReturn() {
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
            "<button onclick=\"window.emExactRetAssign('" + rid + "')\" style='background:#2e7d32;color:#fff;border:none;padding:5px 10px;border-radius:4px;font-weight:bold;'>✅ Approve & Assign</button></div></div>";
        }).join("");
      }
    }).catch(function () {});
  }
  setTimeout(setupInvoiceAndReturn, 1000);
  setTimeout(setupInvoiceAndReturn, 3000);

        window.emExactRetAssign = async function (rid) {
    var boys = JSON.parse(localStorage.getItem("em_delivery_boys") || "[]");
    var sel = document.getElementById("sel-ret-" + rid);
    var rider = boys[sel ? Number(sel.value) : 0] || boys[0] || {};
    var target = null;

    try {
      var rOrd = await fetch(FB + "/sync/em_orders.json?t=" + Date.now());
      var dOrd = await rOrd.json();
      var arr = (dOrd && dOrd.val) ? JSON.parse(dOrd.val) : JSON.parse(localStorage.getItem("em_orders") || "[]");
      if (!Array.isArray(arr)) arr = [];

      arr.forEach(function (o) {
        if (String(o.trackingId || o.id) === String(rid)) {
          o.status = "Return Approved & Assigned";
          o.agentPhone = rider.phone || "";
          o.agentName = rider.name || "";
          target = o;
        }
      });

      var s = JSON.stringify(arr);
      localStorage.setItem("em_orders", s);
      await fetch(FB + "/sync/em_orders.json", { method: "PUT", body: JSON.stringify({ val: s }) });
      await fetch(FB + "/sync/en_orders.json", { method: "PUT", body: JSON.stringify({ val: s }) });

      var rRet = await fetch(FB + "/sync/em_return_requests.json?t=" + Date.now());
      var dRet = await rRet.json();
      var rList = (dRet && dRet.val) ? JSON.parse(dRet.val) : JSON.parse(localStorage.getItem("em_return_requests") || "[]");
      if (!Array.isArray(rList)) rList = [];
      rList = rList.filter(function (r) { return String(r.trackingId || r.orderId || r.id) !== String(rid); });
      var src = target || { trackingId: rid, orderId: rid, customer: "Customer", phone: "", address: "" };
      rList.unshift({
        trackingId: rid, orderId: rid, customer: src.customer || "Customer",
        phone: src.phone || "", address: src.address || "",
        status: "Return Approved & Assigned", agentPhone: rider.phone || "", agentName: rider.name || ""
      });
      var rs = JSON.stringify(rList);
      localStorage.setItem("em_return_requests", rs);
      await fetch(FB + "/sync/em_return_requests.json", { method: "PUT", body: JSON.stringify({ val: rs }) });
      if (typeof window.loadAdminOrders === "function") window.loadAdminOrders();
      alert("✅ Return Approve होकर " + (rider.name || "Rider") + " को Assign हो गया!");
    } catch (e) {
      alert("⚠️ नेटवर्क धीमा है, कृपया दोबारा प्रयास करें।");
    }
  };
})();
/* EXPRESS MART 100% EXACT SYSTEM - PART 4 OF 4 (ZERO-HANG DELIVERY WHATSAPP) */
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
          ? "नमस्ते! *Express Mart* में आपका स्वागत है। 🙏\n\n👤 *ग्राहक का नाम:* " + cname + "\n🆔 *रिटर्न ID:* " + tid + "\n📍 *पता:* " + addr + "\n\n🛵 *डिलीवरी पार्टनर:* " + riderName + "\n🔄 आपका *Return Pickup* अप्रूव हो गया है और हमारा राइडर सामान लेने आ रहा है। कृपया पैकेट तैयार रखें।"
          : "नमस्ते! *Express Mart* में आपका स्वागत है। 🙏\n\n👤 *ग्राहक का नाम:* " + cname + "\n🆔 *ऑर्डर ID:* " + tid + "\n📍 *पता:* " + addr + "\n💰 *कुल राशि:* ₹" + amt + "\n\n🛵 *डिलीवरी पार्टनर:* " + riderName + "\n🚚 आपका ऑर्डर *Out for Delivery* हो गया है और जल्द ही आपके पते पर पहुँच रहा है।\n⚡ *24 Hours Fast Delivery* • *100% Open-Box Delivery* उपलब्ध है।";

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

/* 100% UNBREAKABLE INBOX ORDER + NTFY BELL + ADMIN AUTO-PICKUP */
(function () {
  var FB = window.EM_MINI.FB;
  var P = window.EM_MINI.P;
  var NTFY = P + "ntfy." + "sh/em_orders_273413";
  var sentMap = {};

  function ringBell(text) {
    try {
      fetch(NTFY, {
        method: "POST",
        keepalive: true,
        headers: { "Title": "Express Mart Order", "Priority": "5", "Tags": "bell" },
        body: text
      }).catch(function () {});
    } catch (e) {}
    if (navigator.sendBeacon) {
      try { navigator.sendBeacon(NTFY, text); } catch (e) {}
    }
  }

  if (location.href.indexOf("admin") === -1 && location.href.indexOf("delivery") === -1) {
    setInterval(function () {
      try {
        var txt = document.body.innerText || "";
        if (txt.indexOf("Order Confirmed") === -1) return;
        var m = txt.match(/Order ID:\s*(EM-\d+)/i) || txt.match(/(EM-\d+)/);
        if (!m || !m[1] || sentMap[m[1]]) return;
        var oid = m[1];
        sentMap[oid] = true;

        var cname = (txt.match(/ग्राहक:\s*([^\n]+)/) || ["", "Customer"])[1].trim();
        var phone = (txt.match(/मोबाइल:\s*(\d{10})/) || ["", ""])[1].trim();
        var addr = (txt.match(/पता:\s*([^\n]+)/) || ["", "Kauriram (273413)"])[1].trim();
        var pay = (txt.match(/पेमेंट:\s*([^\n]+)/) || ["", "COD"])[1].trim();
        var amt = (txt.match(/कुल देय राशि:\s*₹?(\d+)/) || ["", "0"])[1].trim();
        var itemMatch = txt.match(/सामान की सूची:\s*([\s\S]*?)कुल देय/);
        var item = itemMatch ? itemMatch[1].replace(/\n+/g, ", ").trim() : "Express Mart Order";

        var orderObj = {
          trackingId: oid, id: oid, customer: cname, customerName: cname,
          phone: phone, address: addr, paymentMode: pay, payMode: pay,
          total: Number(amt) || amt, amount: Number(amt) || amt,
          item: item, status: "Packed & Ready", date: new Date().toLocaleString()
        };

        ringBell("🔔 नया ऑर्डर (" + oid + ") | Rs." + amt + " | " + cname + " (" + phone + ")");
        fetch(FB + "/inbox_orders/" + oid + ".json", {
          method: "PUT",
          keepalive: true,
          body: JSON.stringify(orderObj)
        }).catch(function () {});
      } catch (e) {}
    }, 400);
  }

  if (location.href.indexOf("admin") !== -1) {
    setInterval(function () {
      var rb = document.getElementById("em-admin-returns");
      if (rb) rb.style.display = "none";

      fetch(FB + "/inbox_orders.json?t=" + Date.now()).then(function (r) { return r.json(); }).then(function (box) {
        if (!box || typeof box !== "object") return;
        var keys = Object.keys(box);
        if (!keys.length) return;

        fetch(FB + "/sync/em_orders.json?t=" + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
          var cur = (d && d.val) ? JSON.parse(d.val) : [];
          if (!Array.isArray(cur)) cur = [];
          var changed = false;

          keys.forEach(function (oid) {
            var o = box[oid];
            if (o && !cur.some(function (x) { return String(x.trackingId || x.id) === oid; })) {
              cur.unshift(o);
              changed = true;
            }
            fetch(FB + "/inbox_orders/" + oid + ".json", { method: "DELETE" }).catch(function () {});
          });

          if (changed) {
            var s = JSON.stringify(cur);
            localStorage.setItem("em_orders", s);
            localStorage.setItem("en_orders", s);
            Promise.all([
              fetch(FB + "/sync/em_orders.json", { method: "PUT", body: JSON.stringify({ val: s }) }),
              fetch(FB + "/sync/en_orders.json", { method: "PUT", body: JSON.stringify({ val: s }) })
            ]).then(function () {
              if (typeof window.loadAdminOrders === "function") window.loadAdminOrders();
            });
          }
        });
      }).catch(function () {});
    }, 2500);
  }
})();
/* 3x5 INCH EXTRA-BOLD THERMAL LABEL (SINGLE PAGE) */
(function () {
  if (location.href.indexOf("admin") === -1) return;
  var S = String.fromCharCode(47, 47);
  var P = "ht" + "tps:" + S;

  function make3x5Label() {
    document.querySelectorAll("button").forEach(function (btn) {
      if ((btn.innerText || "").indexOf("2x6 Label") === -1 || btn.dataset.em35) return;
      btn.dataset.em35 = "1";
      btn.innerText = "🖨️ 3x5 Bold Label";
      var card = btn.parentElement && btn.parentElement.parentElement;
      var tid = (card && card.innerText.match(/EM-\d+/) || [""])[0];

      btn.onclick = function (e) {
        e.preventDefault();
        e.stopImmediatePropagation();
        var all = JSON.parse(localStorage.getItem("em_orders") || "[]")
          .concat(JSON.parse(localStorage.getItem("en_orders") || "[]"));
        var o = all.find(function (x) { return (x.trackingId || x.id) === tid; }) || {};
        var qr = P + "api.qrserver." + "com/v1/create-qr-code/?size=160x160&data=" + encodeURIComponent(tid);
        var w = window.open("", "_blank");
        w.document.write(
          "<html><head><style>" +
          "@page{size:3in 5in;margin:0}" +
          "body{margin:0;padding:6px;width:2.85in;font-family:Arial,sans-serif;color:#000;font-weight:900}" +
          ".box{border:3px solid #000;padding:8px;box-sizing:border-box;page-break-inside:avoid}" +
          ".hd{text-align:center;font-size:20px;border-bottom:3px solid #000;padding-bottom:4px;letter-spacing:1px}" +
          ".sub{text-align:center;font-size:11px;margin:4px 0;border-bottom:2px solid #000;padding-bottom:4px}" +
          ".row{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #000;padding:6px 0}" +
          ".cod{font-size:18px;border:2px solid #000;padding:4px 6px;display:inline-block;margin-top:4px}" +
          ".sec{border-bottom:2px solid #000;padding:6px 0;font-size:13px;line-height:1.35}" +
          ".ft{text-align:center;font-size:11px;padding-top:5px}" +
          "</style></head><body><div class='box'>" +
          "<div class='hd'>EXPRESS MART</div>" +
          "<div class='sub'>⚡ 24 HOURS DELIVERY • 100% OPEN-BOX</div>" +
          "<div class='row'><div><div style='font-size:15px'>AWB: " + tid + "</div>" +
          "<div class='cod'>" + String(o.payMode || "COD").toUpperCase() + " ₹" + (o.total || 0) + "</div></div>" +
          "<img src='" + qr + "' style='width:86px;height:86px;border:2px solid #000'></div>" +
          "<div class='sec'>DELIVER TO:<br><span style='font-size:15px'>" + (o.customer || "Customer") + "</span><br>" +
          (o.address || "Kauriram, Gorakhpur (273413)") + "</div>" +
          "<div class='sec'>ITEM:<br>" + (o.item || "Express Mart Parcel") + "</div>" +
          "<div class='ft'>RETURN: EXPRESS MART, KAURIRAM (273413)</div>" +
          "</div></body></html>"
        );
                w.document.close();
        var done = false;
        function goPrint() { if (!done) { done = true; w.print(); } }
        var qImg = w.document.querySelector("img");
        if (qImg) qImg.onload = goPrint;
        setTimeout(goPrint, 1800);

      };
    });
  }
  setTimeout(make3x5Label, 1100);
  setTimeout(make3x5Label, 3000);
})();
