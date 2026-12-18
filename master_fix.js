/* EXPRESS MART LIGHTWEIGHT & ZERO-HANG - PART 1 OF 4 */
(function () {
  var S = String.fromCharCode(47, 47);
  var P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";
  window.EM_LOCK = { FB: FB, P: P };

  document.addEventListener("click", function (e) {
    var btn = e.target && (e.target.closest ? e.target.closest("button") : e.target);
    if (!btn) return;
    var txt = (btn.innerText || "").trim();
    if (txt.indexOf("Return") !== -1 && (txt.indexOf("Submit") !== -1 || txt.indexOf("Request") !== -1 || txt.indexOf("करें") !== -1 || txt.indexOf("भेजें") !== -1)) {
      setTimeout(function () {
        var r1 = JSON.parse(localStorage.getItem("em_return_requests") || "[]");
        var r2 = JSON.parse(localStorage.getItem("en_return_requests") || "[]");
        var merged = r1.concat(r2);
        if (!merged.length) {
          var card = btn.closest(".card, div");
          var m = (card && card.innerText || document.body.innerText).match(/EM-\d+/);
          merged.push({ trackingId: m ? m[0] : "RET-" + Date.now().toString().slice(-4), customer: "Customer", status: "Pending", reason: "Return Request" });
        }
        var s = JSON.stringify(merged);
        localStorage.setItem("em_return_requests", s);
        fetch(FB + "/sync/em_return_requests.json", { method: "PUT", body: JSON.stringify({ val: s }) });
      }, 600);
    }
  }, true);
})();
/* EXPRESS MART LIGHTWEIGHT & ZERO-HANG - PART 2 OF 4 */
(function () {
  var isAdmin = location.href.indexOf("admin") !== -1 || document.title.indexOf("Admin") !== -1;
  if (!isAdmin) return;
  var FB = window.EM_LOCK.FB;

  setInterval(function () {
    document.querySelectorAll("button").forEach(function (b) {
      if (b.innerText.indexOf("Delete All") !== -1 && !b.dataset.emCleanDel) {
        b.dataset.emCleanDel = "1";
        var nb = b.cloneNode(true);
        b.parentNode.replaceChild(nb, b);
        nb.onclick = function (e) {
          e.preventDefault();
          e.stopImmediatePropagation();
          if (!confirm("⚠️ पक्का! सभी पुराने व नए ऑर्डर्स हमेशा के लिए मिटा दें?")) return;
          nb.innerText = "⏳ साफ़ हो रहा है...";
          localStorage.setItem("en_orders", "[]");
          localStorage.setItem("em_orders", "[]");
          localStorage.setItem("em_logistics_packets", "[]");
          Promise.all([
            fetch(FB + "/sync/en_orders.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
            fetch(FB + "/sync/em_orders.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
            fetch(FB + "/sync/em_logistics_packets.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) })
          ]).then(function () {
            alert("✅ सभी पुराने से पुराने ऑर्डर्स साफ़ हो गए!");
            location.reload();
          });
        };
      }
    });

    var sec4 = document.getElementById("sec4");
    if (sec4 && !document.getElementById("em-pro-offers")) {
      var box = document.createElement("div");
      box.id = "em-pro-offers";
      box.innerHTML =
        "<div class='card' style='border:2px dashed #e91e63;margin-bottom:12px;'>" +
        "<h3 style='color:#d81b60;margin-top:0;'>🔥 स्पेशल धमाका ऑफर (₹9 चीनी)</h3>" +
        "<input id='em-of-title' value='🔥 ₹9 चीनी धमाका' style='width:100%;margin-bottom:6px;'>" +
        "<input id='em-of-item' value='1Kg चीनी (₹9 ऑफर)' style='width:100%;margin-bottom:6px;'>" +
        "<div style='display:flex;gap:6px;margin-bottom:8px;'><input id='em-of-price' value='9'><input id='em-of-min' value='599'></div>" +
        "<div style='display:flex;gap:6px;'><button id='em-of-on' style='flex:1;background:#2e7d32;color:#fff;'>✅ चालू करें</button><button id='em-of-off' style='flex:1;background:#c62828;color:#fff;'>⛔ बंद करें</button></div></div>" +
        "<div class='card' style='border:2px dashed #ff9800;margin-bottom:12px;'>" +
        "<h3 style='color:#e65100;margin-top:0;'>🖼️ होम-स्क्रीन Welcome Poster</h3>" +
        "<input type='file' id='em-poster-file' accept='image/*' style='margin-bottom:8px;'>" +
        "<div style='display:flex;gap:6px;'><button id='em-ps-on' style='flex:1;background:#2e7d32;color:#fff;'>🚀 Poster Live करें</button><button id='em-ps-off' style='flex:1;background:#c62828;color:#fff;'>⛔ बंद करें</button></div></div>";
      sec4.insertBefore(box, sec4.firstChild);

      document.getElementById("em-of-on").onclick = function () {
        var s = JSON.stringify({ enabled: true, title: document.getElementById("em-of-title").value, name: document.getElementById("em-of-item").value, price: Number(document.getElementById("em-of-price").value), minAmount: Number(document.getElementById("em-of-min").value) });
        localStorage.setItem("en_loss_leader", s);
        fetch(FB + "/sync/en_loss_leader.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () { alert("✅ ऑफर चालू!"); });
      };
      document.getElementById("em-of-off").onclick = function () {
        var s = JSON.stringify({ enabled: false });
        localStorage.setItem("en_loss_leader", s);
        fetch(FB + "/sync/en_loss_leader.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () { alert("⛔ ऑफर बंद!"); });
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
          fetch(FB + "/sync/em_offer_cfg.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () { alert("✅ Poster Live!"); });
        };
        r.readAsDataURL(f);
      };
      document.getElementById("em-ps-off").onclick = function () {
        var cfg = JSON.parse(localStorage.getItem("em_offer_cfg") || "{}");
        cfg.posterActive = false;
        var s = JSON.stringify(cfg);
        localStorage.setItem("em_offer_cfg", s);
        fetch(FB + "/sync/em_offer_cfg.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () { alert("⛔ Poster बंद!"); });
      };
    }
  }, 2000);
})();
/* EXPRESS MART LIGHTWEIGHT & ZERO-HANG - PART 3 OF 4 (SERIAL NUMBER INVOICE + RETURN) */
(function () {
  var isAdmin = location.href.indexOf("admin") !== -1 || document.title.indexOf("Admin") !== -1;
  if (!isAdmin) return;
  var FB = window.EM_LOCK.FB;

  setInterval(function () {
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
          var rows = "";

          if (items.length) {
            rows = items.map(function (it, idx) {
              var q = it.qty || 1, pr = it.price || it.offerPrice || 0;
              return "<tr><td style='border:1px solid #000;padding:8px;text-align:center;'>" + (idx + 1) + "</td>" +
                "<td style='border:1px solid #000;padding:8px;'>" + (it.name || "Item") + "</td>" +
                "<td style='border:1px solid #000;padding:8px;text-align:center;'>" + q + "</td>" +
                "<td style='border:1px solid #000;padding:8px;text-align:right;'>₹" + pr + "</td>" +
                "<td style='border:1px solid #000;padding:8px;text-align:right;'>₹" + (q * pr) + "</td></tr>";
            }).join("");
          } else {
            var rawStr = o.item || card.innerText.split("\n")[2] || "Order Item";
            var parts = rawStr.split(/,\s*(?=\(|🔥|1Kg|[A-Z])/);
            rows = parts.map(function (p, idx) {
              var qm = p.match(/x(\d+)\s*$/i);
              var qty = qm ? qm[1] : "1";
              var cleanName = p.replace(/x\d+\s*$/i, "").trim();
              return "<tr><td style='border:1px solid #000;padding:8px;text-align:center;font-weight:bold;'>" + (idx + 1) + "</td>" +
                "<td style='border:1px solid #000;padding:8px;'>" + cleanName + "</td>" +
                "<td style='border:1px solid #000;padding:8px;text-align:center;font-weight:bold;'>" + qty + "</td>" +
                "<td style='border:1px solid #000;padding:8px;text-align:center;'>—</td>" +
                "<td style='border:1px solid #000;padding:8px;text-align:center;'>Included</td></tr>";
            }).join("");
          }

          var w = window.open("", "_blank");
          w.document.write("<html><head><style>@page{size:A4;margin:10mm;}body{font-family:Arial,sans-serif;margin:0;padding:20px;border:3px solid #000;box-sizing:border-box;}.hdr{text-align:center;border-bottom:2px solid #000;padding-bottom:10px;margin-bottom:12px;}.cust{border:1.5px solid #000;padding:10px;margin-bottom:14px;background:#f9f9f9;font-size:14px;line-height:1.6;}table{width:100%;border-collapse:collapse;font-size:14px;}th{background:#eee;border:1px solid #000;padding:8px;}.tot{text-align:right;font-size:18px;font-weight:bold;margin-top:12px;border-top:2px solid #000;padding-top:8px;}.ftr{margin-top:25px;border-top:1px dashed #000;padding-top:10px;text-align:center;font-size:13px;font-weight:bold;}</style></head><body>" +
            "<div class='hdr'><h1 style='margin:0;font-size:32px;letter-spacing:1px;'>EXPRESS MART</h1>" +
            "<div style='font-size:15px;font-weight:bold;margin-top:4px;'>⚡ 24 Hours में डिलीवरी • 100% Open-Box Delivery</div>" +
            "<div style='font-size:12px;margin-top:2px;'>Kauriram, Gorakhpur (PIN: 273413) | Helpline: 9278189704</div></div>" +
            "<div class='cust'><b>Order ID:</b> " + tid + " &nbsp;|&nbsp; <b>Date:</b> " + new Date().toLocaleDateString("en-IN") + " &nbsp;|&nbsp; <b>Payment:</b> " + pay + "<br>" +
            "<b>Customer Name:</b> " + cname + " (" + cphone + ")<br>" +
            "<b>Delivery Address:</b> " + caddr + "</div>" +
            "<table><thead><tr><th>S.No</th><th style='text-align:left;'>Product Description</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead><tbody>" + rows + "</tbody></table>" +
            "<div class='tot'>Grand Total Payable (" + pay + "): ₹" + tot + "</div>" +
            "<div class='ftr'>EXPRESS MART — 24 Hours Fast Delivery • खरीदारी के लिए धन्यवाद!</div></body></html>");
          w.document.close();
          setTimeout(function () { w.print(); }, 400);
        };
        card.appendChild(invBtn);
      }
    });

    if (!document.getElementById("em-admin-returns")) {
      var rBox = document.createElement("div");
      rBox.id = "em-admin-returns";
      rBox.style.cssText = "background:#fce4ec;border:2px solid #c2185b;border-radius:10px;padding:10px;margin:10px;font-family:sans-serif;";
      rBox.innerHTML = "<div style='font-weight:bold;color:#880e4f;'>🔄 Customer Return Requests</div><div id='em-adm-ret-list' style='font-size:13px;margin-top:5px;'>कोई नई Return रिक्वेस्ट नहीं है।</div>";
      document.body.insertBefore(rBox, document.body.children[1] || document.body.firstChild);
    }
  }, 2000);

  setInterval(function () {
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
            "<button onclick=\"window.emApproveRet(" + idx + ")\" style='background:#2e7d32;color:#fff;border:none;padding:6px 10px;border-radius:5px;margin-top:5px;font-weight:bold;'>✅ Approve & Assign Return</button></div>";
        }).join("");
      }
    }).catch(function () {});
  }, 5000);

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
    fetch(FB + "/sync/em_return_requests.json", { method: "PUT", body: JSON.stringify({ val: s }) }).then(function () { alert("✅ Return Approved & Assigned!"); });
  };
})();
/* EXPRESS MART LIGHTWEIGHT & ZERO-HANG - PART 4 OF 4 (DELIVERY WHATSAPP) */
(function () {
  var isDel = location.href.indexOf("delivery") !== -1 || document.title.indexOf("Delivery") !== -1 || document.title.indexOf("Rider") !== -1;
  if (!isDel) return;
  var FB = window.EM_LOCK.FB;
  var P = window.EM_LOCK.P;

  function injectDeliveryButtons() {
    document.querySelectorAll("button").forEach(function (delBtn) {
      if (delBtn.innerText.indexOf("Delivered") !== -1) {
        var card = delBtn.parentElement.parentElement;
        if (!card || card.querySelector(".em-single-ofd")) return;
        var m = (card.innerText || "").match(/EM-\d+/);
        if (!m) return;
        var tid = m[0];
        var ob = document.createElement("button");
        ob.className = "em-single-ofd";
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

          var msg = encodeURIComponent(
            "नमस्ते! *Express Mart* में आपका स्वागत है। 🙏\n\n" +
            "👤 *ग्राहक का नाम:* " + cname + "\n" +
            "🆔 *ऑर्डर ID:* " + tid + "\n" +
            (items ? "📦 *सामान:* " + items + "\n" : "") +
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
  }

  setTimeout(function () {
    var origRender = window.renderRiderDashboard;
    if (typeof origRender === "function") {
      window.renderRiderDashboard = function () {
        origRender.apply(this, arguments);
        injectDeliveryButtons();
      };
    }
    injectDeliveryButtons();
  }, 800);

  setInterval(injectDeliveryButtons, 2500);
})();
/* UNIVERSAL RETURN REQUEST DETECTOR (SCANS ALL ORDERS & KEYS) */
(function () {
  var S = String.fromCharCode(47, 47);
  var P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";

  if (location.href.indexOf("admin") === -1 && document.title.indexOf("Admin") === -1) return;

  setInterval(function () {
    Promise.all([
      fetch(FB + "/sync/en_orders.json?t=" + Date.now()).then(function (r) { return r.json(); }).catch(function () { return null; }),
      fetch(FB + "/sync/em_orders.json?t=" + Date.now()).then(function (r) { return r.json(); }).catch(function () { return null; }),
      fetch(FB + "/sync/em_return_requests.json?t=" + Date.now()).then(function (r) { return r.json(); }).catch(function () { return null; })
    ]).then(function (res) {
      var found = [], seen = {};
      res.forEach(function (d) {
        if (!d || !d.val) return;
        try {
          var arr = JSON.parse(d.val);
          if (!Array.isArray(arr)) return;
          arr.forEach(function (o) {
            if (!o) return;
            var str = JSON.stringify(o).toLowerCase();
            var id = String(o.trackingId || o.orderId || o.id || "");
            if (id && !seen[id] && (str.indexOf("return") !== -1 || str.indexOf("रिटर्न") !== -1)) {
              seen[id] = true;
              found.push(o);
            }
          });
        } catch (e) {}
      });

      var listEl = document.getElementById("em-adm-ret-list");
      if (listEl && found.length > 0) {
        listEl.innerHTML = found.map(function (it) {
          var rid = it.trackingId || it.orderId || it.id || "";
          var reason = it.returnReason || it.reason || it.status || "Return Requested";
          return "<div style='background:#fff;padding:8px;border-radius:6px;margin-top:6px;border-left:4px solid #c2185b;'>" +
            "<b>" + rid + "</b> • " + (it.customer || it.name || "Customer") + " (" + (it.phone || "") + ")<br>" +
            "<span style='color:#c2185b;'>कारण/स्टेटस: " + reason + "</span><br>" +
            "<button onclick=\"window.emUniversalApprove('" + rid + "')\" style='background:#2e7d32;color:#fff;border:none;padding:6px 10px;border-radius:5px;margin-top:5px;font-weight:bold;'>✅ Approve & Assign Return</button></div>";
        }).join("");
      }
    });
  }, 4000);

  window.emUniversalApprove = function (rid) {
    var rider = JSON.parse(localStorage.getItem("em_delivery_boys") || "[]")[0] || {};
    ["en_orders", "em_orders", "em_return_requests"].forEach(function (k) {
      fetch(FB + "/sync/" + k + ".json").then(function (r) { return r.json(); }).then(function (d) {
        if (!d || !d.val) return;
        var arr = JSON.parse(d.val);
        arr.forEach(function (o) {
          if (String(o.trackingId || o.orderId || o.id) === rid) {
            o.status = "Return Approved & Assigned";
            o.isReturn = true;
            if (rider.phone) o.deliveryPhone = rider.phone;
            if (rider.name) o.deliveryBoy = rider.name;
          }
        });
        var s = JSON.stringify(arr);
        localStorage.setItem(k, s);
        fetch(FB + "/sync/" + k + ".json", { method: "PUT", body: JSON.stringify({ val: s }) });
      });
    });
    alert("✅ Return Approved & Assigned! अब Delivery App में दिखेगा।");
  };
})();
