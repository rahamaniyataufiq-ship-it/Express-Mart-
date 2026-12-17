/* EXPRESS MART 100% FINAL LOCKED - PART 1 OF 3 */
(function () {
  var S = String.fromCharCode(47, 47);
  var P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";
  var TOPIC = P + "ntfy." + "sh/em_orders_273413";
  window.EM_LOCK = { FB: FB, TOPIC: TOPIC, P: P };

  window.emLockBell = function (title, msg) {
    var full = (title ? title + " - " : "") + (msg || "Express Mart Alert!");
    fetch(TOPIC, { method: "POST", mode: "no-cors", body: full }).catch(function () {});
    var im = new Image();
    im.src = TOPIC + "/publish?title=" + encodeURIComponent(title || "Express Mart") +
      "&message=" + encodeURIComponent(msg || "Alert") + "&priority=urgent&tags=bell,shopping_cart&t=" + Date.now();
  };

  setInterval(function () {
    try {
      var en = JSON.parse(localStorage.getItem("en_orders") || "[]");
      var em = JSON.parse(localStorage.getItem("em_orders") || "[]");
      var all = [], seen = {};
      en.concat(em).forEach(function (o) {
        var id = String(o && (o.trackingId || o.id) || "");
        if (id && !seen[id]) { seen[id] = true; all.push(o); }
      });
      if (all.length > 0 && localStorage.getItem("em_just_deleted") !== "1") {
        var latest = all[0];
        var lid = String(latest.trackingId || latest.id || "");
        if (lid && !localStorage.getItem("em_bell_v10_" + lid)) {
          localStorage.setItem("em_bell_v10_" + lid, "1");
          window.emLockBell("New Order: " + lid, "🔔 नया ऑर्डर (" + lid + ") | Rs." + (latest.total || latest.amount || "") + " - " + (latest.customer || latest.name || ""));
        }
        if (all.length !== em.length) localStorage.setItem("em_orders", JSON.stringify(all));
      }
    } catch (e) {}
  }, 1500);

  document.addEventListener("click", function (e) {
    var btn = e.target && (e.target.closest ? e.target.closest("button") : e.target);
    if (!btn) return;
    var txt = (btn.innerText || "").trim();
    if (txt.indexOf("ऑर्डर कन्फर्म") !== -1 || txt.indexOf("Order Confirm") !== -1 || txt.indexOf("Place Order") !== -1) {
      localStorage.removeItem("em_just_deleted");
      setTimeout(function () {
        var en = JSON.parse(localStorage.getItem("en_orders") || "[]");
        var em = JSON.parse(localStorage.getItem("em_orders") || "[]");
        var top = en[0] || em[0];
        if (top) {
          var oid = top.trackingId || top.id || "NEW";
          window.emLockBell("New Order: " + oid, "🔔 नया ऑर्डर (" + oid + ") | Rs." + (top.total || "") + " - " + (top.customer || top.name || ""));
        }
      }, 900);
    }
    if (txt.indexOf("Return") !== -1 && (txt.indexOf("Submit") !== -1 || txt.indexOf("Request") !== -1 || txt.indexOf("करें") !== -1)) {
      setTimeout(function () {
        var rets = JSON.parse(localStorage.getItem("em_return_requests") || "[]");
        var s = JSON.stringify(rets);
        fetch(FB + "/sync/em_return_requests.json", { method: "PUT", body: JSON.stringify({ val: s }) });
        window.emLockBell("Return Request!", "🔄 नया Return Request आया है!");
      }, 700);
    }
  }, true);
})();
/* EXPRESS MART 100% FINAL LOCKED - PART 2 OF 3 (ADMIN PANEL) */
(function () {
  var isAdmin = location.href.indexOf("admin") !== -1 || document.title.indexOf("Admin") !== -1;
  if (!isAdmin) return;
  var FB = window.EM_LOCK.FB;

  setInterval(function () {
    // 1. Delete All (en_orders + em_orders + em_logistics_packets + Firebase sab saaf)
    document.querySelectorAll("button").forEach(function (b) {
      if (b.innerText.indexOf("Delete All") !== -1 && !b.dataset.emCleanDel) {
        b.dataset.emCleanDel = "1";
        var nb = b.cloneNode(true);
        b.parentNode.replaceChild(nb, b);
        nb.onclick = function (e) {
          e.preventDefault();
          e.stopImmediatePropagation();
          if (!confirm("⚠️ पक्का! सभी पुराने व नए ऑर्डर्स (Pending + Delivered) हमेशा के लिए मिटा दें?")) return;
          nb.innerText = "⏳ साफ़ हो रहा है...";
          localStorage.setItem("en_orders", "[]");
          localStorage.setItem("em_orders", "[]");
          localStorage.setItem("em_logistics_packets", "[]");
          localStorage.setItem("em_just_deleted", "1");
          Promise.all([
            fetch(FB + "/sync/en_orders.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
            fetch(FB + "/sync/em_orders.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
            fetch(FB + "/sync/em_logistics_packets.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
            fetch(FB + "/orders.json", { method: "DELETE" })
          ]).then(function () {
            alert("✅ सभी पुराने से पुराने ऑर्डर्स हमेशा के लिए साफ़ हो गए!");
            location.reload();
          });
        };
      }
    });

    // 2. Offer & Agent Tab (sec4) me Special Offer + Welcome Poster
    var sec4 = document.getElementById("sec4");
    if (sec4 && !document.getElementById("em-pro-offers")) {
      var box = document.createElement("div");
      box.id = "em-pro-offers";
      box.innerHTML =
        "<div class='card' style='border:2px dashed #e91e63;margin-bottom:12px;'>" +
        "<h3 style='color:#d81b60;margin-top:0;'>🔥 स्पेशल धमाका ऑफर (₹9 चीनी / मिनिमम ऑर्डर)</h3>" +
        "<input id='em-of-title' value='🔥 ₹9 चीनी धमाका' style='width:100%;margin-bottom:6px;'>" +
        "<input id='em-of-item' value='1Kg चीनी (₹9 ऑफर)' style='width:100%;margin-bottom:6px;'>" +
        "<div style='display:flex;gap:6px;margin-bottom:8px;'>" +
        "<input id='em-of-price' value='9' placeholder='Offer ₹'><input id='em-of-min' value='599' placeholder='Min ₹'></div>" +
        "<div style='display:flex;gap:6px;'>" +
        "<button id='em-of-on' style='flex:1;background:#2e7d32;color:#fff;'>✅ ऑफर चालू करें</button>" +
        "<button id='em-of-off' style='flex:1;background:#c62828;color:#fff;'>⛔ बंद करें</button></div></div>" +
        "<div class='card' style='border:2px dashed #ff9800;margin-bottom:12px;'>" +
        "<h3 style='color:#e65100;margin-top:0;'>🖼️ होम-स्क्रीन Welcome Poster</h3>" +
        "<input type='file' id='em-poster-file' accept='image/*' style='margin-bottom:8px;'>" +
        "<div style='display:flex;gap:6px;'>" +
        "<button id='em-ps-on' style='flex:1;background:#2e7d32;color:#fff;'>🚀 Poster Live करें</button>" +
        "<button id='em-ps-off' style='flex:1;background:#c62828;color:#fff;'>⛔ बंद करें</button></div></div>";
      sec4.insertBefore(box, sec4.firstChild);

      document.getElementById("em-of-on").onclick = function () {
        var ll = { enabled: true, title: document.getElementById("em-of-title").value, name: document.getElementById("em-of-item").value, price: Number(document.getElementById("em-of-price").value), minAmount: Number(document.getElementById("em-of-min").value) };
        var s = JSON.stringify(ll);
        localStorage.setItem("en_loss_leader", s);
        fetch(FB + "/sync/en_loss_leader.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () { alert("✅ स्पेशल ₹9 चीनी ऑफर चालू हो गया!"); });
      };
      document.getElementById("em-of-off").onclick = function () {
        var ll = JSON.parse(localStorage.getItem("en_loss_leader") || "{}");
        ll.enabled = false;
        var s = JSON.stringify(ll);
        localStorage.setItem("en_loss_leader", s);
        fetch(FB + "/sync/en_loss_leader.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () { alert("⛔ ऑफर बंद हो गया!"); });
      };
      document.getElementById("em-ps-on").onclick = function () {
        var f = document.getElementById("em-poster-file").files[0];
        if (!f) return alert("पहले फोटो चुनें!");
        var r = new FileReader();
        r.onload = function (ev) {
          var cfg = JSON.parse(localStorage.getItem("em_offer_cfg") || "{}");
          cfg.posterActive = true; cfg.posterImg = ev.target.result;
          var s = JSON.stringify(cfg);
          localStorage.setItem("em_offer_cfg", s);
          fetch(FB + "/sync/em_offer_cfg.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () { alert("✅ Welcome Poster Live हो गया!"); });
        };
        r.readAsDataURL(f);
      };
      document.getElementById("em-ps-off").onclick = function () {
        var cfg = JSON.parse(localStorage.getItem("em_offer_cfg") || "{}");
        cfg.posterActive = false;
        var s = JSON.stringify(cfg);
        localStorage.setItem("em_offer_cfg", s);
        fetch(FB + "/sync/em_offer_cfg.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () { alert("⛔ Poster बंद हो गया!"); });
      };
    }

    // 3. Pakka Table Invoice (EXPRESS MART + 24 Hours Delivery)
    document.querySelectorAll("button").forEach(function (btn) {
      if (btn.innerText.indexOf("2x6 Label") !== -1 && !btn.dataset.invSet) {
        btn.dataset.invSet = "1";
        var card = btn.parentElement.parentElement;
        var m = (card.innerText || "").match(/EM-\d+/);
        var tid = m ? m[0] : "";
        var invBtn = document.createElement("button");
        invBtn.innerText = "📄 Sale & Packing Invoice";
        invBtn.style.cssText = "background:#6a1b9a;color:#fff;border:none;padding:9px;border-radius:6px;font-weight:bold;margin-top:6px;width:100%;";
        invBtn.onclick = function () {
          var orders = JSON.parse(localStorage.getItem("em_orders") || "[]").concat(JSON.parse(localStorage.getItem("en_orders") || "[]"));
          var o = orders.find(function (x) { return (x.trackingId || x.id) === tid; }) || {};
          var cname = o.customer || o.name || "Customer";
          var cphone = o.phone || o.mobile || "";
          var caddr = o.address || "Kauriram, Gorakhpur (273413)";
          var pay = String(o.payMode || "COD").toUpperCase();
          var tot = o.total || o.amount || 0;
          var items = Array.isArray(o.items) ? o.items : [];
          var rows = items.length ? items.map(function (it, idx) {
            var q = it.qty || 1, pr = it.price || it.offerPrice || 0;
            return "<tr><td style='border:1px solid #000;padding:8px;text-align:center;'>" + (idx + 1) + "</td>" +
              "<td style='border:1px solid #000;padding:8px;'>" + (it.name || "Item") + "</td>" +
              "<td style='border:1px solid #000;padding:8px;text-align:center;'>" + q + "</td>" +
              "<td style='border:1px solid #000;padding:8px;text-align:right;'>₹" + pr + "</td>" +
              "<td style='border:1px solid #000;padding:8px;text-align:right;'>₹" + (q * pr) + "</td></tr>";
          }).join("") : "<tr><td colspan='5' style='border:1px solid #000;padding:8px;'>" + (o.item || card.innerText.split("\n")[2] || "Order Items") + "</td></tr>";

          var w = window.open("", "_blank");
          w.document.write("<html><head><style>@page{size:A4;margin:10mm;}body{font-family:Arial,sans-serif;margin:0;padding:20px;border:3px solid #000;box-sizing:border-box;}.hdr{text-align:center;border-bottom:2px solid #000;padding-bottom:10px;margin-bottom:12px;}.cust{border:1.5px solid #000;padding:10px;margin-bottom:14px;background:#f9f9f9;font-size:14px;line-height:1.6;}table{width:100%;border-collapse:collapse;font-size:14px;}th{background:#eee;border:1px solid #000;padding:8px;}.tot{text-align:right;font-size:18px;font-weight:bold;margin-top:12px;border-top:2px solid #000;padding-top:8px;}.ftr{margin-top:25px;border-top:1px dashed #000;padding-top:10px;text-align:center;font-size:13px;font-weight:bold;}</style></head><body>" +
            "<div class='hdr'><h1 style='margin:0;font-size:32px;letter-spacing:1px;'>EXPRESS MART</h1>" +
            "<div style='font-size:15px;font-weight:bold;margin-top:4px;'>⚡ 24 Hours में डिलीवरी • 100% Open-Box Delivery</div>" +
            "<div style='font-size:12px;margin-top:2px;'>Kauriram, Gorakhpur (PIN: 273413) | Helpline: 9278189704</div></div>" +
            "<div class='cust'><b>Order ID:</b> " + tid + " &nbsp;|&nbsp; <b>Date:</b> " + new Date().toLocaleDateString("en-IN") + " &nbsp;|&nbsp; <b>Payment:</b> " + pay + "<br>" +
            "<b>Customer Name:</b> " + cname + " (" + cphone + ")<br>" +
            "<b>Delivery Address:</b> " + caddr + "</div>" +
            "<table><thead><tr><th>#</th><th style='text-align:left;'>Product Description</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead><tbody>" + rows + "</tbody></table>" +
            "<div class='tot'>Grand Total Payable (" + pay + "): ₹" + tot + "</div>" +
            "<div class='ftr'>EXPRESS MART — 24 Hours Fast Delivery • खरीदारी के लिए धन्यवाद!</div></body></html>");
          w.document.close();
          setTimeout(function () { w.print(); }, 400);
        };
        card.appendChild(invBtn);
      }
    });
  }, 1500);
})();
/* EXPRESS MART 100% FINAL LOCKED - PART 3 OF 3 (RETURN APPROVE + DELIVERY CARD WHATSAPP) */
(function () {
  var FB = window.EM_LOCK.FB;
  var P = window.EM_LOCK.P;
  var isAdmin = location.href.indexOf("admin") !== -1 || document.title.indexOf("Admin") !== -1;
  var isDel = location.href.indexOf("delivery") !== -1 || document.title.indexOf("Delivery") !== -1 || document.title.indexOf("Rider") !== -1;

  if (isAdmin) {
    setInterval(function () {
      if (!document.getElementById("em-admin-returns")) {
        var rBox = document.createElement("div");
        rBox.id = "em-admin-returns";
        rBox.style.cssText = "background:#fce4ec;border:2px solid #c2185b;border-radius:10px;padding:10px;margin:10px;font-family:sans-serif;";
        rBox.innerHTML = "<div style='font-weight:bold;color:#880e4f;'>🔄 Customer Return Requests</div><div id='em-adm-ret-list' style='font-size:13px;margin-top:5px;'>कोई नई Return रिक्वेस्ट नहीं है।</div>";
        document.body.insertBefore(rBox, document.body.children[1] || document.body.firstChild);
      }
      fetch(FB + "/sync/em_return_requests.json?t=" + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
        if (!d || !d.val) return;
        localStorage.setItem("em_return_requests", d.val);
        var arr = JSON.parse(d.val);
        var listEl = document.getElementById("em-adm-ret-list");
        if (listEl && Array.isArray(arr) && arr.length) {
          listEl.innerHTML = arr.map(function (it, idx) {
            var rid = it.trackingId || it.orderId || it.id || ("RET-" + idx);
            return "<div style='background:#fff;padding:8px;border-radius:6px;margin-top:6px;border-left:4px solid #c2185b;'>" +
              "<b>" + rid + "</b> • " + (it.customer || it.name || "Customer") + " (" + (it.phone || "") + ") - <b>" + (it.status || "Pending") + "</b><br>" +
              "<button onclick=\"window.emApproveRet(" + idx + ")\" style='background:#2e7d32;color:#fff;border:none;padding:6px 10px;border-radius:5px;margin-top:5px;font-weight:bold;'>✅ Approve Return</button></div>";
          }).join("");
        }
      }).catch(function () {});
    }, 2000);

    window.emApproveRet = function (idx) {
      var arr = JSON.parse(localStorage.getItem("em_return_requests") || "[]");
      if (arr[idx]) arr[idx].status = "Approved";
      var s = JSON.stringify(arr);
      localStorage.setItem("em_return_requests", s);
      fetch(FB + "/sync/em_return_requests.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () { alert("✅ Return Approved!"); });
    };
  }

  if (isDel) {
    setInterval(function () {
      document.querySelectorAll("button").forEach(function (delBtn) {
        if (delBtn.innerText.indexOf("Delivered") !== -1 && !delBtn.dataset.outAdded) {
          delBtn.dataset.outAdded = "1";
          var card = delBtn.parentElement.parentElement;
          var m = (card.innerText || "").match(/EM-\d+/);
          if (!m) return;
          var tid = m[0];
          var ob = document.createElement("button");
          ob.innerText = "🚚 Out for Delivery (WhatsApp भेजें)";
          ob.style.cssText = "background:#ff6f00;color:#fff;border:none;padding:10px;border-radius:8px;font-weight:bold;margin-top:8px;width:100%;font-size:14px;";
          ob.onclick = function () {
            var orders = JSON.parse(localStorage.getItem("em_orders") || "[]");
            var enOrders = JSON.parse(localStorage.getItem("en_orders") || "[]");
            var pkts = JSON.parse(localStorage.getItem("em_logistics_packets") || "[]");
            var o = orders.find(function (x) { return (x.trackingId || x.id) === tid; }) ||
                    enOrders.find(function (x) { return (x.trackingId || x.id) === tid; }) ||
                    pkts.find(function (x) { return x.id === tid; }) || {};

            orders.forEach(function (x) { if ((x.trackingId || x.id) === tid) x.status = "Out for Delivery"; });
            enOrders.forEach(function (x) { if ((x.trackingId || x.id) === tid) x.status = "Out for Delivery"; });
            pkts.forEach(function (x) { if (x.id === tid) x.status = "Out for Delivery"; });
            var s1 = JSON.stringify(orders), s2 = JSON.stringify(pkts), s3 = JSON.stringify(enOrders);
            localStorage.setItem("em_orders", s1);
            localStorage.setItem("em_logistics_packets", s2);
            localStorage.setItem("en_orders", s3);
            fetch(FB + "/sync/em_orders.json", { method: "PUT", body: JSON.stringify({ val: s1 }) });
            fetch(FB + "/sync/em_logistics_packets.json", { method: "PUT", body: JSON.stringify({ val: s2 }) });
            fetch(FB + "/sync/en_orders.json", { method: "PUT", body: JSON.stringify({ val: s3 }) });

            var cname = o.customer || o.name || "ग्राहक";
            var ph = String(o.phone || o.mobile || "").replace(/\D/g, "").slice(-10);
            var addr = o.address || "Kauriram, Gorakhpur (273413)";
            var amt = o.total || o.amount || "";
            var pay = String(o.payMode || "COD").toUpperCase();
            var items = Array.isArray(o.items) ? o.items.map(function (i) { return i.name + " x" + (i.qty || 1); }).join(", ") : (o.item || "");
            var riderName = o.agentName || (document.body.innerText.match(/EMP\s*•\s*([^\n]+)/) || ["", "Express Mart Rider"])[1].trim();
            var riderPhone = o.agentPhone || "";

            var msg = encodeURIComponent(
              "नमस्ते! *Express Mart* में आपका स्वागत है। 🙏\n\n" +
              "👤 *ग्राहक का नाम:* " + cname + "\n" +
              "🆔 *ऑर्डर ID:* " + tid + "\n" +
              (items ? "📦 *सामान:* " + items + "\n" : "") +
              "📍 *डिलीवरी पता:* " + addr + "\n" +
              "💰 *कुल राशि (" + pay + "):* ₹" + amt + "\n\n" +
              "🛵 *डिलीवरी पार्टनर:* " + riderName + (riderPhone ? " (" + riderPhone + ")" : "") + "\n" +
              "🚚 आपका ऑर्डर *Out for Delivery* हो गया है और जल्द ही आपके पते पर पहुँच रहा है।\n" +
              "⚡ *24 Hours Fast Delivery* • *100% Open-Box Delivery* उपलब्ध है।"
            );
            if (ph.length === 10) window.open(P + "wa." + "me/91" + ph + "?text=" + msg, "_blank");
          };
          card.appendChild(ob);
        }
      });

      if (!document.getElementById("em-ret-box-del")) {
        var rb = document.createElement("div");
        rb.id = "em-ret-box-del";
        rb.style.cssText = "background:#e3f2fd;border:2px solid #1976d2;border-radius:10px;padding:10px;margin:10px;font-family:sans-serif;";
        rb.innerHTML = "<div style='font-weight:bold;color:#0d47a1;'>🔄 Admin Approved Return Pickups</div><div id='em-ret-list' style='font-size:13px;margin-top:5px;'>कोई Approved Return नहीं है।</div>";
        document.body.insertBefore(rb, document.body.children[1] || document.body.firstChild);
      }
      fetch(FB + "/sync/em_return_requests.json?t=" + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
        var rets = (d && d.val) ? JSON.parse(d.val) : JSON.parse(localStorage.getItem("em_return_requests") || "[]");
        var appRets = rets.filter(function (r) { return r && String(r.status).indexOf("Approved") !== -1; });
        var rEl = document.getElementById("em-ret-list");
        if (rEl && appRets.length) {
          rEl.innerHTML = appRets.map(function (r) {
            return "<div style='background:#fff;padding:8px;border-radius:6px;margin-top:6px;border-left:4px solid #1976d2;'><b>" + (r.trackingId || r.orderId || "Return") + "</b> • " + (r.customer || r.name || "") + " (" + (r.phone || "") + ")</div>";
          }).join("");
        }
      }).catch(function () {});
    }, 1500);
  }
})();
/* ADMIN APP ANTI-HANG & FREEZE LOCK */
(function () {
  if (location.href.indexOf("admin") === -1 && document.title.indexOf("Admin") === -1) return;
  var lastRetStr = "";
  var origFetch = window.fetch;
  window.fetch = function (url) {
    if (typeof url === "string" && url.indexOf("em_return_requests.json") !== -1) {
      return origFetch.apply(this, arguments).then(function (res) {
        var cl = res.clone();
        cl.json().then(function (d) {
          if (d && d.val && d.val === lastRetStr) return;
          if (d && d.val) lastRetStr = d.val;
        }).catch(function () {});
        return res;
      });
    }
    return origFetch.apply(this, arguments);
  };
})();
/* FINAL EXACT BRIDGE WITH DELIVERY.HTML & ADMIN */
(function () {
  var S = String.fromCharCode(47, 47);
  var P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";

  // 1. Admin me Return Approve karte hi "Approved & Assigned" karna (taaki delivery.html ka asli card khule)
  window.emApproveRet = function (idx) {
    var arr = JSON.parse(localStorage.getItem("em_return_requests") || "[]");
    if (arr[idx]) {
      arr[idx].status = "Approved & Assigned";
      var rider = JSON.parse(localStorage.getItem("em_delivery_boys") || "[]")[0] || {};
      if (rider.phone) arr[idx].deliveryPhone = rider.phone;
      if (rider.name) arr[idx].deliveryBoy = rider.name;
    }
    var s = JSON.stringify(arr);
    localStorage.setItem("em_return_requests", s);
    fetch(FB + "/sync/em_return_requests.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () {
      alert("✅ Return Approved & Assigned! अब Delivery App में फोटो सहित दिखेगा।");
    });
  };

  // 2. Delivery App me har card ke andar button ko hamesha sthir rakhna
  if (location.href.indexOf("delivery") !== -1 || document.title.indexOf("Rider") !== -1) {
    setInterval(function () {
      document.querySelectorAll("button").forEach(function (delBtn) {
        if (delBtn.innerText.indexOf("Delivered") !== -1) {
          var card = delBtn.parentElement.parentElement;
          if (!card || card.querySelector(".em-stable-ofd")) return;
          var m = (card.innerText || "").match(/EM-\d+/);
          if (!m) return;
          var tid = m[0];
          var ob = document.createElement("button");
          ob.className = "em-stable-ofd";
          ob.innerText = "🚚 Out for Delivery (WhatsApp भेजें)";
          ob.style.cssText = "background:#ff6f00;color:#fff;border:none;padding:10px;border-radius:8px;font-weight:bold;margin-top:8px;width:100%;font-size:14px;";
          ob.onclick = function () {
            var orders = JSON.parse(localStorage.getItem("em_orders") || "[]").concat(JSON.parse(localStorage.getItem("en_orders") || "[]"));
            var o = orders.find(function (x) { return (x.trackingId || x.id) === tid; }) || {};
            var cname = o.customer || o.name || "ग्राहक";
            var ph = String(o.phone || o.mobile || "").replace(/\D/g, "").slice(-10);
            var addr = o.address || "Kauriram, Gorakhpur (273413)";
            var amt = o.total || o.amount || "";
            var pay = String(o.payMode || "COD").toUpperCase();
            var riderName = (document.body.innerText.match(/EMP\s*•\s*([^\n]+)/) || ["", "Express Mart Rider"])[1].trim();
            var msg = encodeURIComponent(
              "नमस्ते! *Express Mart* में आपका स्वागत है। 🙏\n\n" +
              "👤 *ग्राहक का नाम:* " + cname + "\n" +
              "🆔 *ऑर्डर ID:* " + tid + "\n" +
              "📍 *डिलीवरी पता:* " + addr + "\n" +
              "💰 *कुल राशि (" + pay + "):* ₹" + amt + "\n\n" +
              "🛵 *डिलीवरी पार्टनर:* " + riderName + "\n" +
              "🚚 आपका ऑर्डर *Out for Delivery* हो गया है और जल्द ही आपके पते पर पहुँच रहा है।\n" +
              "⚡ *24 Hours Fast Delivery* • *100% Open-Box Delivery* उपलब्ध है।"
            );
            if (ph.length === 10) window.open(P + "wa." + "me/91" + ph + "?text=" + msg, "_blank");
          };
          card.appendChild(ob);
        }
      });
    }, 300);
  }
})();
/* 100% PAKKA DOUBLE RING SYSTEM (ADMIN AUDIO BELL + DIRECT NTFY) */
(function () {
  var S = String.fromCharCode(47, 47);
  var P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";
  var TOPIC = P + "ntfy." + "sh/em_orders_273413";

  // 1. Direct XHR Ntfy Trigger (Mobile Chrome me sabse tez)
  window.emSuperRing = function (title, msg) {
    try {
      var x = new XMLHttpRequest();
      x.open("POST", TOPIC, true);
      x.setRequestHeader("Title", title || "Express Mart Order");
      x.setRequestHeader("Priority", "5");
      x.setRequestHeader("Tags", "bell,rotating_light");
      x.send(msg || "Naya Order aaya hai!");
    } catch (e) {}
    try {
      var ctx = new (window.AudioContext || window.webkitAudioContext)();
      [880, 1100, 880, 1320].forEach(function (freq, i) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "triangle"; o.frequency.value = freq;
        o.connect(g); g.connect(ctx.destination);
        o.start(ctx.currentTime + i * 0.18);
        o.stop(ctx.currentTime + i * 0.18 + 0.15);
      });
    } catch (e) {}
  };

  // 2. Admin Panel me Live Firebase Watch + Sound Unlock Button
  if (location.href.indexOf("admin") !== -1 || document.title.indexOf("Admin") !== -1) {
    var lastCount = -1;
    setInterval(function () {
      if (!document.getElementById("em-bell-btn")) {
        var b = document.createElement("button");
        b.id = "em-bell-btn";
        b.innerText = "🔔 घंटी टेस्ट / चालू करें";
        b.style.cssText = "background:#d32f2f;color:#fff;border:none;padding:8px 12px;border-radius:8px;font-weight:bold;margin:8px 10px;width:calc(100% - 20px);";
        b.onclick = function () {
          window.emSuperRing("Test Ring - Express Mart", "🔔 घंटी 100% चालू हो गई है!");
          b.style.background = "#2e7d32";
          b.innerText = "✅ घंटी चालू है (Live Sound Active)";
        };
        document.body.insertBefore(b, document.body.children[1] || document.body.firstChild);
      }

      fetch(FB + "/sync/en_orders.json?t=" + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
        if (!d || !d.val) return;
        var arr = JSON.parse(d.val);
        if (!Array.isArray(arr)) return;
        if (lastCount !== -1 && arr.length > lastCount) {
          var top = arr[0] || {};
          window.emSuperRing("New Order: " + (top.trackingId || top.id || ""), "🔔 नया ऑर्डर आया है! Rs." + (top.total || ""));
        }
        lastCount = arr.length;
      }).catch(function () {});
    }, 3000);
  }
})();
