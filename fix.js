function sendPhoneNotif(title, body) {
  if (!("Notification" in window)) return;
  if (Notification.permission === "granted") {
    try { new Notification(title, { body: body, icon: "https://flaticon.com" }); } catch (e) {}
  } else if (Notification.permission !== "denied") {
    Notification.requestPermission().then(function(p) {
      if (p === "granted") {
        try { new Notification(title, { body: body, icon: "https://flaticon.com" }); } catch (e) {}
      }
    });
  }
}

function goWa() {
  var txt = document.querySelector(".box p").innerText;
  var lines = txt.split("\n");
  var tid = (lines[0] || "").replace("Tracking ID:", "").trim();
  var item = (lines[1] || "").replace("Item:", "").trim();
  var det = (lines[2] || "").replace("Details:", "").trim();
  var custLine = (lines[3] || "").replace("Customer:", "").trim();
  var name = custLine.split("(")[0].trim();
  var phone = (custLine.split("(")[1] || "").replace(")", "").trim();
  var addr = (lines[4] || "").replace("Address:", "").trim();
  var mode = document.getElementById("paySel") ? document.getElementById("paySel").value : "COD";
  var list = JSON.parse(localStorage.getItem("em_orders") || "[]");
  if (tid && !list.some(function(o) { return o.trackingId === tid; })) {
    list.unshift({ trackingId: tid, item: item + (det ? " (" + det + ")" : ""), customerName: name, phone: phone, address: addr, total: (item.match(/Rs\.?\s*(\d+)/i) || [0, "299"])[1], paymentMode: mode });
    localStorage.setItem("em_orders", JSON.stringify(list));
    localStorage.setItem("orders", JSON.stringify(list));
  }
  sendPhoneNotif("Order Confirmed! (" + tid + ")", item + " - 24Hr Express Delivery");
  window.location.href = "whatsapp://send?phone=919278189704&text=" + encodeURIComponent(txt + "\nPayment: " + mode);
}

function applyEmCoupon() {
  var pastOrders = JSON.parse(localStorage.getItem("em_orders") || "[]");
  if (pastOrders.length > 0) return alert("Sorry! Yeh discount offer sirf aapke First Order ke liye hai.");
  var cfg = JSON.parse(localStorage.getItem("em_disc_cfg") || '{"active":true,"pct":40,"code":"EXPRESS50"}');
  var inCode = (document.getElementById("cpnIn").value || "").trim().toUpperCase();
  var validCode = (cfg.code || "EXPRESS50").trim().toUpperCase();
  if (!cfg.active) return alert("Abhi koi offer chalu nahi hai.");
  if (inCode !== validCode) return alert("Galat Coupon Code! Sahi code: " + validCode);
  var box = document.querySelector(".box");
  if (!box || box.dataset.cpnDone) return alert("Coupon pehle hi lag chuka hai!");
  var m = box.innerHTML.match(/Rs\.?\s*(\d+)/i);
  if (!m) return;
  var oldP = Number(m[1]);
  var newP = Math.max(1, Math.round(oldP - (oldP * (Number(cfg.pct) || 0) / 100)));
  box.innerHTML = box.innerHTML.replace(/Rs\.?\s*\d+/gi, "Rs." + newP);
  box.dataset.cpnDone = "1";
  var upiBtn = document.querySelector("#upiBox a");
  if (upiBtn) {
    upiBtn.href = upiBtn.href.replace(/am=\d+/, "am=" + newP);
    upiBtn.innerText = "Pay Rs." + newP + " via UPI App";
  }
  alert("Badhai ho! First Order par " + cfg.pct + "% Discount lag gaya. Naya Price: Rs." + newP);
}

function setReqStatus(tid, st) {
  var list = JSON.parse(localStorage.getItem("em_orders") || "[]");
  for (var i = 0; i < list.length; i++) {
    if (list[i].trackingId === tid) { list[i].status = st; break; }
  }
  localStorage.setItem("em_orders", JSON.stringify(list));
  var old = document.getElementById("secretAdminBox");
  if (old) old.remove();
}

function showOfferPopup() {
  var cfg = JSON.parse(localStorage.getItem("em_disc_cfg") || '{"active":true,"title":"MEGA SALE","pct":40,"code":"EXPRESS50"}');
  if (!cfg.active) return;
  sendPhoneNotif("Express Mart: " + cfg.title, "First Order par " + cfg.pct + "% OFF! Code: " + cfg.code);
  var key = cfg.title + "_" + cfg.pct + "_" + cfg.code;
  if (sessionStorage.getItem("em_pop_seen") === key) return;
  sessionStorage.setItem("em_pop_seen", key);

  var pop = document.createElement("div");
  pop.id = "emOfferPop";
  pop.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.65);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px";
  pop.innerHTML = '<div style="background:#fff;border-radius:12px;max-width:340px;width:100%;padding:20px;text-align:center;position:relative;box-shadow:0 10px 25px rgba(0,0,0,0.3);border:3px solid #ff512f">' +
    '<button onclick="document.getElementById(\'emOfferPop\').remove()" style="position:absolute;top:8px;right:10px;background:#eee;border:none;border-radius:50%;width:26px;height:26px;font-weight:bold;cursor:pointer">X</button>' +
    '<div style="background:#ffe500;color:#000;display:inline-block;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:bold;margin-bottom:8px">NEW OFFER & STOCK ALERT</div>' +
    '<h2 style="color:#dd2476;font-size:20px;margin-bottom:4px">' + cfg.title + '</h2>' +
    '<p style="font-size:14px;color:#333;margin-bottom:10px">First Order par paayein <b>' + cfg.pct + '% Extra Discount!</b><br><small style="color:#2e7d32">⚡ 24Hr Fast Delivery • 100% Genuine</small></p>' +
    '<div style="background:#fffbeb;border:1px dashed #f59e0b;padding:8px;border-radius:6px;margin-bottom:12px;font-size:13px">Coupon Code: <b style="color:#b45309">' + cfg.code + '</b></div>' +
    '<button onclick="navigator.clipboard.writeText(\'' + cfg.code + '\');alert(\'Code ' + cfg.code + ' Copied!\');document.getElementById(\'emOfferPop\').remove()" class="btn-green" style="margin:0;padding:10px;font-size:14px">Copy Code & Shop Now</button></div>';
  document.body.appendChild(pop);
}
setTimeout(showOfferPopup, 1200);

setInterval(function() {
  var navBtns = document.querySelectorAll(".nav button");
  for (var i = 0; i < navBtns.length; i++) {
    if (navBtns[i].innerText && navBtns[i].innerText.indexOf("Print Label") !== -1) navBtns[i].style.display = "none";
  }

  var payDiv = document.getElementById("emPay");
  if (payDiv && !document.getElementById("cpnBox")) {
    var d = document.createElement("div");
    d.id = "cpnBox";
    d.style.cssText = "background:#fffbeb;border:1px dashed #f59e0b;padding:8px;border-radius:6px;margin-bottom:8px";
    d.innerHTML = '<b style="font-size:12px;color:#b45309">First Order Coupon Code:</b><div style="display:flex;gap:6px;margin-top:4px"><input id="cpnIn" placeholder="Code dalein (e.g. EXPRESS50)" style="margin:0;padding:6px;font-size:12px"><button type="button" onclick="applyEmCoupon()" style="background:#f59e0b;color:#000;border:none;padding:0 12px;border-radius:5px;font-weight:bold;font-size:12px">Apply</button></div>';
    payDiv.parentNode.insertBefore(d, payDiv);
  }

  var m = document.getElementById("main");
  if (m && m.innerText.indexOf("Add Product") !== -1 && !document.getElementById("secretAdminBox")) {
    var o = JSON.parse(localStorage.getItem("em_orders") || "[]");
    var lblList = o.length ? o.map(function(x) {
      return '<div style="border:1px solid #ddd;padding:8px;border-radius:6px;margin-top:6px;display:flex;justify-content:space-between;align-items:center"><div><b>' + x.trackingId + '</b><br><small>' + x.customerName + ' • Rs.' + x.total + ' (' + (x.paymentMode || "COD") + ')</small></div><button class="btn-blue" style="width:auto;margin:0;padding:5px 10px" onclick="mkLbl(\'' + x.trackingId + '\')">Print</button></div>';
    }).join("") : '<p style="color:#666;font-size:12px;margin-top:6px">Abhi koi order nahi hai.</p>';

    var reqs = o.filter(function(x) { return x.status && x.status.indexOf("Requested") !== -1; });
    var reqList = reqs.length ? reqs.map(function(x) {
      return '<div style="border:1px solid #fca5a5;background:#fef2f2;padding:8px;border-radius:6px;margin-top:6px;font-size:12px"><b>' + x.trackingId + '</b> • <span style="color:#b91c1c">' + x.status + '</span><br><b>Customer:</b> ' + x.customerName + '<div style="display:flex;gap:6px;margin-top:6px"><button onclick="setReqStatus(\'' + x.trackingId + '\',\'Approved\')" style="background:#2e7d32;color:#fff;border:none;padding:4px 8px;border-radius:4px;font-size:11px">Approve</button><button onclick="setReqStatus(\'' + x.trackingId + '\',\'Rejected\')" style="background:#ef4444;color:#fff;border:none;padding:4px 8px;border-radius:4px;font-size:11px">Reject</button></div></div>';
    }).join("") : '<p style="color:#666;font-size:12px;margin-top:6px">Koi nayi Return/Replacement request nahi hai.</p>';

    var wrap = document.createElement("div");
    wrap.id = "secretAdminBox";
    wrap.innerHTML = '<div class="box no-print" style="border:2px solid #2874f0"><h3 style="color:#2874f0">Shipping Label & Ready to Ship (' + o.length + ')</h3><input id="tidIn" placeholder="Enter Tracking ID (EM-XXXXXX)"><button class="btn-blue" onclick="mkLbl(document.getElementById(\'tidIn\').value)">Generate E-Kart Label</button>' + lblList + '<div id="lblOut"></div></div>' +
      '<div class="box no-print" style="border:2px solid #ef4444"><h3 style="color:#b91c1c">Return & Replacement Requests (' + reqs.length + ')</h3>' + reqList + '</div>';
    m.insertBefore(wrap, m.firstChild);
  }
}, 400);
window.mkLbl = function(id) {
  id = (id || "").trim().toUpperCase();
  if (!id) return alert("Tracking ID daalein!");
  var cleanId = id.replace(/[^A-Z0-9]/g, "");
  var orders = JSON.parse(localStorage.getItem("em_orders") || "[]");
  var o = orders.find(function(x) {
    return (x.trackingId || "").toUpperCase().replace(/[^A-Z0-9]/g, "") === cleanId;
  }) || { trackingId: id, customerName: "Customer", address: "Bansgaon, UP", item: "Express Mart Product", total: "299", paymentMode: "COD" };

  var realId = o.trackingId || id;
  var qrUrl = (typeof drawQR === "function") ? drawQR(realId) : "";
  document.getElementById("lblOut").innerHTML =
    '<div id="printAreaBox" style="border:2px solid #000;padding:12px;border-radius:6px;margin-top:10px;background:#fff">' +
    '<div style="display:flex;justify-content:space-between;border-bottom:2px solid #000;padding-bottom:6px">' +
    '<div><b style="font-size:16px">EXPRESS MART</b><br><small>E-Kart 24Hr Logistics</small></div>' +
    '<div style="text-align:right"><b>' + (o.paymentMode || "COD") + ' • Rs.' + o.total + '</b><br><small>AWB: ' + realId + '</small></div></div>' +
    '<div style="display:flex;justify-content:space-between;align-items:center;margin:10px 0">' +
    '<div style="font-size:12px;line-height:1.5"><b>To:</b> ' + o.customerName + '<br>' + o.address + '<br><b>Item:</b> ' + o.item + '<br><b>Return:</b> Bansgaon, UP</div>' +
    '<img src="' + qrUrl + '" style="width:85px;height:85px"></div>' +
    '<button type="button" class="btn-green no-print" onclick="printSingleLabel()">🖨️ Print / Save PDF Label</button></div>';
};

window.printSingleLabel = function() {
  var area = document.getElementById("printAreaBox");
  if (!area) return;
  var w = window.open("", "_blank");
  if (w) {
    w.document.write('<html><head><title>Express Mart Label</title><style>body{font-family:Arial,sans-serif;padding:20px}.no-print{display:none!important}</style></head><body>' + area.innerHTML + '<script>window.onload=function(){window.print();}<\/script></body></html>');
    w.document.close();
  } else {
    window.print();
  }
};
