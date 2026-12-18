/* EXPRESS MART 100% PROFESSIONAL & ZERO-HANG - PART 1 OF 4 */
(function () {
  var S = String.fromCharCode(47, 47);
  var P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";
  var TOPIC = P + "ntfy." + "sh/em_orders_273413";
  window.EM_LOCK = { FB: FB, TOPIC: TOPIC, P: P };

  function sendNtfy(title, msg) {
    fetch(TOPIC, { method: "POST", headers: { "Title": title, "Priority": "5", "Tags": "bell,shopping_cart" }, body: msg })
      .catch(function () { fetch(TOPIC, { method: "POST", mode: "no-cors", body: title + " - " + msg }).catch(function () {}); });
  }

  setTimeout(function () {
    if (typeof window.submitRet === "function" && !window.submitRet._ok) {
      var orig = window.submitRet;
      window.submitRet = function (tid, type) {
        orig.apply(this, arguments);
        setTimeout(function () {
          var s = localStorage.getItem("em_orders") || "[]";
          fetch(FB + "/sync/em_orders.json", { method: "PUT", body: JSON.stringify({ val: s }) });
          sendNtfy("Return Request: " + tid, "🔄 Customer ne " + type + " Request bheji hai! Order: " + tid);
        }, 300);
      };
      window.submitRet._ok = true;
    }
  }, 1000);

  document.addEventListener("click", function (e) {
    var b = e.target && (e.target.closest ? e.target.closest("button") : e.target);
    if (!b) return;
    var t = (b.innerText || "").trim();
    if (t.indexOf("ऑर्डर कन्फर्म") !== -1 || t.indexOf("Order Confirm") !== -1 || t.indexOf("Place Order") !== -1) {
      setTimeout(function () {
        var m = (document.body.innerText || "").match(/EM-\d+/);
        sendNtfy("New Order - Express Mart", "🔔 नया ऑर्डर आया है! ID: " + (m ? m[0] : "NEW"));
      }, 900);
    }
  }, true);
})();
/* EXPRESS MART 100% PROFESSIONAL & ZERO-HANG - PART 2 OF 4 */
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
          if (!confirm("⚠️ पक्का! सभी पुराने व नए ऑर्डर्स और पुराने रिटर्न रिकॉर्ड्स हमेशा के लिए मिटा दें?")) return;
          nb.innerText = "⏳ पूरा डेटा साफ़ हो रहा है...";
          ["en_orders", "em_orders", "em_logistics_packets", "em_return_requests", "en_return_requests"].forEach(function (k) {
            localStorage.setItem(k, "[]");
          });
          Promise.all([
            fetch(FB + "/sync/en_orders.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
            fetch(FB + "/sync/em_orders.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
            fetch(FB + "/sync/em_logistics_packets.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
            fetch(FB + "/sync/em_return_requests.json", { method: "PUT", body: JSON.stringify({ val: "[]" }) }),
            fetch(FB + "/orders.json", { method: "DELETE" }),
            fetch(FB + "/live_orders.json", { method: "DELETE" }),
            fetch(FB + "/order_status.json", { method: "DELETE" })
          ]).then(function () {
            alert("✅ सभी पुराने ऑर्डर्स और पुराने रिटर्न जड़ से साफ़ हो गए!");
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
/* PART 3 & 4 FINAL: RIDER DROPDOWN ASSIGN + ZERO-HANG DELIVERY APP */
(function () {
  var FB = window.EM_LOCK.FB;
  var P = window.EM_LOCK.P;
  var isAdmin = location.href.indexOf("admin") !== -1 || document.title.indexOf("Admin") !== -1;
  var isDel = location.href.indexOf("delivery") !== -1 || document.title.indexOf("Delivery") !== -1 || document.title.indexOf("Rider") !== -1;

  if (isAdmin) {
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
            var rows = items.length ? items.map(function (it, idx) {
              var q = it.qty || 1, pr = it.price || it.offerPrice || 0;
              return "<tr><td style='border:1px solid #000;padding:8px;text-align:center;'>" + (idx + 1) + "</td><td style='border:1px solid #000;padding:8px;'>" + (it.name || "Item") + "</td><td style='border:1px solid #000;padding:8px;text-align:center;'>" + q + "</td><td style='border:1px solid #000;padding:8px;text-align:right;'>₹" + pr + "</td><td style='border:1px solid #000;padding:8px;text-align:right;'>₹" + (q * pr) + "</td></tr>";
            }).join("") : (o.item || card.innerText.split("\n")[2] || "Order Item").split(/,\s*(?=\(SN-|\(\d+|🔥|1Kg)/).map(function (p, idx) {
              var qm = p.match(/x(\d+)\s*$/i);
              return "<tr><td style='border:1px solid #000;padding:8px;text-align:center;font-weight:bold;'>" + (idx + 1) + "</td><td style='border:1px solid #000;padding:8px;'>" + p.replace(/x\d+\s*$/i, "").trim() + "</td><td style='border:1px solid #000;padding:8px;text-align:center;font-weight:bold;'>" + (qm ? qm[1] : "1") + "</td><td style='border:1px solid #000;padding:8px;text-align:center;'>—</td><td style='border:1px solid #000;padding:8px;text-align:center;'>Included</td></tr>";
            }).join("");

            var w = window.open("", "_blank");
            w.document.write("<html><head><style>@page{size:A4;margin:10mm;}body{font-family:Arial,sans-serif;margin:0;padding:20px;border:3px solid #000;box-sizing:border-box;}.hdr{text-align:center;border-bottom:2px solid #000;padding-bottom:10px;margin-bottom:12px;}.cust{border:1.5px solid #000;padding:10px;margin-bottom:14px;background:#f9f9f9;font-size:14px;line-height:1.6;}table{width:100%;border-collapse:collapse;font-size:14px;}th{background:#eee;border:1px solid #000;padding:8px;}.tot{text-align:right;font-size:18px;font-weight:bold;margin-top:12px;border-top:2px solid #000;padding-top:8px;}.ftr{margin-top:25px;border-top:1px dashed #000;padding-top:10px;text-align:center;font-size:13px;font-weight:bold;}</style></head><body>" +
              "<div class='hdr'><h1 style='margin:0;font-size:32px;letter-spacing:1px;'>EXPRESS MART</h1><div style='font-size:15px;font-weight:bold;margin-top:4px;'>⚡ 24 Hours में डिलीवरी • 100% Open-Box Delivery</div><div style='font-size:12px;margin-top:2px;'>Kauriram, Gorakhpur (PIN: 273413) | Helpline: 9278189704</div></div>" +
              "<div class='cust'><b>Order ID:</b> " + tid + " &nbsp;|&nbsp; <b>Date:</b> " + new Date().toLocaleDateString("en-IN") + " &nbsp;|&nbsp; <b>Payment:</b> " + pay + "<br><b>Customer Name:</b> " + cname + " (" + cphone + ")<br><b>Delivery Address:</b> " + caddr + "</div>" +
              "<table><thead><tr><th>S.No</th><th style='text-align:left;'>Product Description</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead><tbody>" + rows + "</tbody></table>" +
              "<div class='tot'>Grand Total Payable (" + pay + "): ₹" + tot + "</div><div class='ftr'>EXPRESS MART — 24 Hours Fast Delivery • खरीदारी के लिए धन्यवाद!</div></body></html>");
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
    }, 2500);

    var lastRetHash = "";
    setInterval(function () {
      Promise.all([
        fetch(FB + "/sync/en_orders.json?t=" + Date.now()).then(function (r) { return r.json(); }).catch(function () { return null; }),
        fetch(FB + "/sync/em_orders.json?t=" + Date.now()).then(function (r) { return r.json(); }).catch(function () { return null; })
      ]).then(function (res) {
        var found = [], seen = {};
        res.forEach(function (d) {
          if (!d || !d.val) return;
          try {
            JSON.parse(d.val).forEach(function (o) {
              var id = String(o && (o.trackingId || o.id) || "");
              if (id && !seen[id] && (o.returning === true || String(o.status || "").toLowerCase().indexOf("return") !== -1)) {
                seen[id] = true; found.push(o);
              }
            });
          } catch (e) {}
        });
        var h = JSON.stringify(found.map(function (x) { return x.id + x.status; }));
        if (h === lastRetHash) return;
        lastRetHash = h;
        var boys = JSON.parse(localStorage.getItem("em_delivery_boys") || "[]");
        var opts = boys.length ? boys.map(function (b, i) { return "<option value='" + i + "'>" + b.name + " (" + b.phone + ")</option>"; }).join("") : "<option value='0'>Default Rider</option>";
        var listEl = document.getElementById("em-adm-ret-list");
        if (listEl) {
          listEl.innerHTML = found.length ? found.map(function (it) {
            var rid = it.trackingId || it.id || "";
            return "<div style='background:#fff;padding:8px;border-radius:6px;margin-top:6px;border-left:4px solid #c2185b;'>" +
              "<b>" + rid + "</b> • " + (it.customer || it.name || "Customer") + " (" + (it.phone || "") + ")<br>" +
              "<span style='color:#c2185b;'>कारण: " + (it.returnReason || it.status || "Return") + "</span>" +
              "<div style='display:flex;gap:6px;margin-top:6px;'>" +
              "<select id='sel-boy-" + rid + "' style='flex:1;padding:6px;border-radius:5px;border:1px solid #ccc;'>" + opts + "</select>" +
              "<button onclick=\"window.emAssignReturnBoy('" + rid + "')\" style='background:#2e7d32;color:#fff;border:none;padding:6px 10px;border-radius:5px;font-weight:bold;'>✅ Approve & Assign</button></div></div>";
          }).join("") : "कोई नई Return रिक्वेस्ट नहीं है।";
        }
      });
    }, 5000);

    window.emAssignReturnBoy = function (rid) {
      var boys = JSON.parse(localStorage.getItem("em_delivery_boys") || "[]");
      var sel = document.getElementById("sel-boy-" + rid);
      var rider = boys[sel ? Number(sel.value) : 0] || boys[0] || {};
      var targetOrder = null;

      ["en_orders", "em_orders"].forEach(function (k) {
        var arr = JSON.parse(localStorage.getItem(k) || "[]");
        arr.forEach(function (o) {
          if (String(o.trackingId || o.id) === rid) {
            o.status = "Return Approved & Assigned";
            o.returning = true;
            if (rider.phone) o.agentPhone = rider.phone;
            if (rider.name) o.agentName = rider.name;
            targetOrder = o;
          }
        });
        var s = JSON.stringify(arr);
        localStorage.setItem(k, s);
        fetch(FB + "/sync/" + k + ".json", { method: "PUT", body: JSON.stringify({ val: s }) });
      });

      if (targetOrder) {
        var pkts = JSON.parse(localStorage.getItem("em_logistics_packets") || "[]");
        pkts = pkts.filter(function (p) { return p.id !== rid; });
        pkts.unshift({
          id: rid, customer: targetOrder.customer || targetOrder.name || "Customer", phone: targetOrder.phone || "",
          address: targetOrder.address || "Kauriram", amount: targetOrder.total || 0, status: "Return Assigned",
          isReturn: true, returnReason: targetOrder.returnReason || "Return Pickup", agentName: rider.name || "", agentPhone: rider.phone || ""
        });
        var ps = JSON.stringify(pkts);
        localStorage.setItem("em_logistics_packets", ps);
        fetch(FB + "/sync/em_logistics_packets.json", { method: "PUT", body: JSON.stringify({ val: ps }) });
      }
      alert("✅ Return Approve होकर " + (rider.name || "Rider") + " को Assign हो गया!");
    };
  }

  if (isDel) {
    function attachStableButtons() {
      document.querySelectorAll("button").forEach(function (btn) {
        var bTxt = (btn.innerText || "").trim();
        var isNormalDel = bTxt.indexOf("Delivered") !== -1;
/* 100% RELIABLE NTFY BEACON BELL (ZERO HANG) */
(function () {
  var S = String.fromCharCode(47, 47);
  var URL = "ht" + "tps:" + S + "ntfy." + "sh/em_orders_273413";
  document.addEventListener("click", function (e) {
    var b = e.target && (e.target.closest ? e.target.closest("button") : e.target);
    if (!b) return;
    var t = (b.innerText || "").trim();
    if (t.indexOf("ऑर्डर कन्फर्म") !== -1 || t.indexOf("Order Confirm") !== -1 || t.indexOf("Place Order") !== -1) {
      setTimeout(function () {
        var m = (document.body.innerText || "").match(/EM-\d+/);
        var msg = "🔔 Express Mart New Order: " + (m ? m[0] : "Check Admin!");
        if (navigator.sendBeacon) navigator.sendBeacon(URL, msg);
        fetch(URL, { method: "POST", mode: "no-cors", body: msg }).catch(function () {});
      }, 800);
    }
  }, true);
})();
