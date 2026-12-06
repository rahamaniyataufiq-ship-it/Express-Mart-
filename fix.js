var DB_URL = ""; // Apna Firebase link yahan daalein (optional)

function syncCloudOrder(o) {
  if (!DB_URL) return;
  fetch(DB_URL.replace(/\/$/, "") + "/orders/" + o.trackingId + ".json", { method: "PUT", body: JSON.stringify(o) }).catch(function() {});
}

function sendPhoneNotif(title, body) {
  if ("Notification" in window && Notification.permission === "granted") {
    try { new Notification(title, { body: body }); } catch (e) {}
  }
}

function goWa() {
  var box = document.querySelector(".box");
  var txt = box ? box.innerText : "";
  var tid = (txt.match(/EM-\d+/) || ["EM-" + Math.floor(100000 + Math.random() * 900000)])[0];
  var item = (txt.match(/Item:\s*(.+)/) || [0, "Express Mart Product"])[1].trim();
  var det = (txt.match(/Details:\s*(.+)/) || [0, ""])[1].trim();
  var cust = (txt.match(/Customer:\s*([^\n]+)/) || [0, "Customer"])[1].trim();
  var addr = (txt.match(/Address:\s*([^\n]+)/) || [0, "Bansgaon, UP"])[1].trim();
  var amt = (item.match(/Rs\.?\s*(\d+)/i) || [0, "299"])[1];
  var mode = document.getElementById("paySel") ? document.getElementById("paySel").value : "COD";

  var list = JSON.parse(localStorage.getItem("em_orders") || "[]");
  var newOrd = { trackingId: tid, item: item + (det ? " (" + det + ")" : ""), customerName: cust, address: addr, total: amt, paymentMode: mode, status: "Confirmed", expDate: "24-48 Hours me" };
  if (!list.some(function(o) { return o.trackingId === tid; })) {
    list.unshift(newOrd);
    localStorage.setItem("em_orders", JSON.stringify(list));
    syncCloudOrder(newOrd);
  }
  sendPhoneNotif("Order Confirmed! (" + tid + ")", item + " - Rs." + amt);

  box.innerHTML = '<div style="text-align:center;padding:15px 5px">' +
    '<div style="font-size:42px;margin-bottom:8px">🎉</div>' +
    '<h2 style="color:#16a34a;margin-bottom:4px">Order Confirmed!</h2>' +
    '<p style="font-size:13px;color:#333;margin-bottom:10px">Tracking ID: <b>' + tid + '</b><br>Payment: <b>' + mode + ' (Rs.' + amt + ')</b><br>Expected Delivery: <b>24-48 Hours</b></p>' +
    '<button class="btn-blue" onclick="openMyOrdersBox()">📦 Track My Order</button>' +
    '<button class="btn" onclick="showHome()">Continue Shopping</button></div>';
}

function applyEmCoupon() {
  if (JSON.parse(localStorage.getItem("em_orders") || "[]").length > 0) return alert("Yeh offer sirf First Order ke liye hai.");
  var cfg = JSON.parse(localStorage.getItem("em_disc_cfg") || '{"active":true,"pct":40,"code":"EXPRESS50"}');
  var inC = (document.getElementById("cpnIn").value || "").trim().toUpperCase(), vC = (cfg.code || "EXPRESS50").trim().toUpperCase();
  if (!cfg.active || inC !== vC) return alert("Sahi Coupon Code dalein: " + vC);
  var box = document.querySelector(".box"); if (!box || box.dataset.cpnDone) return;
  var m = box.innerHTML.match(/Rs\.?\s*(\d+)/i); if (!m) return;
  var newP = Math.max(1, Math.round(Number(m[1]) * (1 - (Number(cfg.pct) || 0) / 100)));
  box.innerHTML = box.innerHTML.replace(/Rs\.?\s*\d+/gi, "Rs." + newP); box.dataset.cpnDone = "1";
  var u = document.querySelector("#upiBox a"); if (u) { u.href = u.href.replace(/am=\d+/, "am=" + newP); u.innerText = "Pay Rs." + newP + " via UPI App"; }
  alert("First Order Discount lag gaya! Naya Price: Rs." + newP);
}
window.openMyOrdersBox = function() {
  var o = JSON.parse(localStorage.getItem("em_orders") || "[]");
  var prods = (typeof DATA !== "undefined" && Array.isArray(DATA)) ? DATA : [];
  var html = o.length ? o.map(function(x) {
    var img = x.img || "";
    if (!img && prods.length) {
      var found = prods.find(function(p) { return x.item && x.item.indexOf(p.n) !== -1; });
      if (found && found.imgs && found.imgs[0]) img = found.imgs[0];
    }
    var imgTag = img ? '<img src="' + img + '" style="width:65px;height:65px;object-fit:cover;border-radius:6px;border:1px solid #ddd;flex-shrink:0">' : '';
    var st = x.status || "Confirmed", exp = x.expDate || "24-48 Hours me";
    var step = 1;
    if (st.indexOf("Dispatched") !== -1) step = 2;
    if (st.indexOf("Out") !== -1) step = 3;
    if (st.indexOf("Delivered") !== -1) step = 4;

    var bar = '<div style="display:flex;justify-content:space-between;font-size:10px;margin-top:8px;padding-top:6px;border-top:1px solid #eee;text-align:center">' +
      '<div style="color:#16a34a;font-weight:bold">✅ Confirmed</div>' +
      '<div style="color:' + (step >= 2 ? '#16a34a;font-weight:bold' : '#94a3b8') + '">📦 Dispatched</div>' +
      '<div style="color:' + (step >= 3 ? '#16a34a;font-weight:bold' : '#94a3b8') + '">🚚 Out for Del</div>' +
      '<div style="color:' + (step >= 4 ? '#16a34a;font-weight:bold' : '#94a3b8') + '">🎉 Delivered</div></div>';

    return '<div style="border:1px solid #cbd5e1;padding:10px;border-radius:8px;margin-top:10px;font-size:12px;background:#fff">' +
      '<div style="display:flex;gap:10px;align-items:center">' + imgTag +
      '<div style="flex:1"><b>' + x.trackingId + '</b> • <span style="color:#2563eb;font-weight:bold">' + st + '</span><br>' +
      '<b>Item:</b> ' + x.item + '<br><b>Price:</b> Rs.' + x.total + ' (' + (x.paymentMode || "COD") + ')<br>' +
      '<span style="color:#16a34a;font-weight:bold">📅 Delivery Date: ' + exp + '</span></div></div>' + bar +
      '<div style="display:flex;gap:8px;margin-top:8px">' +
      '<button onclick="reqReturn(\'' + x.trackingId + '\',\'Return\')" style="flex:1;background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5;padding:6px;border-radius:5px;font-size:11px;font-weight:bold">↩️ Return</button>' +
      '<button onclick="reqReturn(\'' + x.trackingId + '\',\'Replacement\')" style="flex:1;background:#e0f2fe;color:#0369a1;border:1px solid #7dd3fc;padding:6px;border-radius:5px;font-size:11px;font-weight:bold">🔄 Replacement</button>' +
      '</div></div>';
  }).join("") : '<p style="color:#666;margin-top:8px">Abhi koi order nahi hai.</p>';
  document.getElementById("main").innerHTML = '<div class="box"><h3 style="color:#2874f0">📦 My Orders & Live Tracking (' + o.length + ')</h3>' + html + '</div>';
};

window.reqReturn = function(tid, type) {
  var overlay = document.createElement("div"); overlay.id = "retModal";
  overlay.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.7);z-index:9999;display:flex;align-items:center;justify-content:center;padding:15px";
  overlay.innerHTML = '<div style="background:#fff;border-radius:10px;max-width:350px;width:100%;padding:16px"><h3 style="color:#b91c1c;margin-bottom:8px">' + type + ' Request (' + tid + ')</h3><input id="retReason" placeholder="Karan likhein (Size/Damage)"><input type="file" id="retPhoto" accept="image/*"><div id="retPrev" style="margin-top:8px;text-align:center"></div><div style="display:flex;gap:8px;margin-top:12px"><button onclick="document.getElementById(\'retModal\').remove()" style="flex:1;background:#eee;border:none;padding:9px;border-radius:5px">Cancel</button><button onclick="submitRet(\'' + tid + '\',\'' + type + '\')" class="btn-green" style="flex:1;margin:0">Submit</button></div></div>';
  document.body.appendChild(overlay);
  document.getElementById("retPhoto").onchange = function(e) {
    var f = e.target.files[0]; if (!f) return;
    var r = new FileReader(); r.onload = function(ev) {
      var im = new Image(); im.onload = function() {
        var cv = document.createElement("canvas"); cv.width = 400; cv.height = 400; cv.getContext("2d").drawImage(im, 0, 0, 400, 400);
        window._retImg = cv.toDataURL("image/jpeg", 0.7);
        document.getElementById("retPrev").innerHTML = '<img src="' + window._retImg + '" style="width:100px;height:100px;object-fit:cover;border-radius:6px">';
      }; im.src = ev.target.result;
    }; r.readAsDataURL(f);
  };
};

window.submitRet = function(tid, type) {
  var rsn = (document.getElementById("retReason").value || "").trim(); if (!rsn) return alert("Karan likhein!");
  var list = JSON.parse(localStorage.getItem("em_orders") || "[]");
  for (var i = 0; i < list.length; i++) if (list[i].trackingId === tid) { list[i].status = type + " Requested"; list[i].reason = rsn; list[i].returnImg = window._retImg || ""; syncCloudOrder(list[i]); break; }
  localStorage.setItem("em_orders", JSON.stringify(list));
  document.getElementById("retModal").remove(); openMyOrdersBox();
  alert("Aapki " + type + " Request darj ho gayi hai!");
};
window.setDispatchInfo = function(tid) {
  var dt = prompt("Customer ko kis tarikh tak parcel milega? (Jaise: 9 Dec 2026):", "Kal (24 Hours me)");
  if (!dt) return;
  var list = JSON.parse(localStorage.getItem("em_orders") || "[]");
  for (var i = 0; i < list.length; i++) if (list[i].trackingId === tid) { list[i].status = "Dispatched"; list[i].expDate = dt; syncCloudOrder(list[i]); break; }
  localStorage.setItem("em_orders", JSON.stringify(list));
  alert("Order " + tid + " Dispatched ho gaya! Date: " + dt);
  var sec = document.getElementById("secAdmin"); if (sec) sec.remove();
};

window.mkLbl = function(id) {
  id = (id || "").trim().toUpperCase(); if (!id) return alert("Tracking ID dalein!");
  var cId = id.replace(/[^A-Z0-9]/g, ""), o = JSON.parse(localStorage.getItem("em_orders") || "[]").find(function(x) { return (x.trackingId || "").toUpperCase().replace(/[^A-Z0-9]/g, "") === cId; }) || { trackingId: id, customerName: "Customer", address: "Bansgaon, UP", item: "Express Mart Product", total: "299", paymentMode: "COD" };
  var qr = (typeof drawQR === "function") ? drawQR(o.trackingId) : "";
  window._lbl = { id: o.trackingId, name: o.customerName, addr: o.address, item: o.item, total: o.total, mode: o.paymentMode || "COD", qr: qr };
  document.getElementById("lblOut").innerHTML = '<div style="border:2px solid #000;padding:10px;border-radius:6px;margin-top:10px;background:#fff"><div style="display:flex;justify-content:space-between;border-bottom:2px solid #000;padding-bottom:6px"><div><b>EXPRESS MART</b></div><div><b>' + (o.paymentMode || "COD") + ' • Rs.' + o.total + '</b></div></div><div style="display:flex;justify-content:space-between;align-items:center;margin:8px 0"><div style="font-size:13px;font-weight:bold">To: ' + o.customerName + '<br>Address: ' + o.address + '<br>Item: ' + o.item + '</div><img src="' + qr + '" style="width:80px;height:80px"></div><button type="button" class="btn-green" onclick="dlLbl()">📥 Download Label Photo</button></div>';
};

window.dlLbl = function() {
  var d = window._lbl; if (!d) return; var cv = document.createElement("canvas"); cv.width = 600; cv.height = 340; var x = cv.getContext("2d");
  x.fillStyle = "#fff"; x.fillRect(0, 0, 600, 340); x.strokeStyle = "#000"; x.lineWidth = 4; x.strokeRect(10, 10, 580, 320);
  x.fillStyle = "#000"; x.font = "bold 24px Arial"; x.fillText("EXPRESS MART (AWB: " + d.id + ")", 25, 48);
  x.font = "bold 20px Arial"; x.fillText(d.mode + " • Rs." + d.total, 25, 80);
  x.font = "bold 19px Arial"; x.fillText("Deliver To: " + d.name, 25, 125);
  x.font = "bold 16px Arial"; x.fillText("Address: " + (d.addr || "").slice(0, 38), 25, 160); x.fillText("Item: " + (d.item || "").slice(0, 38), 25, 195);
  x.font = "14px Arial"; x.fillText("Return: Express Mart, Bansgaon, UP", 25, 240);
  var im = new Image(); im.onload = function() { x.drawImage(im, 455, 105, 120, 120); var a = document.createElement("a"); a.download = "Label_" + d.id + ".png"; a.href = cv.toDataURL(); a.click(); }; im.src = d.qr;
};

function handleAdminRet(tid, status) {
  var list = JSON.parse(localStorage.getItem("em_orders") || "[]");
  for (var i = 0; i < list.length; i++) if (list[i].trackingId === tid) { list[i].status = status; syncCloudOrder(list[i]); break; }
  localStorage.setItem("em_orders", JSON.stringify(list));
  var box = document.getElementById("secAdmin"); if (box) box.remove();
}

setInterval(function() {
  var p = document.getElementById("emPay");
  if (p && !document.getElementById("cpnBox")) { var d = document.createElement("div"); d.id = "cpnBox"; d.style.cssText = "background:#fffbeb;border:1px dashed #f59e0b;padding:8px;border-radius:6px;margin-bottom:8px"; d.innerHTML = '<b style="font-size:12px;color:#b45309">First Order Coupon:</b><div style="display:flex;gap:6px;margin-top:4px"><input id="cpnIn" placeholder="EXPRESS50" style="margin:0;padding:6px;font-size:12px"><button type="button" onclick="applyEmCoupon()" style="background:#f59e0b;border:none;padding:0 12px;border-radius:5px;font-weight:bold">Apply</button></div>'; p.parentNode.insertBefore(d, p); }
  var m = document.getElementById("main");
  if (m && m.innerText.indexOf("Add Product") !== -1 && !document.getElementById("secAdmin")) {
    var o = JSON.parse(localStorage.getItem("em_orders") || "[]");
    var list = o.map(function(x) { return '<div style="border:1px solid #ddd;padding:8px;border-radius:6px;margin-top:6px;display:flex;justify-content:space-between;align-items:center"><div><b>' + x.trackingId + '</b> • <small style="color:#16a34a">' + (x.status || "Confirmed") + '</small><br><small>' + x.customerName + ' • Rs.' + x.total + '</small></div><div style="display:flex;gap:4px"><button style="background:#ea580c;color:#fff;border:none;padding:5px 7px;border-radius:4px;font-size:11px;font-weight:bold" onclick="setDispatchInfo(\'' + x.trackingId + '\')">📦 Dispatch</button><button class="btn-blue" style="width:auto;margin:0;padding:5px 8px" onclick="mkLbl(\'' + x.trackingId + '\')">Print</button></div></div>'; }).join("") || '<p style="font-size:12px;color:#666">Abhi koi order nahi hai.</p>';

    var reqs = o.filter(function(x) { return x.status && x.status.indexOf("Requested") !== -1; });
    var reqHtml = reqs.map(function(x) {
      var imgH = x.returnImg ? '<div style="margin:5px 0"><img src="' + x.returnImg + '" style="width:95px;height:95px;object-fit:cover;border-radius:6px;border:1px solid #ef4444"></div>' : '';
      return '<div style="border:1px solid #fca5a5;background:#fef2f2;padding:8px;border-radius:6px;margin-top:6px;font-size:12px"><b>' + x.trackingId + '</b> • <span style="color:#b91c1c">' + x.status + '</span><br><b>Customer:</b> ' + x.customerName + '<br><b>Reason:</b> ' + (x.reason || "N/A") + imgH + '<div style="display:flex;gap:6px;margin-top:6px"><button onclick="handleAdminRet(\'' + x.trackingId + '\',\'Return Approved\')" style="flex:1;background:#16a34a;color:#fff;border:none;padding:5px;border-radius:4px">Approve</button><button onclick="handleAdminRet(\'' + x.trackingId + '\',\'Return Rejected\')" style="flex:1;background:#dc2626;color:#fff;border:none;padding:5px;border-radius:4px">Reject</button></div></div>';
    }).join("") || '<p style="font-size:12px;color:#666">Koi Return request nahi hai.</p>';

    var w = document.createElement("div"); w.id = "secAdmin";
    w.innerHTML = '<div class="box" style="border:2px solid #dc2626"><h3 style="color:#b91c1c">↩️ Return & Replacement (' + reqs.length + ')</h3>' + reqHtml + '</div>' +
      '<div class="box" style="border:2px solid #2874f0"><h3 style="color:#2874f0">🚚 Dispatch & Shipping Label (' + o.length + ')</h3><input id="tidIn" placeholder="EM-XXXXXX"><button class="btn-blue" onclick="mkLbl(document.getElementById(\'tidIn\').value)">Generate Label</button>' + list + '<div id="lblOut"></div></div>';
    m.insertBefore(w, m.firstChild);
  }
}, 400);
