/* EXPRESS MART PERFECT SYSTEM v5 - PART 1 */
(function () {
  var h = "https:" + "//";
  var DB = h + "https://firebaseio.com";
  var NTFY = h + "ntfy.sh/em_orders_273413";
  window.EM_SYS = { db: DB, ntfy: NTFY, h: h };

  window.emRingBell = function (title, msg) {
    fetch(NTFY, {
      method: "POST",
      headers: { "Title": title || "Express Mart Alert", "Priority": "urgent", "Tags": "bell,shopping_cart" },
      body: msg || "Naya update aaya hai!"
    }).catch(function () {});
  };

  var _fetch = window.fetch;
  window.fetch = function (url, opts) {
    var res = _fetch.apply(this, arguments);
    if (typeof url === "string" && url.indexOf("firebaseio.com") !== -1 && opts && (opts.method === "POST" || opts.method === "PUT" || opts.method === "PATCH")) {
      if (url.indexOf("/orders") !== -1 && url.indexOf("settings") === -1) {
        window.emRingBell("New Order - Express Mart", "🔔 Express Mart par Naya Order aaya hai!");
      }
      if (url.indexOf("/returns") !== -1) {
        window.emRingBell("Return Request - Express Mart", "🔄 Customer ne Return Request bheji hai!");
      }
    }
    return res;
  };
})();
/* EXPRESS MART PERFECT SYSTEM v5 - PART 2 (ADMIN PANEL) */
(function () {
  var isAdmin = location.href.indexOf("admin") !== -1 || document.title.indexOf("Admin") !== -1;
  if (!isAdmin) return;
  var DB = window.EM_SYS.db;

  setInterval(function () {
    // 1. Delete All 100% Pakka
    document.querySelectorAll("button").forEach(function (b) {
      if (b.innerText.indexOf("Delete All") !== -1 && !b.dataset.ok) {
        b.dataset.ok = "1";
        var nb = b.cloneNode(true);
        b.parentNode.replaceChild(nb, b);
        nb.onclick = function (e) {
          e.preventDefault();
          if (!confirm("⚠️ पक्का! सभी पुराने व नए ऑर्डर्स (Pending + Delivered) हमेशा के लिए मिटा दें?")) return;
          fetch(DB + "/orders.json", { method: "DELETE" }).then(function () {
            localStorage.clear();
            alert("✅ सभी ऑर्डर्स हमेशा के लिए साफ़ हो गए!");
            location.reload();
          });
        };
      }
    });

    // 2. Offer & Agent Tab me Special Offer + Welcome Poster (Choose File)
    var offerHead = Array.from(document.querySelectorAll("div,h2,h3")).find(function (el) {
      return el.innerText && el.innerText.indexOf("ऑफ़र & डिलीवरी बॉय") !== -1 && el.children.length === 0;
    });
    if (offerHead && !document.getElementById("em-pro-offers")) {
      var wrap = document.createElement("div");
      wrap.id = "em-pro-offers";
      wrap.innerHTML =
        "<div style='border:2px dashed #e91e63;border-radius:12px;padding:12px;margin-bottom:14px;background:#fff;'>" +
        "<div style='font-weight:bold;color:#d81b60;font-size:16px;margin-bottom:8px;'>🔥 स्पेशल धमाका ऑफर (कम से कम ₹ खरीद की शर्त पर)</div>" +
        "<input id='em-of-title' value='🔥 ₹9 चीनी धमाका' style='width:100%;padding:8px;margin-bottom:6px;border:1px solid #ccc;border-radius:6px;box-sizing:border-box;'>" +
        "<input id='em-of-item' value='1Kg चीनी (₹9 ऑफर)' style='width:100%;padding:8px;margin-bottom:6px;border:1px solid #ccc;border-radius:6px;box-sizing:border-box;'>" +
        "<div style='display:flex;gap:6px;margin-bottom:8px;'>" +
        "<input id='em-of-price' value='9' style='width:50%;padding:8px;border:1px solid #ccc;border-radius:6px;'>" +
        "<input id='em-of-min' value='599' style='width:50%;padding:8px;border:1px solid #ccc;border-radius:6px;'></div>" +
        "<div style='display:flex;gap:6px;'>" +
        "<button id='em-of-on' style='flex:1;background:#2e7d32;color:#fff;border:none;padding:9px;border-radius:6px;font-weight:bold;'>✅ ऑफर सेव & चालू करें</button>" +
        "<button id='em-of-off' style='flex:1;background:#c62828;color:#fff;border:none;padding:9px;border-radius:6px;font-weight:bold;'>⛔ ऑफर बंद करें</button></div></div>" +
        "<div style='border:2px dashed #ff9800;border-radius:12px;padding:12px;margin-bottom:14px;background:#fff;'>" +
        "<div style='font-weight:bold;color:#e65100;font-size:16px;margin-bottom:8px;'>🖼️ होम-स्क्रीन Welcome Poster (कस्टमर ऐप)</div>" +
        "<input type='file' id='em-poster-file' accept='image/*' style='width:100%;margin-bottom:8px;'>" +
        "<div style='display:flex;gap:6px;'>" +
        "<button id='em-ps-on' style='flex:1;background:#2e7d32;color:#fff;border:none;padding:9px;border-radius:6px;font-weight:bold;'>🚀 Poster Live करें</button>" +
        "<button id='em-ps-off' style='flex:1;background:#c62828;color:#fff;border:none;padding:9px;border-radius:6px;font-weight:bold;'>⛔ Poster बंद करें</button></div></div>";
      offerHead.parentElement.parentElement.insertBefore(wrap, offerHead.parentElement);

      document.getElementById("em-of-on").onclick = function () {
        var d = { active: true, title: document.getElementById("em-of-title").value, item: document.getElementById("em-of-item").value, price: Number(document.getElementById("em-of-price").value), minOrder: Number(document.getElementById("em-of-min").value) };
        fetch(DB + "/settings/sugarOffer.json", { method: "PUT", body: JSON.stringify(d) }).then(function () { alert("✅ स्पेशल ऑफर चालू हो गया!"); });
      };
      document.getElementById("em-of-off").onclick = function () {
        fetch(DB + "/settings/sugarOffer/active.json", { method: "PUT", body: "false" }).then(function () { alert("⛔ ऑफर बंद हो गया!"); });
      };
      document.getElementById("em-ps-on").onclick = function () {
        var f = document.getElementById("em-poster-file").files[0];
        if (!f) return alert("पहले Choose file से फोटो चुनें!");
        var r = new FileReader();
        r.onload = function (ev) {
          fetch(DB + "/settings/welcomePoster.json", { method: "PUT", body: JSON.stringify({ active: true, img: ev.target.result }) }).then(function () { alert("✅ Welcome Poster Live हो गया!"); });
        };
        r.readAsDataURL(f);
      };
      document.getElementById("em-ps-off").onclick = function () {
        fetch(DB + "/settings/welcomePoster/active.json", { method: "PUT", body: "false" }).then(function () { alert("⛔ Poster बंद हो गया!"); });
      };
    }

    // 3. Single Page (1/1) Sale & Packing Invoice
    document.querySelectorAll("button").forEach(function (btn) {
      if (btn.innerText.indexOf("2x6 Label") !== -1 && !btn.dataset.invSet) {
        btn.dataset.invSet = "1";
        var card = btn.parentElement.parentElement;
        var fullBtn = document.createElement("button");
        fullBtn.innerText = "📄 Sale & Packing Invoice";
        fullBtn.style.cssText = "background:#6a1b9a;color:#fff;border:none;padding:9px;border-radius:6px;font-weight:bold;margin-top:6px;width:100%;";
        fullBtn.onclick = function () {
          var raw = card.innerText || "";
          var oid = (raw.match(/EM-\d+/) || ["EM-ORDER"])[0];
          var lines = raw.split("\n").filter(function (l) {
            return l.trim() && l.indexOf("2x6") === -1 && l.indexOf("Dispatch") === -1 && l.indexOf("Assign") === -1 && l.indexOf("Invoice") === -1;
          });
          var w = window.open("", "_blank");
          w.document.write("<html><head><style>@page{size:A4;margin:8mm;}body{font-family:Arial,sans-serif;margin:0;padding:18px;border:2px solid #000;height:265mm;box-sizing:border-box;}h2{text-align:center;margin:0 0 10px;border-bottom:2px solid #000;padding-bottom:8px;font-size:20px;}.row{margin:8px 0;font-size:14px;line-height:1.5;}.tot{font-size:17px;font-weight:bold;margin-top:14px;border-top:1px solid #000;padding-top:8px;}</style></head><body>" +
            "<h2>EXPRESS MART — SALE & PACKING INVOICE</h2>" +
            "<div class='row'><b>Order ID:</b> " + oid + " | <b>Date:</b> " + new Date().toLocaleDateString("en-IN") + "</div>" +
            lines.map(function (x) { return "<div class='row'>" + x + "</div>"; }).join("") +
            "<div class='tot'>100% Open-Box Delivery • Helpline: 9278189704 (Kauriram 273413)</div>" +
            "<script>window.print();<\/script></body></html>");
          w.document.close();
        };
        card.appendChild(fullBtn);
      }
    });

    // 4. Customer Return Requests in Admin
    if (!document.getElementById("em-admin-returns")) {
      var rBox = document.createElement("div");
      rBox.id = "em-admin-returns";
      rBox.style.cssText = "background:#fce4ec;border:2px solid #c2185b;border-radius:10px;padding:10px;margin:10px;font-family:sans-serif;";
      rBox.innerHTML = "<div style='font-weight:bold;color:#880e4f;'>🔄 Customer Return Requests</div><div id='em-adm-ret-list' style='font-size:13px;margin-top:5px;'>कोई नई Return रिक्वेस्ट नहीं है।</div>";
      document.body.insertBefore(rBox, document.body.children[1] || document.body.firstChild);

      fetch(DB + "/returns.json").then(function (r) { return r.json(); }).then(function (data) {
        if (!data) return;
        var out = "";
        Object.keys(data).forEach(function (k) {
          var it = data[k];
          if (it) {
            out += "<div style='background:#fff;padding:8px;border-radius:6px;margin-top:6px;border-left:4px solid #c2185b;'>" +
              "<b>" + (it.orderId || k) + "</b> • " + (it.name || "Customer") + " (" + (it.phone || "") + ") - <b>" + (it.status || "Pending") + "</b><br>" +
              "सामान: " + (it.item || it.product || "Item") + "<br>" +
              "<button onclick=\"fetch('" + DB + "/returns/" + k + "/status.json',{method:'PUT',body:'\\\"Approved\\\"'}).then(()=>alert('✅ Return Approved!'))\" style='background:#2e7d32;color:#fff;border:none;padding:6px 10px;border-radius:5px;margin-top:5px;font-weight:bold;'>✅ Approve Return</button></div>";
          }
        });
        if (out) document.getElementById("em-adm-ret-list").innerHTML = out;
      });
    }
  }, 1500);
})();
/* EXPRESS MART PERFECT SYSTEM v5 - PART 3 (DELIVERY: OUT FOR DELIVERY + WHATSAPP + APPROVED RETURNS) */
(function () {
  var isDel = location.href.indexOf("delivery") !== -1 || document.title.indexOf("Delivery") !== -1 || document.title.indexOf("Rider") !== -1;
  if (!isDel) return;
  var DB = window.EM_SYS.db;
  var h = window.EM_SYS.h;

  setInterval(function () {
    if (!document.getElementById("em-del-panel")) {
      var box = document.createElement("div");
      box.id = "em-del-panel";
      box.style.cssText = "background:#e8f5e9;border:2px solid #2e7d32;border-radius:10px;padding:12px;margin:10px;font-family:sans-serif;";
      box.innerHTML =
        "<div style='font-weight:bold;color:#1b5e20;font-size:15px;'>🚚 Out for Delivery & WhatsApp</div>" +
        "<div id='em-del-orders' style='font-size:13px;margin-top:6px;color:#333;'>कोई पेंडिंग डिलीवरी नहीं है।</div>" +
        "<hr style='margin:10px 0;border:none;border-top:1px solid #a5d6a7;'>" +
        "<div style='font-weight:bold;color:#0d47a1;font-size:15px;'>🔄 Admin Approved Return Pickups</div>" +
        "<div id='em-ret-list' style='font-size:13px;margin-top:6px;color:#333;'>कोई Approved Return नहीं है।</div>";
      document.body.insertBefore(box, document.body.children[1] || document.body.firstChild);

      // 1. Firebase se Active Orders lana (Out for Delivery + WhatsApp ke liye)
      fetch(DB + "/orders.json").then(function (r) { return r.json(); }).then(function (data) {
        if (!data) return;
        var out = "";
        Object.keys(data).forEach(function (k) {
          var o = data[k];
          if (o && o.status !== "Delivered" && o.status !== "Cancelled") {
            var oid = o.orderId || o.id || k;
            var ph = String(o.phone || o.mobile || "").replace(/\D/g, "").slice(-10);
            out += "<div style='background:#fff;padding:8px;border-radius:6px;margin-top:6px;border-left:4px solid #2e7d32;'>" +
              "<b>" + oid + "</b> • " + (o.name || "Customer") + " (" + ph + ")<br>" +
              "पता: " + (o.address || "Kauriram 273413") + "<br>" +
              "<button onclick=\"window.emOutForDel('" + k + "','" + oid + "','" + ph + "')\" style='background:#25D366;color:#fff;border:none;padding:8px;border-radius:6px;font-weight:bold;margin-top:6px;width:100%;'>🚚 Out for Delivery + WhatsApp</button></div>";
          }
        });
        if (out) document.getElementById("em-del-orders").innerHTML = out;
      });

      // 2. Admin Approved Returns lana
      fetch(DB + "/returns.json").then(function (r) { return r.json(); }).then(function (data) {
        if (!data) return;
        var rOut = "";
        Object.keys(data).forEach(function (k) {
          var it = data[k];
          if (it && (it.status === "Approved" || it.approved === true)) {
            rOut += "<div style='background:#fff;padding:8px;border-radius:6px;margin-top:6px;border-left:4px solid #1976d2;'>" +
              "<b>ID: " + (it.orderId || k) + "</b> • " + (it.name || "Customer") + " (" + (it.phone || "") + ")<br>" +
              "सामान: " + (it.item || it.product || "Return") + "</div>";
          }
        });
        if (rOut) document.getElementById("em-ret-list").innerHTML = rOut;
      });
    }
  }, 1500);

  window.emOutForDel = function (key, oid, ph) {
    fetch(DB + "/orders/" + key + "/status.json", { method: "PUT", body: JSON.stringify("Out for Delivery") });
    if (ph.length === 10) {
      var m = encodeURIComponent("नमस्ते! आपका Express Mart (Kauriram) का ऑर्डर (" + oid + ") Out for Delivery हो गया है। हमारा डिलीवरी पार्टनर जल्द ही आपके पते पर पहुँच रहा है। 100% Open-Box Delivery उपलब्ध है।");
      window.open(h + "wa.me/91" + ph + "?text=" + m, "_blank");
    }
  };
})();
