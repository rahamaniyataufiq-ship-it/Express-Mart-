/* STEP 1: NTFY GHANTI & REAL /SYNC/ CONNECTION */
(function () {
  var S = String.fromCharCode(47, 47);
  var P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";
  var TOPIC = P + "ntfy." + "sh/em_orders_273413";
  window.EM_REAL = { FB: FB, TOPIC: TOPIC, P: P };

  window.emRealBell = function (title, msg) {
    var im = new Image();
    im.src = TOPIC + "/publish?title=" + encodeURIComponent(title || "Express Mart") +
      "&message=" + encodeURIComponent(msg || "Naya Update!") + "&priority=urgent&tags=bell,shopping_cart";
  };

  setInterval(function () {
    try {
      var loc = JSON.parse(localStorage.getItem("em_orders") || "[]");
      if (Array.isArray(loc) && loc.length > 0) {
        var o = loc[0];
        var oid = String(o.trackingId || o.id || "");
        if (oid && !localStorage.getItem("em_ring_done_" + oid)) {
          localStorage.setItem("em_ring_done_" + oid, "1");
          window.emRealBell("New Order: " + oid, "🔔 नया ऑर्डर (" + oid + ") | Rs." + (o.total || o.amount || "") + " - " + (o.customer || o.name || ""));
        }
      }
      var rets = JSON.parse(localStorage.getItem("em_return_requests") || "[]");
      if (Array.isArray(rets) && rets.length > 0) {
        var r = rets[0];
        var rid = String(r.trackingId || r.orderId || r.id || "");
        if (rid && !localStorage.getItem("em_ret_ring_" + rid)) {
          localStorage.setItem("em_ret_ring_" + rid, "1");
          window.emRealBell("Return Request: " + rid, "🔄 नया Return Request आया है (" + rid + ")");
        }
      }
    } catch (e) {}
  }, 2000);
})();
/* STEP 2: ADMIN PANEL (DELETE ALL + OFFER + POSTER + PAKKA TABLE INVOICE) */
(function () {
  var isAdmin = location.href.indexOf("admin") !== -1 || document.title.indexOf("Admin") !== -1;
  if (!isAdmin) return;
  var FB = window.EM_REAL.FB;

  setInterval(function () {
    // 1. Delete All (Asli /sync/em_orders.json se saaf)
    document.querySelectorAll("button").forEach(function (b) {
      if (b.innerText.indexOf("Delete All") !== -1 && !b.dataset.ok) {
        b.dataset.ok = "1";
        var nb = b.cloneNode(true);
        b.parentNode.replaceChild(nb, b);
        nb.onclick = function (e) {
          e.preventDefault();
          if (!confirm("⚠️ पक्का! सभी पुराने व नए ऑर्डर्स (Pending + Delivered) हमेशा के लिए मिटा दें?")) return;
          localStorage.setItem("em_orders", "[]");
          fetch(FB + "/sync/em_orders.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }).then(function () {
            if (typeof loadAdminOrders === "function") loadAdminOrders();
            alert("✅ सभी पुराने से पुराने ऑर्डर्स हमेशा के लिए साफ़ हो गए!");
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

      function saveCfg(fn, msg) {
        var cfg = JSON.parse(localStorage.getItem("em_offer_cfg") || "{}");
        fn(cfg);
        var s = JSON.stringify(cfg);
        localStorage.setItem("em_offer_cfg", s);
        fetch(FB + "/sync/em_offer_cfg.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () { alert(msg); });
      }

      document.getElementById("em-of-on").onclick = function () {
        saveCfg(function (c) {
          c.sugarActive = true; c.sugarTitle = document.getElementById("em-of-title").value;
          c.sugarItem = document.getElementById("em-of-item").value; c.sugarPrice = Number(document.getElementById("em-of-price").value);
          c.sugarMin = Number(document.getElementById("em-of-min").value);
        }, "✅ स्पेशल ₹9 चीनी ऑफर चालू हो गया!");
      };
      document.getElementById("em-of-off").onclick = function () {
        saveCfg(function (c) { c.sugarActive = false; }, "⛔ ऑफर बंद हो गया!");
      };
      document.getElementById("em-ps-on").onclick = function () {
        var f = document.getElementById("em-poster-file").files[0];
        if (!f) return alert("पहले फोटो चुनें!");
        var r = new FileReader();
        r.onload = function (ev) {
          saveCfg(function (c) { c.posterActive = true; c.posterImg = ev.target.result; }, "✅ Welcome Poster Live हो गया!");
        };
        r.readAsDataURL(f);
      };
      document.getElementById("em-ps-off").onclick = function () {
        saveCfg(function (c) { c.posterActive = false; }, "⛔ Poster बंद हो गया!");
      };
    }

    // 3. PAKKA TABLE INVOICE (EXPRESS MART + 24 Hours Delivery + Customer Details + Item Table)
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
          var orders = JSON.parse(localStorage.getItem("em_orders") || "[]");
          var o = orders.find(function (x) { return (x.trackingId || x.id) === tid; }) || {};
          var cname = o.customer || o.name || "Customer";
          var cphone = o.phone || o.mobile || "";
          var caddr = o.address || "Kauriram, Gorakhpur (273413)";
          var pay = String(o.payMode || "COD").toUpperCase();
          var tot = o.total || o.amount || 0;
          var items = Array.isArray(o.items) ? o.items : [];
          var rows = items.length ? items.map(function (it, idx) {
            var q = it.qty || 1;
            var pr = it.price || it.offerPrice || 0;
            return "<tr><td style='border:1px solid #000;padding:8px;text-align:center;'>" + (idx + 1) + "</td>" +
              "<td style='border:1px solid #000;padding:8px;'>" + (it.name || "Item") + "</td>" +
              "<td style='border:1px solid #000;padding:8px;text-align:center;'>" + q + "</td>" +
              "<td style='border:1px solid #000;padding:8px;text-align:right;'>₹" + pr + "</td>" +
              "<td style='border:1px solid #000;padding:8px;text-align:right;'>₹" + (q * pr) + "</td></tr>";
          }).join("") : "<tr><td colspan='5' style='border:1px solid #000;padding:8px;'>" + (card.innerText.split("\n")[2] || "Order Items") + "</td></tr>";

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
            "<div class='ftr'>EXPRESS MART — 24 Hours Fast Delivery • खरीदारी के लिए धन्यवाद!</div>" +
            "<script>window.print();<\/script></body></html>");
          w.document.close();
        };
        card.appendChild(invBtn);
      }
    });
  }, 1500);
})();
/* STEP 3: RETURN APPROVE + DELIVERY OUT FOR DELIVERY WHATSAPP */
(function () {
  var FB = window.EM_REAL.FB;
  var P = window.EM_REAL.P;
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
    }, 2500);

    window.emApproveRet = function (idx) {
      var arr = JSON.parse(localStorage.getItem("em_return_requests") || "[]");
      if (arr[idx]) arr[idx].status = "Approved";
      var s = JSON.stringify(arr);
      localStorage.setItem("em_return_requests", s);
      fetch(FB + "/sync/em_return_requests.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () {
        alert("✅ Return Approved! अब Delivery App में दिखेगा।");
      });
    };
  }

  if (isDel) {
    setInterval(function () {
      if (!document.getElementById("em-del-panel")) {
        var box = document.createElement("div");
        box.id = "em-del-panel";
        box.style.cssText = "background:#e8f5e9;border:2px solid #2e7d32;border-radius:10px;padding:12px;margin:10px;font-family:sans-serif;";
        box.innerHTML = "<div style='font-weight:bold;color:#1b5e20;font-size:15px;'>🚚 Express Mart — Out for Delivery (24 Hrs)</div><div id='em-del-orders' style='font-size:13px;margin-top:6px;'>चेक हो रहा है...</div><hr style='margin:10px 0;'><div style='font-weight:bold;color:#0d47a1;font-size:15px;'>🔄 Admin Approved Return Pickups</div><div id='em-ret-list' style='font-size:13px;margin-top:6px;'>कोई Approved Return नहीं है।</div>";
        document.body.insertBefore(box, document.body.children[1] || document.body.firstChild);
      }

      fetch(FB + "/sync/em_orders.json?t=" + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
        var orders = (d && d.val) ? JSON.parse(d.val) : JSON.parse(localStorage.getItem("em_orders") || "[]");
        var active = orders.filter(function (o) { return o.status !== "Delivered" && o.status !== "Cancelled"; });
        var oEl = document.getElementById("em-del-orders");
        if (oEl) {
          oEl.innerHTML = active.length ? active.map(function (o) {
            var oid = o.trackingId || o.id || "";
            var ph = String(o.phone || o.mobile || "").replace(/\D/g, "").slice(-10);
            return "<div style='background:#fff;padding:8px;border-radius:6px;margin-top:6px;border-left:4px solid #2e7d32;'><b>" + oid + "</b> • " + (o.customer || o.name || "Customer") + " (" + ph + ")<br>पता: " + (o.address || "Kauriram") + "<br><button onclick=\"window.emOutDel('" + oid + "','" + ph + "')\" style='background:#25D366;color:#fff;border:none;padding:8px;border-radius:6px;font-weight:bold;margin-top:6px;width:100%;'>🚚 Out for Delivery + WhatsApp</button></div>";
          }).join("") : "अभी कोई पेंडिंग डिलीवरी नहीं है।";
        }
      }).catch(function () {});

      fetch(FB + "/sync/em_return_requests.json?t=" + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
        var rets = (d && d.val) ? JSON.parse(d.val) : JSON.parse(localStorage.getItem("em_return_requests") || "[]");
        var appRets = rets.filter(function (r) { return r && String(r.status).indexOf("Approved") !== -1; });
        var rEl = document.getElementById("em-ret-list");
        if (rEl) {
          rEl.innerHTML = appRets.length ? appRets.map(function (r) {
            return "<div style='background:#fff;padding:8px;border-radius:6px;margin-top:6px;border-left:4px solid #1976d2;'><b>" + (r.trackingId || r.orderId || "Return") + "</b> • " + (r.customer || r.name || "") + " (" + (r.phone || "") + ")</div>";
          }).join("") : "कोई Approved Return नहीं है।";
        }
      }).catch(function () {});
    }, 2500);

    window.emOutDel = function (oid, ph) {
      fetch(FB + "/sync/em_orders.json?t=" + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
        var orders = (d && d.val) ? JSON.parse(d.val) : JSON.parse(localStorage.getItem("em_orders") || "[]");
        orders.forEach(function (o) { if ((o.trackingId || o.id) === oid) o.status = "Out for Delivery"; });
        var s = JSON.stringify(orders);
        localStorage.setItem("em_orders", s);
        fetch(FB + "/sync/em_orders.json", { method: "PUT", body: JSON.stringify({ val: s }) });
      });
      if (ph.length === 10) {
        var msg = encodeURIComponent("नमस्ते! आपका EXPRESS MART का ऑर्डर (" + oid + ") Out for Delivery हो गया है। ⚡ 24 Hours Fast Delivery • 100% Open-Box Delivery उपलब्ध है।");
        window.open(P + "wa." + "me/91" + ph + "?text=" + msg, "_blank");
      }
    };
  }
})();
