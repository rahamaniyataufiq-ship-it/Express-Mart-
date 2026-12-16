(function(){
  // 1. RAM Cache: बार-बार फ़ोन की मेमोरी पढ़ने से होने वाला हैंग बंद
  var _ram = {};
  var _get = localStorage.getItem.bind(localStorage);
  var _set = localStorage.setItem.bind(localStorage);
  localStorage.getItem = function(k) {
    if (_ram[k] === undefined) _ram[k] = _get(k);
    return _ram[k];
  };
  localStorage.setItem = function(k, v) {
    _ram[k] = String(v);
    return _set(k, v);
  };

  // 2. Scroll Pause: स्क्रॉल करते समय सभी भारी बैकग्राउंड कोड रोकना
  var isScrolling = false, scTimer = null;
  window.addEventListener("scroll", function(){
    isScrolling = true;
    clearTimeout(scTimer);
    scTimer = setTimeout(function(){ isScrolling = false; }, 600);
  }, { passive: true });

  var _si = window.setInterval;
  window.setInterval = function(fn, ms) {
    var s = String(fn || "");
    if (s.indexOf("cssText +=") !== -1 || s.indexOf("syncStoreFromCloud") !== -1) return 0;
    return _si(function(){
      if (!isScrolling && !document.hidden) { try { fn(); } catch(e){} }
    }, Math.max(Number(ms) || 2000, 2500));
  };
})();

(function(){
  var _si = window.setInterval;
  window.setInterval = function(fn, ms) {
    var s = String(fn || "");
    if (s.indexOf("cssText +=") !== -1 || s.indexOf("syncStoreFromCloud") !== -1) return 0;
    return _si(fn, Math.max(Number(ms) || 1000, 1500));
  };
})();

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
(function(){
  var S = String.fromCharCode(47, 47), P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fh-default-rtdb.firebaseio." + "com";

  var st = document.createElement("style");
  st.textContent =
    ".grid{display:grid!important;grid-template-columns:1fr 1fr!important;gap:10px!important;padding:8px!important}" +
    ".card{border-radius:12px!important;padding:10px!important;box-shadow:0 2px 8px rgba(0,0,0,0.09)!important}" +
    ".card img,.p-icon{width:100%!important;height:190px!important;object-fit:contain!important;border-radius:8px!important;background:#f8fafc!important}" +
    ".cats{padding:10px 8px!important;gap:8px!important}" +
    ".cats button{padding:8px 14px!important;font-size:13px!important;border-radius:18px!important}";
  document.head.appendChild(st);

  function getAllCleanProducts() {
    var imgMap = JSON.parse(localStorage.getItem("em_prod_imgs") || "{}");
    var cust = JSON.parse(localStorage.getItem("em_custom_products") || "[]").map(function(cp){
      var arr = (cp.imgs && cp.imgs.length) ? cp.imgs : (imgMap[cp.id] || (cp.img ? [cp.img] : []));
      var sn = cp.sn || ("SN-" + String(cp.id).slice(-4));
      return { id: String(cp.id), sn: sn, section: cp.sec || "normal", category: cp.cat || "General", name: cp.name, mrp: cp.mrp || cp.price, price: cp.price, sizes: cp.sizes ? String(cp.sizes).split(",") : [], colors: cp.colors ? String(cp.colors).split(",") : [], imgs: arr, icon: "📦" };
    });
    var defs = (typeof EM_PRODS !== "undefined" ? EM_PRODS : []).map(function(p){
      var arr = imgMap[String(p.id)] || [];
      return { id: String(p.id), sn: p.sn || ("SN-" + (100 + Number(p.id))), section: p.section || "normal", category: p.category || "General", name: p.name, mrp: p.mrp || p.price, price: p.price || p.g || 299, sizes: p.sizes || [], colors: p.colors || [], imgs: arr, icon: p.icon || "🛍️" };
    });
    return cust.concat(defs);
  }

  var dpZoom = 1;
  window.openFlipkartView = function(pid, imgIdx) {
    var all = getAllCleanProducts();
    var p = all.find(function(x){ return String(x.id) === String(pid); });
    if (!p) return;
    dpZoom = 1;
    var imgs = p.imgs || [];
    var curImg = imgs[imgIdx || 0] || "";
    var off = p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;
    var similars = all.filter(function(x){ return x.section === p.section && String(x.id) !== String(pid); }).slice(0, 8);
    var safeTitle = "(" + p.sn + ") " + String(p.name || "").replace(/'/g, "");

    var modal = document.getElementById("emFkDetailModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "emFkDetailModal";
      modal.style.cssText = "position:fixed;inset:0;background:#fff;z-index:99990;overflow-y:auto;padding-bottom:75px;";
      document.body.appendChild(modal);
    }
    modal.innerHTML = "";
    modal.style.display = "block";

    var top = document.createElement("div");
    top.style.cssText = "display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-bottom:1px solid #e2e8f0;position:sticky;top:0;background:#fff;z-index:10;";
    top.innerHTML = "<button type='button' onclick=\"document.getElementById('emFkDetailModal').style.display='none'\" style='background:#f1f5f9;color:#0f172a;border:none;padding:7px 12px;border-radius:8px;font-weight:bold;font-size:13px'>⬅️ Back</button><span style='font-size:12px;font-weight:bold;color:#2563eb'>" + p.sn + "</span>" + (imgs.length ? "<button type='button' id='fkZBtn' style='background:#eff6ff;color:#2563eb;border:1px solid #bfdbfe;padding:6px 10px;border-radius:8px;font-weight:bold;font-size:12px'>🔍 Zoom</button>" : "<span></span>");
    modal.appendChild(top);

    var stage = document.createElement("div");
    stage.style.cssText = "width:100%;height:340px;background:#f8fafc;display:flex;align-items:center;justify-content:center;overflow:auto;border-bottom:1px solid #f1f5f9;";
    if (curImg) {
      var im = document.createElement("img");
      im.id = "fkMainImg"; im.src = curImg;
      im.style.cssText = "width:100%!important;height:330px!important;object-fit:contain!important;transition:transform 0.2s;";
      im.onclick = function(){ dpZoom = (dpZoom === 1 ? 1.75 : 1); im.style.transform = "scale(" + dpZoom + ")"; };
      stage.appendChild(im);
    } else {
      stage.innerHTML = "<div style='font-size:90px'>" + p.icon + "</div>";
    }
    modal.appendChild(stage);
    var zb = document.getElementById("fkZBtn");
    if (zb) zb.onclick = function(){ var im = document.getElementById("fkMainImg"); if (im) { dpZoom = (dpZoom === 1 ? 1.75 : 1); im.style.transform = "scale(" + dpZoom + ")"; } };

    if (imgs.length > 1) {
      var tr = document.createElement("div");
      tr.style.cssText = "display:flex;gap:8px;padding:10px 12px;overflow-x:auto;border-bottom:1px solid #f1f5f9;";
      imgs.forEach(function(u, i){
        var ti = document.createElement("img");
        ti.src = u;
        ti.style.cssText = "width:54px!important;height:54px!important;object-fit:cover!important;border-radius:8px;border:" + (i === (imgIdx || 0) ? "2.5px solid #2874f0" : "1px solid #cbd5e1") + ";cursor:pointer;";
        ti.onclick = function(){ window.openFlipkartView(pid, i); };
        tr.appendChild(ti);
      });
      modal.appendChild(tr);
    }

    var info = document.createElement("div");
    info.style.padding = "14px";
    info.innerHTML = "<div style='font-size:12px;color:#64748b;font-weight:bold'>" + p.category + " • " + p.sn + "</div>" +
      "<h2 style='font-size:18px;color:#0f172a;margin-top:4px'>" + p.name + "</h2>" +
      "<div style='display:flex;align-items:baseline;gap:8px;margin-top:8px'>" +
        (off > 0 ? "<span style='color:#16a34a;font-weight:bold;font-size:16px'>↓ " + off + "% OFF</span>" : "") +
        (p.mrp > p.price ? "<del style='color:#64748b;font-size:15px'>₹" + p.mrp + "</del>" : "") +
        "<b style='font-size:24px;color:#0f172a'>₹" + p.price + "</b>" +
      "</div>" +
      "<div style='background:#f0fdf4;color:#15803d;padding:7px 10px;border-radius:8px;font-size:12px;font-weight:bold;margin-top:8px'>✔ Free Home Delivery in Kauriram (273413) • COD Available</div>";

    var rowBtns = document.createElement("div");
    rowBtns.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px;";
    var b1 = document.createElement("button");
    b1.type = "button"; b1.textContent = "🛒 Add to Cart";
    b1.style.cssText = "background:#fff;color:#0f172a;border:1.5px solid #cbd5e1;padding:13px;border-radius:10px;font-weight:bold;font-size:14px;";
    b1.onclick = function(){ if (typeof addProductToSmartCart === "function") addProductToSmartCart(pid, safeTitle, p.price, ""); };
    var b2 = document.createElement("button");
    b2.type = "button"; b2.textContent = "⚡ Buy Now";
    b2.style.cssText = "background:#ffc200;color:#0f172a;border:none;padding:13px;border-radius:10px;font-weight:bold;font-size:14px;";
    b2.onclick = function(){ if (typeof addProductToSmartCart === "function") addProductToSmartCart(pid, safeTitle, p.price, ""); modal.style.display = "none"; if (typeof openSmartCartModal === "function") openSmartCartModal(); };
    rowBtns.appendChild(b1); rowBtns.appendChild(b2);
    info.appendChild(rowBtns);
    modal.appendChild(info);

    if (similars.length) {
      var ss = document.createElement("div");
      ss.style.cssText = "padding:12px;border-top:6px solid #f1f5f9;";
      ss.innerHTML = "<b style='font-size:15px'>Similar Products</b>";
      var sr = document.createElement("div");
      sr.style.cssText = "display:flex;gap:10px;overflow-x:auto;margin-top:10px;";
      similars.forEach(function(sp){
        var sc = document.createElement("div");
        sc.style.cssText = "min-width:140px;max-width:140px;border:1px solid #e2e8f0;border-radius:10px;padding:8px;background:#fff;cursor:pointer;";
        sc.onclick = function(){ window.openFlipkartView(sp.id, 0); };
        sc.innerHTML = (sp.imgs && sp.imgs[0] ? "<img src='" + sp.imgs[0] + "' style='width:100%!important;height:125px!important;object-fit:contain!important;background:#f8fafc;border-radius:6px'>" : "<div style='height:125px;display:flex;align-items:center;justify-content:center;font-size:40px'>" + sp.icon + "</div>") +
          "<div style='font-size:12px;font-weight:bold;margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>" + sp.name + "</div><div style='font-size:13px;font-weight:bold;color:#16a34a'>₹" + sp.price + "</div>";
        sr.appendChild(sc);
      });
      ss.appendChild(sr);
      modal.appendChild(ss);
    }
  };

  document.addEventListener("click", function(e){
    var card = e.target && e.target.closest ? e.target.closest(".card") : null;
    if (!card || e.target.tagName === "BUTTON" || e.target.tagName === "SELECT" || e.target.tagName === "OPTION") return;
    var btn = card.querySelector("button[onclick]");
    var m = btn && btn.getAttribute("onclick").match(/'([^']+)'/);
    if (m && m[1]) window.openFlipkartView(m[1], 0);
  });

  var lastSent = localStorage.getItem("en_orders") || "[]";
  setInterval(function(){
    var cur = localStorage.getItem("en_orders") || "[]";
    if (cur !== lastSent && cur !== "[]") {
      lastSent = cur;
      fetch(FB + "/sync/en_orders.json").then(function(r){ return r.json(); }).then(function(d){
        var cloud = (d && d.val) ? JSON.parse(d.val) : [];
        var loc = JSON.parse(cur);
        var map = {};
        cloud.concat(loc).forEach(function(o){ var id = String(o && (o.trackingId || o.id) || ""); if (id) map[id] = o; });
        var merged = JSON.stringify(Object.keys(map).map(function(k){ return map[k]; }));
        fetch(FB + "/sync/en_orders.json", { method: "PUT", body: JSON.stringify({ val: merged, t: Date.now() }) });
        fetch(FB + "/orders.json", { method: "PUT", body: merged });
      }).catch(function(){});
    }
  }, 1500);
})();
setInterval(function(){
  document.querySelectorAll(".card").forEach(function(card, idx){
    if (card.querySelector(".em-sn-tag")) return;
    var btn = card.querySelector("button[onclick]");
    var m = btn && btn.getAttribute("onclick").match(/'([^']+)'/);
    var pid = m ? m[1] : String(idx + 1);
    var sn = (pid.length <= 2) ? ("SN-" + (100 + Number(pid))) : ("SN-" + pid.slice(-4));
    var tag = document.createElement("div");
    tag.className = "em-sn-tag";
    tag.textContent = sn;
    tag.style.cssText = "font-size:11px;font-weight:bold;color:#2563eb;margin-top:6px;";
    var img = card.querySelector("img, .p-icon, div[style*='height']");
    if (img && img.parentNode === card) img.insertAdjacentElement("afterend", tag);
    else card.insertBefore(tag, card.firstChild);
    if (btn) {
      var oc = btn.getAttribute("onclick");
      if (oc && oc.indexOf("SN-") === -1) {
        btn.setAttribute("onclick", oc.replace(",'", ",'(" + sn + ") "));
      }
    }
  });
}, 1000);
(function(){
  function hookSmartSearch() {
    var qIn = document.getElementById("q");
    if (!qIn || qIn.dataset.snHooked) return;
    qIn.dataset.snHooked = "1";
    qIn.addEventListener("input", function(){
      var term = (qIn.value || "").toLowerCase().trim();
      setTimeout(function(){
        var cards = document.querySelectorAll(".card");
        if (!term) {
          cards.forEach(function(c){ c.style.display = "flex"; });
          return;
        }
        var allItems = getAllCleanProducts();
        var matchingIds = allItems.filter(function(p){
          return String(p.name || "").toLowerCase().indexOf(term) !== -1 ||
                 String(p.sn || "").toLowerCase().indexOf(term) !== -1 ||
                 String(p.category || "").toLowerCase().indexOf(term) !== -1;
        }).map(function(p){ return String(p.id); });

        if (!cards.length && typeof emShowCatalog === "function") emShowCatalog();
        document.querySelectorAll(".card").forEach(function(c){
          var txt = (c.innerText || "").toLowerCase();
          var btn = c.querySelector("button[onclick]");
          var m = btn && btn.getAttribute("onclick").match(/'([^']+)'/);
          var pid = m ? m[1] : "";
          var show = (txt.indexOf(term) !== -1) || (pid && matchingIds.indexOf(pid) !== -1);
          c.style.display = show ? "flex" : "none";
        });
      }, 80);
    });
  }
  setInterval(hookSmartSearch, 800);
})();
(function(){
  // 1. प्रीमियम Amazon/Flipkart जैसा कार्ड और ऐप डिज़ाइन
  var proCss = document.createElement("style");
  proCss.textContent =
    "body{background:#f4f6f9!important}" +
    ".card select{display:none!important}" +
    ".card{border-radius:12px!important;padding:10px!important;border:1px solid #e2e8f0!important;box-shadow:0 2px 6px rgba(15,23,42,0.05)!important;justify-content:space-between!important;transition:transform 0.15s!important}" +
    ".card:active{transform:scale(0.98)!important}" +
    ".card img,.p-icon{height:185px!important;border-radius:8px!important;background:#f8fafc!important}" +
    ".card .btn,.card .btn-add{background:linear-gradient(180deg,#ffd814,#f7ca00)!important;color:#0f172a!important;border:1px solid #fcd200!important;border-radius:8px!important;font-size:13px!important;padding:9px!important;box-shadow:0 1px 2px rgba(0,0,0,0.08)!important}";
  document.head.appendChild(proCss);

  // 2. हर कार्ड के नाम को साफ़ 2-लाइन में सेट करना और Serial Number को 100% लॉक करना
  setInterval(function(){
    document.querySelectorAll(".card").forEach(function(card, idx){
      var divs = card.querySelectorAll("div");
      divs.forEach(function(d){
        if (!d.children.length && d.textContent.trim().length > 12 && !d.classList.contains("em-sn-tag") && !d.classList.contains("off-tag") && !d.classList.contains("out-tag")) {
          d.style.cssText += ";display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;line-height:1.35;min-height:36px;color:#0f172a;font-weight:600;";
        }
      });
    });
  }, 1200);

  // 3. असली Flipkart जैसा डिटेल पेज (Color/Size Chips + Description & Highlights + Serial No.)
  var prevFk = window.openFlipkartView;
  window.openFlipkartView = function(pid, imgIdx) {
    if (typeof prevFk === "function") prevFk(pid, imgIdx);
    setTimeout(function(){
      var modal = document.getElementById("emFkDetailModal");
      if (!modal) return;
      var cust = JSON.parse(localStorage.getItem("em_custom_products") || "[]");
      var p = cust.find(function(x){ return String(x.id) === String(pid); });
      if (!p && typeof EM_PRODS !== "undefined") p = EM_PRODS.find(function(x){ return String(x.id) === String(pid); });
      if (!p) return;

      var sn = p.sn || (String(pid).length <= 2 ? ("SN-" + (100 + Number(pid))) : ("SN-" + String(pid).slice(-4)));
      var sizes = Array.isArray(p.sizes) ? p.sizes : (p.sizes ? String(p.sizes).split(",").map(function(s){return s.trim();}).filter(Boolean) : []);
      var colors = Array.isArray(p.colors) ? p.colors : (p.colors ? String(p.colors).split(",").map(function(c){return c.trim();}).filter(Boolean) : []);
      var selSize = sizes.length ? sizes.at(0) : "";
      var selColor = colors.length ? colors.at(0) : "";

      var infoDiv = modal.children[modal.children.length - (modal.innerText.indexOf("Similar Products") !== -1 ? 2 : 1)];
      if (!infoDiv || infoDiv.querySelector("#emProDetailSection")) return;

      var sec = document.createElement("div");
      sec.id = "emProDetailSection";
      sec.style.cssText = "margin-top:12px;padding-top:12px;border-top:1px solid #e2e8f0;";

      if (colors.length) {
        var cTitle = document.createElement("div");
        cTitle.style.cssText = "font-size:13px;font-weight:bold;color:#1e293b;margin-bottom:7px;";
        cTitle.textContent = "🎨 Select Color:";
        var cWrap = document.createElement("div");
        cWrap.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;";
        colors.forEach(function(col, idx){
          var btn = document.createElement("button");
          btn.type = "button"; btn.textContent = col;
          btn.style.cssText = "width:auto;margin:0;padding:8px 14px;border-radius:8px;font-size:13px;font-weight:bold;border:2px solid " + (idx === 0 ? "#2563eb" : "#cbd5e1") + ";background:" + (idx === 0 ? "#eff6ff" : "#fff") + ";color:#0f172a;";
          btn.onclick = function(){
            selColor = col;
            cWrap.querySelectorAll("button").forEach(function(b){ b.style.borderColor = "#cbd5e1"; b.style.background = "#fff"; });
            btn.style.borderColor = "#2563eb"; btn.style.background = "#eff6ff";
          };
          cWrap.appendChild(btn);
        });
        sec.appendChild(cTitle); sec.appendChild(cWrap);
      }

      if (sizes.length) {
        var sTitle = document.createElement("div");
        sTitle.style.cssText = "font-size:13px;font-weight:bold;color:#1e293b;margin-bottom:7px;";
        sTitle.textContent = "📏 Select Size / Pack Variant:";
        var sWrap = document.createElement("div");
        sWrap.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;";
        sizes.forEach(function(sz, idx){
          var btn = document.createElement("button");
          btn.type = "button"; btn.textContent = sz;
          btn.style.cssText = "width:auto;margin:0;padding:8px 12px;border-radius:8px;font-size:12.5px;font-weight:bold;text-align:left;line-height:1.3;border:2px solid " + (idx === 0 ? "#2563eb" : "#cbd5e1") + ";background:" + (idx === 0 ? "#eff6ff" : "#fff") + ";color:#0f172a;";
          btn.onclick = function(){
            selSize = sz;
            sWrap.querySelectorAll("button").forEach(function(b){ b.style.borderColor = "#cbd5e1"; b.style.background = "#fff"; });
            btn.style.borderColor = "#2563eb"; btn.style.background = "#eff6ff";
          };
          sWrap.appendChild(btn);
        });
        sec.appendChild(sTitle); sec.appendChild(sWrap);
      }

      // Product Description & Highlights Box
      var descBox = document.createElement("div");
      descBox.style.cssText = "background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px;margin-top:14px;font-size:13px;line-height:1.6;color:#334155;";
      var customDesc = p.desc || p.description || "";
      descBox.innerHTML =
        "<div style='font-size:14px;font-weight:bold;color:#0f172a;margin-bottom:6px;border-bottom:1px solid #e2e8f0;padding-bottom:5px'>📋 Product Description & Highlights</div>" +
        (customDesc ? "<div style='margin-bottom:8px;color:#1e293b'>" + customDesc + "</div>" : "") +
        "<ul style='padding-left:18px;margin:0'>" +
          "<li><b>Product Name:</b> " + p.name + "</li>" +
          "<li><b>Item Serial Code:</b> <span style='color:#2563eb;font-weight:bold'>" + sn + "</span></li>" +
          "<li><b>Category:</b> " + (p.category || p.cat || "Express Mart Exclusive") + "</li>" +
          (colors.length ? "<li><b>Available Colors:</b> " + colors.join(", ") + "</li>" : "") +
          (sizes.length ? "<li><b>Pack / Size Options:</b> " + sizes.join(", ") + "</li>" : "") +
          "<li><b>Quality & Trust:</b> 100% Original Quality Checked • Same-Day Home Delivery in Kauriram (273413)</li>" +
        "</ul>";

      var btns = infoDiv.querySelectorAll("button");
      var addBtn = Array.from(btns).find(function(b){ return b.textContent.indexOf("Add to Cart") !== -1; });
      var buyBtn = Array.from(btns).find(function(b){ return b.textContent.indexOf("Buy Now") !== -1; });
      if (addBtn) {
        infoDiv.insertBefore(sec, addBtn.parentNode);
        infoDiv.appendChild(descBox);
      }

      var safeName = "(" + sn + ") " + String(p.name || "").replace(/'/g, "");
      if (addBtn) addBtn.onclick = function(){
        var opt = [selColor, selSize].filter(Boolean).join(" | ");
        addProductToSmartCart(String(pid), safeName, Number(p.price), opt);
      };
      if (buyBtn) buyBtn.onclick = function(){
        var opt = [selColor, selSize].filter(Boolean).join(" | ");
        addProductToSmartCart(String(pid), safeName, Number(p.price), opt);
        modal.style.display = "none";
        if (typeof openSmartCartModal === "function") openSmartCartModal();
      };
    }, 60);
  };
})();
(function(){
  // 1. होम स्क्रीन पर 49, 99, 199, 299, 399, 499 की बजट पट्टी जोड़ना
  function injectBudgetStrip() {
    var mainEl = document.getElementById("main");
    if (!mainEl || document.getElementById("emBudgetStrip") || document.getElementById("emFkDetailModal")?.style.display === "block") return;
    var strip = document.createElement("div");
    strip.id = "emBudgetStrip";
    strip.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:8px;background:#fff;margin:8px;border-radius:10px;box-shadow:0 1px 4px rgba(0,0,0,0.06);";
    var budgets = new Array(49, 99, 199, 299, 399, 499);
    budgets.forEach(function(amt){
      var b = document.createElement("button");
      b.type = "button";
      b.innerHTML = "Under <b style='font-size:14px'>₹" + amt + "</b>";
      b.style.cssText = "width:100%;margin:0;padding:8px 4px;background:linear-gradient(135deg,#f59e0b,#ea580c);color:#fff;border:none;border-radius:8px;font-size:11.5px;font-weight:bold;cursor:pointer;";
      b.onclick = function(){ filterByBudgetLimit(amt); };
      strip.appendChild(b);
    });
    mainEl.insertBefore(strip, mainEl.firstChild);
  }

  window.filterByBudgetLimit = function(maxAmt) {
    var mainEl = document.getElementById("main");
    if (!mainEl) return;
    var imgMap = JSON.parse(localStorage.getItem("em_prod_imgs") || "{}");
    var stk = JSON.parse(localStorage.getItem("em_stock_map") || "{}");
    var cust = JSON.parse(localStorage.getItem("em_custom_products") || "[]").map(function(cp){
      var arr = (cp.imgs && cp.imgs.length) ? cp.imgs : (imgMap[cp.id] || (cp.img ? [cp.img] : []));
      var sn = cp.sn || ("SN-" + String(cp.id).slice(-4));
      return { id: String(cp.id), sn: sn, name: cp.name, mrp: cp.mrp || cp.price, price: Number(cp.price), imgs: arr, icon: "📦" };
    });
    var defs = (typeof EM_PRODS !== "undefined" ? EM_PRODS : []).map(function(p){
      var arr = imgMap[String(p.id)] || [];
      return { id: String(p.id), sn: p.sn || ("SN-" + (100 + Number(p.id))), name: p.name, mrp: p.mrp || p.price, price: Number(p.price || p.g || 299), imgs: arr, icon: p.icon || "🛍️" };
    });
    var list = cust.concat(defs).filter(function(p){ return p.price <= maxAmt; });

    var hdr = "<div style='display:flex;justify-content:space-between;align-items:center;background:#fff7ed;padding:10px 12px;margin:8px;border-radius:10px;border:1px solid #fed7aa'><b style='color:#c2410c;font-size:14px'>🔥 Under ₹" + maxAmt + " Store (" + list.length + ")</b><button type='button' onclick='emShowCatalog()' style='width:auto;margin:0;background:#0f172a;color:#fff;padding:6px 12px;border-radius:8px;font-size:12px'>⬅️ सभी सामान</button></div>";
    if (!list.length) {
      mainEl.innerHTML = hdr + "<div class='box' style='text-align:center;color:#64748b'>₹" + maxAmt + " या उससे कम में अभी कोई सामान उपलब्ध नहीं है।</div>";
      return;
    }
    var grid = document.createElement("div");
    grid.className = "grid";
    list.forEach(function(p){
      var out = (stk[p.id] === false);
      var c = document.createElement("div");
      c.className = "card";
      var safeTitle = "(" + p.sn + ") " + String(p.name || "").replace(/'/g, "");
      c.innerHTML = (p.imgs && p.imgs[0] ? "<img src='" + p.imgs[0] + "'>" : "<div class='p-icon'>" + p.icon + "</div>") +
        "<div class='em-sn-tag' style='font-size:11px;font-weight:bold;color:#2563eb;margin-top:6px'>" + p.sn + "</div>" +
        "<div style='font-size:13.5px;font-weight:bold;margin-top:2px'>" + p.name + "</div>" +
        "<div style='margin-top:3px'><b>Rs." + p.price + "</b> " + (p.mrp > p.price ? "<del style='font-size:11px;color:#64748b'>Rs." + p.mrp + "</del>" : "") + "</div>" +
        "<button class='btn' " + (out ? "disabled" : "") + " onclick=\"addProductToSmartCart('" + p.id + "','" + safeTitle + "'," + p.price + ",'')\">" + (out ? "Out of Stock" : "+ Add to Cart") + "</button>";
      grid.appendChild(c);
    });
    mainEl.innerHTML = hdr;
    mainEl.appendChild(grid);
  };

  setInterval(injectBudgetStrip, 1000);

  // 2. प्रोडक्ट पेज और कार्ट में Open-Box Delivery बैज दिखाना
  setInterval(function(){
    var fk = document.getElementById("emFkDetailModal");
    if (fk && fk.style.display === "block" && !fk.querySelector("#emObdBadge")) {
      var target = fk.querySelector("#emProDetailSection");
      if (target) {
        var obd = document.createElement("div");
        obd.id = "emObdBadge";
        obd.style.cssText = "background:#eff6ff;border:1px solid #bfdbfe;color:#1e40af;padding:9px 11px;border-radius:8px;font-size:12.5px;font-weight:bold;margin-bottom:10px;";
        obd.innerHTML = "📦 Open-Box Delivery: डिलीवरी के समय अपने सामने पैकेट खोलकर सामान जाँचने के बाद ही पेमेंट करें।";
        target.insertBefore(obd, target.firstChild);
      }
    }
  }, 600);
})();
(function(){
  setInterval(function(){
    var qIn = document.getElementById("q");
    if (!qIn || qIn.dataset.emSnSearchReady) return;
    qIn.dataset.emSnSearchReady = "1";
    qIn.removeAttribute("oninput");
    qIn.oninput = function() {
      var term = (qIn.value || "").toLowerCase().trim();
      var mainEl = document.getElementById("main");
      if (!mainEl) return;
      if (!term) { if (typeof emShowCatalog === "function") emShowCatalog(); return; }
      var imgMap = JSON.parse(localStorage.getItem("em_prod_imgs") || "{}");
      var stk = JSON.parse(localStorage.getItem("em_stock_map") || "{}");
      var cust = JSON.parse(localStorage.getItem("em_custom_products") || "[]").map(function(cp){
        var arr = (cp.imgs && cp.imgs.length) ? cp.imgs : (imgMap[cp.id] || (cp.img ? [cp.img] : []));
        var sn = cp.sn || ("SN-" + String(cp.id).slice(-4));
        return { id: String(cp.id), sn: sn, name: cp.name, mrp: cp.mrp || cp.price, price: Number(cp.price), imgs: arr, icon: "📦" };
      });
      var defs = (typeof EM_PRODS !== "undefined" ? EM_PRODS : []).map(function(p){
        var arr = imgMap[String(p.id)] || [];
        return { id: String(p.id), sn: p.sn || ("SN-" + (100 + Number(p.id))), name: p.name, mrp: p.mrp || p.price, price: Number(p.price || p.g || 299), imgs: arr, icon: p.icon || "🛍️" };
      });
      var list = cust.concat(defs).filter(function(p){
        return String(p.name || "").toLowerCase().indexOf(term) !== -1 ||
               String(p.sn || "").toLowerCase().indexOf(term) !== -1 ||
               String(p.id || "").toLowerCase().indexOf(term) !== -1;
      });
      if (!list.length) {
        mainEl.innerHTML = "<div class='box' style='text-align:center;color:#64748b'><b>\"" + term + "\"</b> से कोई सामान नहीं मिला।</div>";
        return;
      }
      var grid = document.createElement("div");
      grid.className = "grid";
      list.forEach(function(p){
        var out = (stk[p.id] === false);
        var c = document.createElement("div");
        c.className = "card";
        var safeTitle = "(" + p.sn + ") " + String(p.name || "").replace(/'/g, "");
        c.innerHTML = (p.imgs && p.imgs.at(0) ? "<img src='" + p.imgs.at(0) + "'>" : "<div class='p-icon'>" + p.icon + "</div>") +
          "<div class='em-sn-tag' style='font-size:11px;font-weight:bold;color:#2563eb;margin-top:6px'>" + p.sn + "</div>" +
          "<div style='font-size:13.5px;font-weight:bold;margin-top:2px'>" + p.name + "</div>" +
          "<div style='margin-top:3px'><b>Rs." + p.price + "</b> " + (p.mrp > p.price ? "<del style='font-size:11px;color:#64748b'>Rs." + p.mrp + "</del>" : "") + "</div>" +
          "<button class='btn' " + (out ? "disabled" : "") + " onclick=\"addProductToSmartCart('" + p.id + "','" + safeTitle + "'," + p.price + ",'')\">" + (out ? "Out of Stock" : "+ Add to Cart") + "</button>";
        grid.appendChild(c);
      });
      mainEl.innerHTML = "<div style='padding:8px 12px;font-weight:bold;color:#1e3a8a'>🔍 Search Results (" + list.length + ")</div>";
      mainEl.appendChild(grid);
    };
  }, 600);
})();
(function(){
  setInterval(function(){
    var offerBar = document.getElementById("firstOrderBanner");
    if (!offerBar || document.getElementById("emHomeObdBanner")) return;
    var b = document.createElement("div");
    b.id = "emHomeObdBanner";
    b.style.cssText = "background:linear-gradient(90deg,#0f172a,#1e3a8a);color:#fff;margin:8px 8px 2px;padding:10px 12px;border-radius:10px;border:1.5px solid #facc15;box-shadow:0 2px 6px rgba(15,23,42,0.18);text-align:center;";
    b.innerHTML = "<div style='font-size:13.5px;font-weight:bold;color:#facc15'>📦 100% OPEN-BOX DELIVERY (हर सामान पर)</div>" +
      "<div style='font-size:11.5px;margin-top:3px;color:#f8fafc'>डिलीवरी बॉय के सामने पैकेट खोलकर सामान जाँचें, पसंद आने पर ही पेमेंट करें!</div>";
    offerBar.insertAdjacentElement("afterend", b);
  }, 800);
})();
(function(){
  window.alert = function(msg) {
    var text = String(msg || "");
    if (text.indexOf("cart") !== -1 || text.indexOf("कार्ट") !== -1) {
      var t = document.getElementById("emToastBar");
      if (!t) {
        t = document.createElement("div");
        t.id = "emToastBar";
        t.style.cssText = "position:fixed;bottom:72px;left:50%;transform:translateX(-50%);background:#0f172a;color:#fff;padding:11px 18px;border-radius:10px;font-size:13px;font-weight:bold;z-index:999999;box-shadow:0 4px 14px rgba(0,0,0,0.3);max-width:90%;text-align:center;border-left:4px solid #22c55e;transition:opacity 0.3s;";
        document.body.appendChild(t);
      }
      t.textContent = "✅ Added to Cart!";
      t.style.opacity = "1";
      t.style.display = "block";
      clearTimeout(window._emToastTimer);
      window._emToastTimer = setTimeout(function(){ t.style.opacity = "0"; setTimeout(function(){ t.style.display = "none"; }, 300); }, 2500);
      return;
    }

    var m = document.getElementById("emBrandAlert");
    if (!m) {
      m = document.createElement("div");
      m.id = "emBrandAlert";
      m.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.65);z-index:999999;display:flex;align-items:center;justify-content:center;padding:16px;";
      m.innerHTML = "<div style='background:#fff;width:100%;max-width:340px;border-radius:14px;overflow:hidden;box-shadow:0 10px 25px rgba(0,0,0,0.25)'>" +
        "<div style='background:#2874f0;color:#fff;padding:10px 14px;font-weight:bold;font-size:14px'>🛒 Express Mart</div>" +
        "<div id='emBrandAlertMsg' style='padding:16px 14px;font-size:13.5px;color:#0f172a;line-height:1.5;white-space:pre-line'></div>" +
        "<div style='padding:0 14px 14px'><button type='button' onclick=\"document.getElementById('emBrandAlert').style.display='none'\" style='width:100%;background:#2874f0;color:#fff;border:none;padding:10px;border-radius:8px;font-weight:bold;font-size:14px'>OK</button></div></div>";
      document.body.appendChild(m);
    }
    document.getElementById("emBrandAlertMsg").textContent = text;
    m.style.display = "flex";
  };
})();
(function(){
  var seenOrd = {};
  try {
    JSON.parse(localStorage.getItem("en_orders") || "[]").forEach(function(o){
      var id = String(o && (o.trackingId || o.id) || "");
      if (id) seenOrd[id] = true;
    });
  } catch(e){}

  setInterval(function(){
    try {
      var list = JSON.parse(localStorage.getItem("en_orders") || "[]");
      list.forEach(function(o){
        var id = String(o && (o.trackingId || o.id) || "");
        if (id && !seenOrd[id]) {
          seenOrd[id] = true;
          var msg = "Order ID: " + id + "\nCustomer: " + (o.customerName || o.name || "Customer") + "\nAmount: Rs." + (o.total || o.amount || "");
          var url = "ht" + "tps://ntfy.sh/" + "em_orders_273413";
          fetch(url, {
            method: "POST",
            headers: { "Title": "New Order - Express Mart", "Priority": "high", "Tags": "bell,shopping_cart" },
            body: msg
          }).catch(function(){});
        }
      });
    } catch(e){}
  }, 1500);
})();
(function(){
  var origSetItem = localStorage.setItem.bind(localStorage);
  var lastNotifiedId = "";

  localStorage.setItem = function(k, v) {
    origSetItem(k, v);
    if (k === "en_orders" || k === "em_orders") {
      try {
        var arr = JSON.parse(v || "[]");
        var newest = arr[0];
        var id = String(newest && (newest.trackingId || newest.id) || "");
        if (id && id !== lastNotifiedId) {
          lastNotifiedId = id;
          var msg = "Order ID: " + id + "\nName: " + (newest.customerName || newest.name || "Customer") + "\nTotal: Rs." + (newest.total || newest.amount || "");
          var u = "ht" + "tps://ntfy.sh/" + "em_orders_273413?title=New+Order+Express+Mart&priority=high&tags=bell";
          fetch(u, { method: "POST", body: msg, keepalive: true }).catch(function(){});
        }
      } catch(e){}
    }
  };
})();
(function(){
  var prevAlert = window.alert;
  window.alert = function(msg) {
    var txt = String(msg || "");
    if (txt.indexOf("Order Confirm") !== -1 || txt.indexOf("EM-") !== -1) {
      var u = "ht" + "tps://ntfy.sh/" + "em_orders_273413";
      fetch(u, { method: "POST", mode: "no-cors", body: "🔔 नया ऑर्डर आया है!\n" + txt }).catch(function(){});
    }
    if (typeof prevAlert === "function") prevAlert(msg);
  };
})();
(function(){
  setInterval(function(){
    var bn = document.getElementById("boxNormal");
    if (bn) {
      var bTag = bn.querySelector("b");
      if (bTag && bTag.textContent.indexOf("Normal Order") !== -1) {
        bTag.textContent = "🛍️ Shopping Store";
      }
    }
    var bg = document.getElementById("boxGrocery");
    var chini = document.querySelector(".chini-bar");
    if (bg && chini) {
      var isGroc = bg.classList.contains("act-grocery");
      var cfg = {};
      try { cfg = JSON.parse(localStorage.getItem("en_loss_leader") || "{}"); } catch(e){}
      if (isGroc && cfg.enabled !== false) {
        chini.style.display = "flex";
      } else {
        chini.style.display = "none";
      }
    }
  }, 400);
})();
(function(){
  var S = String.fromCharCode(47, 47), P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";
  var keys = new Array("em_custom_products", "em_prod_imgs", "em_stock_map", "en_loss_leader", "en_welcome_poster");

  function syncStoreFromCloud() {
    Promise.all(keys.map(function(k){
      return fetch(FB + "/sync/" + k + ".json").then(function(r){ return r.json(); }).catch(function(){ return null; });
    })).then(function(results){
      var changed = false;
      keys.forEach(function(k, i){
        var d = results[i];
        if (d && d.val) {
          if (localStorage.getItem(k) !== d.val) {
            localStorage.setItem(k, d.val);
            changed = true;
          }
        } else {
          var loc = localStorage.getItem(k);
          if (loc && loc !== "[]" && loc !== "{}") {
            fetch(FB + "/sync/" + k + ".json", {
              method: "PUT",
              body: JSON.stringify({ val: loc, t: Date.now() })
            }).catch(function(){});
          }
        }
      });
      if (changed && typeof emShowCatalog === "function") {
        emShowCatalog();
      }
    });
  }

  syncStoreFromCloud();

})();
(function(){
  var s = document.createElement("style");
  s.textContent = "body:not(.em-groc-on) .chini-bar{display:none!important}";
  document.head.appendChild(s);
  function syncGrocClass() {
    var bg = document.getElementById("boxGrocery");
    if (bg) document.body.classList.toggle("em-groc-on", bg.classList.contains("act-grocery"));
  }
  document.addEventListener("click", function(){ setTimeout(syncGrocClass, 80); });
  syncGrocClass();
})();
(function() {
  // 1. Grocery Tagging & ₹199 Delivery Charge Logic
  document.addEventListener("click", function(e) {
    var btn = e.target && e.target.closest ? e.target.closest("button") : null;
    if (!btn) return;
    var bg = document.getElementById("boxGrocery");
    var inGroceryTab = bg && bg.classList.contains("act-grocery");
    if (inGroceryTab && typeof smartCart !== "undefined" && Array.isArray(smartCart)) {
      setTimeout(function() {
        var changed = false;
        smartCart.forEach(function(item) {
          if (item && item.isGrocery === undefined) {
            item.isGrocery = true;
            changed = true;
          }
        });
        if (changed) localStorage.setItem("em_smart_cart", JSON.stringify(smartCart));
      }, 60);
    }
  }, true);

  function isGroceryCart() {
    if (typeof smartCart === "undefined" || !Array.isArray(smartCart) || smartCart.length === 0) return false;
    var prods = [];
    try { prods = JSON.parse(localStorage.getItem("em_custom_products") || "[]"); } catch(e) {}
    return smartCart.some(function(item) {
      if (!item) return false;
      if (item.isGrocery === true || item.isChiniOffer === true) return true;
      var p = prods.find(function(x) { return String(x.id) === String(item.id) || x.name === item.name; });
      if (p) {
        var cat = String(p.category || p.cat || p.section || p.type || "").toLowerCase();
        if (cat.indexOf("groc") !== -1 || cat.indexOf("ration") !== -1 || cat.indexOf("kirana") !== -1 || cat.indexOf("food") !== -1) return true;
      }
      var nm = String(item.name || "").toLowerCase();
      return /chini|sugar|atta|chawal|rice|dal|oil|tel|namak|salt|masala|chai|tea|biscuit|soap|sabun|surf|detergent|ghee|besan|maida|suji|poha|maggi|noodle/.test(nm);
    });
  }

  if (typeof calculateBillDetails === "function" && !window._emDelivFeePatched) {
    window._emDelivFeePatched = true;
    var origCalc = calculateBillDetails;
    window.calculateBillDetails = function() {
      var bill = origCalc.apply(this, arguments);
      var delivFee = (isGroceryCart() && bill.subtotal > 0 && bill.subtotal <= 199) ? 19 : 0;
      bill.deliveryCharge = delivFee;
      bill.finalTotal = bill.finalTotal + delivFee;
      return bill;
    };
  }

  if (typeof renderSmartCartModal === "function" && !window._emDelivUiPatched) {
    window._emDelivUiPatched = true;
    var origRender = renderSmartCartModal;
    window.renderSmartCartModal = function() {
      origRender.apply(this, arguments);
      var modal = document.getElementById("em-cart-drawer");
      if (!modal) return;
      var bill = calculateBillDetails();
      var box = modal.querySelector("div[style*='f0fdf4']");
      if (box && !document.getElementById("em-deliv-line") && isGroceryCart()) {
        var row = document.createElement("div");
        row.id = "em-deliv-line";
        row.style.cssText = "font-size:12px;margin-top:3px;font-weight:bold;color:" + (bill.deliveryCharge > 0 ? "#dc2626" : "#16a34a") + ";";
        row.innerText = bill.deliveryCharge > 0
          ? "🚚 Grocery Delivery Charge (₹199 तक): +₹19 (₹" + (200 - bill.subtotal) + " और जोड़ें, Free Delivery पाएं)"
          : "🚚 Grocery Delivery Charge: FREE";
        var totalLine = box.lastElementChild;
        if (totalLine) box.insertBefore(row, totalLine);
      }
    };
  }

  // 2. 24-Hour Express Delivery Badge & Product Description on Cards
  function enhanceProductCards() {
    var prods = [];
    try { prods = JSON.parse(localStorage.getItem("em_custom_products") || "[]"); } catch(e) {}
    var cards = document.querySelectorAll("#main > div, .prod-card, .product-card, [data-prod-id]");
    cards.forEach(function(card) {
      if (card.querySelector(".em-24hr-badge")) return;
      var addBtn = Array.from(card.querySelectorAll("button")).find(function(b) {
        return /add|कार्ट|जोड़ें|buy|खरीदें/i.test(b.innerText || "");
      });
      if (!addBtn) return;

      var badge = document.createElement("div");
      badge.className = "em-24hr-badge";
      badge.style.cssText = "font-size:11px;color:#15803d;background:#f0fdf4;border:1px solid #bbf7d0;padding:3px 6px;border-radius:5px;margin:4px 0;font-weight:600;display:inline-block;";
      badge.innerText = "⚡ 24 घंटे के अंदर पक्की डिलीवरी (273413)";
      addBtn.parentNode.insertBefore(badge, addBtn);

      var cardText = (card.innerText || "").toLowerCase();
      var matched = prods.find(function(p) {
        return p && p.name && cardText.indexOf(String(p.name).toLowerCase().slice(0, 18)) !== -1;
      });
      var descText = matched && (matched.description || matched.desc);
      if (descText && !card.querySelector(".em-card-desc")) {
        var dEl = document.createElement("div");
        dEl.className = "em-card-desc";
        dEl.style.cssText = "font-size:11px;color:#475569;margin:3px 0 5px 0;line-height:1.35;background:#f8fafc;padding:4px 6px;border-radius:4px;";
        dEl.innerText = "📝 " + descText;
        addBtn.parentNode.insertBefore(dEl, badge);
      }
    });
  }

  setInterval(enhanceProductCards, 900);
})();
(function() {
  setInterval(function() {
    var prods = [];
    try { prods = JSON.parse(localStorage.getItem("em_custom_products") || "[]"); } catch(e) {}
    document.querySelectorAll("button").forEach(function(btn) {
      if (!/add to cart|कार्ट|जोड़ें/i.test(btn.innerText || "")) return;
      var card = btn.parentNode;
      if (!card || card.querySelector(".em-24hr-badge")) return;

      var badge = document.createElement("div");
      badge.className = "em-24hr-badge";
      badge.style.cssText = "font-size:11px;color:#15803d;background:#f0fdf4;border:1px solid #bbf7d0;padding:3px 6px;border-radius:5px;margin:4px 0;font-weight:600;display:inline-block;";
      badge.innerText = "⚡ 24 घंटे के अंदर पक्की डिलीवरी (273413)";
      card.insertBefore(badge, btn);

      var cardText = (card.innerText || "").toLowerCase();
      var matched = prods.find(function(p) {
        return p && p.name && cardText.indexOf(String(p.name).toLowerCase().slice(0, 18)) !== -1;
      });
      var descText = matched && (matched.description || matched.desc);
      if (descText && !card.querySelector(".em-card-desc")) {
        var dEl = document.createElement("div");
        dEl.className = "em-card-desc";
        dEl.style.cssText = "font-size:11px;color:#475569;margin:3px 0 5px 0;line-height:1.35;background:#f8fafc;padding:4px 6px;border-radius:4px;";
        dEl.innerText = "📝 " + descText;
        card.insertBefore(dEl, badge);
      }
    });
  }, 800);
})();
(function() {
  var ADMIN_WA = "918858819704";

  // 1. Auto-save & Auto-fill Customer Name & Address
  setInterval(function() {
    var modal = document.getElementById("em-cart-drawer");
    if (!modal) return;
    var nameInp = modal.querySelector("input[placeholder*='Naam'], input[placeholder*='नाम']");
    var addrInp = modal.querySelector("input[placeholder*='Pata'], input[placeholder*='पता'], textarea");
    if (nameInp && !nameInp.dataset.emSavedInit) {
      nameInp.dataset.emSavedInit = "1";
      var sn = localStorage.getItem("em_cust_name");
      if (sn && !nameInp.value) nameInp.value = sn;
      nameInp.addEventListener("input", function() {
        localStorage.setItem("em_cust_name", nameInp.value);
      });
    }
    if (addrInp && !addrInp.dataset.emSavedInit) {
      addrInp.dataset.emSavedInit = "1";
      var sa = localStorage.getItem("em_cust_addr");
      if (sa && !addrInp.value) addrInp.value = sa;
      addrInp.addEventListener("input", function() {
        localStorage.setItem("em_cust_addr", addrInp.value);
      });
    }
  }, 600);

  // 2. Full Big WhatsApp Invoice Receipt on Order Confirm
  document.addEventListener("click", function(e) {
    var btn = e.target && e.target.closest ? e.target.closest("button") : null;
    if (!btn) return;
    if (!/order confirm|ऑर्डर कन्फर्म/i.test(btn.innerText || "")) return;

    var modal = document.getElementById("em-cart-drawer");
    if (!modal || typeof smartCart === "undefined" || !smartCart.length) return;

    var nameInp = modal.querySelector("input[placeholder*='Naam'], input[placeholder*='नाम']");
    var phoneInp = modal.querySelector("input[type='tel'], input[value*='8858'], input[placeholder*='Mobile'], input[placeholder*='Number']");
    var addrInp = modal.querySelector("input[placeholder*='Pata'], input[placeholder*='पता'], textarea");
    var paySel = modal.querySelector("select");

    var cName = (nameInp && nameInp.value.trim()) || localStorage.getItem("em_cust_name") || "Customer";
    var cPhone = (phoneInp && phoneInp.value.trim()) || localStorage.getItem("em_user_phone") || "";
    var cAddr = (addrInp && addrInp.value.trim()) || localStorage.getItem("em_cust_addr") || "";
    var payMode = (paySel && paySel.value) || "Cash on Delivery (COD)";

    if (!cName || !cAddr) return;
    localStorage.setItem("em_cust_name", cName);
    localStorage.setItem("em_cust_addr", cAddr);

    var bill = typeof calculateBillDetails === "function" ? calculateBillDetails() : { subtotal: 0, discount: 0, deliveryCharge: 0, finalTotal: 0 };
    var lines = [];
    lines.push("🧾 *EXPRESS MART - NEW ORDER INVOICE*");
    lines.push("━━━━━━━━━━━━━━━━━━━━");
    lines.push("👤 *ग्राहक:* " + cName);
    lines.push("📞 *मोबाइल:* " + cPhone);
    lines.push("📍 *पूरा पता:* " + cAddr);
    lines.push("💳 *पेमेंट:* " + payMode);
    lines.push("━━━━━━━━━━━━━━━━━━━━");
    lines.push("🛒 *ऑर्डर किए गए सामान:*");

    smartCart.forEach(function(it, idx) {
      var opt = [it.size, it.color].filter(Boolean).join(", ");
      var itemLine = (idx + 1) + ". " + it.name + (opt ? " [" + opt + "]" : "") + " x" + (it.qty || 1) + " = ₹" + ((it.price || 0) * (it.qty || 1));
      lines.push(itemLine);
    });

    lines.push("━━━━━━━━━━━━━━━━━━━━");
    lines.push("📦 *सामान का कुल:* ₹" + bill.subtotal);
    if (bill.discount > 0) lines.push("🎁 *First Order छूट:* -₹" + bill.discount);
    lines.push("🚚 *डिलीवरी चार्ज:* " + (bill.deliveryCharge > 0 ? "+₹" + bill.deliveryCharge : "FREE (₹0)"));
    lines.push("💰 *कुल देय राशि (Total): ₹" + bill.finalTotal + "*");
    lines.push("━━━━━━━━━━━━━━━━━━━━");
    lines.push("⚡ _24 घंटे के अंदर पक्की डिलीवरी (Kauriram 273413)_");

    var waProto = "https:" + "//";
    var waUrl = waProto + "wa.me/" + ADMIN_WA + "?text=" + encodeURIComponent(lines.join("\n"));
    setTimeout(function() {
      window.open(waUrl, "_blank");
    }, 350);
  }, true);
})();
(function() {
  var S = String.fromCharCode(47, 47), P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";

  function updateCustomerLiveTracking() {
    var orderCards = document.querySelectorAll("div");
    orderCards.forEach(function(card) {
      var txt = card.innerText || "";
      var m = txt.match(/EM-\d+/);
      if (!m) return;
      if (card.children.length > 12) return;
      if (!/out for delivery|रास्ते में|निकल|transit|picked/i.test(txt)) return;

      var oid = m[0];
      var boxId = "em-live-track-" + oid;
      var box = document.getElementById(boxId);
      if (!box) {
        box = document.createElement("div");
        box.id = boxId;
        box.style.cssText = "margin-top:8px;padding:8px;background:#eff6ff;border:1.5px solid #3b82f6;border-radius:8px;font-size:12px;";
        box.innerHTML = "<div style='font-weight:bold;color:#1d4ed8;margin-bottom:5px;'>🛵 लाइव राइडर ट्रैकिंग चालू है (हर 10 सेकंड में अपडेट)</div><div class='em-map-area' style='color:#475569;'>राइडर की लाइव लोकेशन लोड हो रही है...</div>";
        card.appendChild(box);
      }

      fetch(FB + "/rider_live/" + encodeURIComponent(oid) + ".json")
        .then(function(r) { return r.json(); })
        .then(function(data) {
          var area = box.querySelector(".em-map-area");
          if (!area) return;
          if (!data || !data.lat || !data.lng) {
            area.innerHTML = "📡 राइडर अभी ऑर्डर लेकर निकल रहे हैं, लोकेशन जल्द दिखेगी...";
            return;
          }
          var secAgo = Math.max(1, Math.round((Date.now() - (data.updatedAt || Date.now())) / 1000));
          var lat = Number(data.lat);
          var lng = Number(data.lng);
          var delta = 0.006;
          var bbox = (lng - delta) + "%2C" + (lat - delta) + "%2C" + (lng + delta) + "%2C" + (lat + delta);
          var mapSrc = P + "www.openstreetmap.org/export/embed.html?bbox=" + bbox + "&layer=mapnik&marker=" + lat + "%2C" + lng;
          var gmapLink = P + "https://google.com" + lat + "," + lng;

          area.innerHTML =
            "<div style='font-size:11px;color:#15803d;font-weight:600;margin-bottom:4px;'>🟢 लाइव लोकेशन अपडेट: " + secAgo + " सेकंड पहले</div>" +
            "<iframe src='" + mapSrc + "' style='width:100%;height:170px;border:1px solid #93c5fd;border-radius:6px;' loading='lazy'></iframe>" +
            "<a href='" + gmapLink + "' target='_blank' style='display:inline-block;margin-top:5px;background:#2563eb;color:#fff;padding:5px 10px;border-radius:5px;text-decoration:none;font-weight:bold;font-size:11px;'>📍 Google Maps में लाइव देखें</a>";
        }).catch(function(){});
    });
  }

  setInterval(updateCustomerLiveTracking, 10000);
})();
(function() {
  // 1. Auto-save & Auto-fill Name & Address directly by placeholder (no drawer ID dependency)
  setInterval(function() {
    var nameInp = document.querySelector("input[placeholder*='Aapka Pura Naam'], input[placeholder*='Naam']");
    var addrInp = document.querySelector("input[placeholder*='Pura Pata'], input[placeholder*='Pata']");
    if (nameInp && !nameInp.dataset.emAutoFill) {
      nameInp.dataset.emAutoFill = "1";
      var sn = localStorage.getItem("em_cust_name");
      if (sn && !nameInp.value) nameInp.value = sn;
      nameInp.addEventListener("input", function() {
        localStorage.setItem("em_cust_name", nameInp.value);
      });
    }
    if (addrInp && !addrInp.dataset.emAutoFill) {
      addrInp.dataset.emAutoFill = "1";
      var sa = localStorage.getItem("em_cust_addr");
      if (sa && !addrInp.value) addrInp.value = sa;
      addrInp.addEventListener("input", function() {
        localStorage.setItem("em_cust_addr", addrInp.value);
      });
    }
  }, 600);

  // 2. Intercept window.open to upgrade old short WhatsApp message into Full Big Invoice
  if (!window._emWaInvoiceHooked) {
    window._emWaInvoiceHooked = true;
    var origWinOpen = window.open;
    window.open = function(url, target, features) {
      try {
        if (typeof url === "string" && url.indexOf("wa.me") !== -1 && url.indexOf("NEW%20ORDER") !== -1) {
          var nameInp = document.querySelector("input[placeholder*='Aapka Pura Naam'], input[placeholder*='Naam']");
          var addrInp = document.querySelector("input[placeholder*='Pura Pata'], input[placeholder*='Pata']");
          var phoneInp = document.querySelector("input[value*='8858'], input[type='tel']");
          var paySel = document.querySelector("select");

          var cName = (nameInp && nameInp.value.trim()) || localStorage.getItem("em_cust_name") || "Customer";
          var cAddr = (addrInp && addrInp.value.trim()) || localStorage.getItem("em_cust_addr") || "";
          var cPhone = (phoneInp && phoneInp.value.trim()) || localStorage.getItem("em_user_phone") || "";
          var payMode = (paySel && paySel.value) || "Cash on Delivery (COD)";

          if (cName) localStorage.setItem("em_cust_name", cName);
          if (cAddr) localStorage.setItem("em_cust_addr", cAddr);

          var oldText = decodeURIComponent((url.split("text=")[1] || ""));
          var idMatch = oldText.match(/EM-\d+/);
          var oid = idMatch ? idMatch[0] : ("EM-" + Math.floor(100000 + Math.random() * 900000));

          var bill = typeof calculateBillDetails === "function" ? calculateBillDetails() : { subtotal: 0, discount: 0, deliveryCharge: 0, finalTotal: 0 };
          var lines = [];
          lines.push("🧾 *EXPRESS MART - OFFICIAL INVOICE*");
          lines.push("🆔 *Order ID:* " + oid);
          lines.push("━━━━━━━━━━━━━━━━━━━━");
          lines.push("👤 *ग्राहक का नाम:* " + cName);
          lines.push("📞 *मोबाइल नंबर:* " + cPhone);
          lines.push("📍 *डिलीवरी पता:* " + cAddr);
          lines.push("💳 *पेमेंट मोड:* " + payMode);
          lines.push("━━━━━━━━━━━━━━━━━━━━");
          lines.push("🛒 *सामान की पूरी सूची:*");

          if (typeof smartCart !== "undefined" && Array.isArray(smartCart)) {
            smartCart.forEach(function(it, idx) {
              var opt = [it.size, it.color].filter(Boolean).join(", ");
              lines.push((idx + 1) + ". " + it.name + (opt ? " [" + opt + "]" : "") + " × " + (it.qty || 1) + " = ₹" + ((it.price || 0) * (it.qty || 1)));
            });
          }

          lines.push("━━━━━━━━━━━━━━━━━━━━");
          lines.push("📦 *सामान का कुल मूल्य:* ₹" + bill.subtotal);
          if (bill.discount > 0) lines.push("🎁 *पहला ऑर्डर छूट:* -₹" + bill.discount);
          lines.push("🚚 *डिलीवरी चार्ज:* " + (bill.deliveryCharge > 0 ? "+₹" + bill.deliveryCharge : "FREE (₹0)"));
          lines.push("💰 *कुल देय राशि (Grand Total): ₹" + bill.finalTotal + "*");
          lines.push("━━━━━━━━━━━━━━━━━━━━");
          lines.push("⚡ _24 घंटे के अंदर पक्की डिलीवरी | Express Mart Kauriram (273413)_");

          var baseWa = url.split("?")[0];
          url = baseWa + "?text=" + encodeURIComponent(lines.join("\n"));
        }
      } catch(e) {}
      return origWinOpen.call(this, url, target, features);
    };
  }
})();
(function() {
  var lastCartSnap = [];
  var lastBillSnap = { subtotal: 0, discount: 0, deliveryCharge: 0, finalTotal: 0 };

  setInterval(function() {
    if (typeof smartCart !== "undefined" && Array.isArray(smartCart) && smartCart.length > 0) {
      lastCartSnap = JSON.parse(JSON.stringify(smartCart));
      if (typeof calculateBillDetails === "function") {
        lastBillSnap = calculateBillDetails();
      }
    }
  }, 300);

  var prevOpen = window.open;
  window.open = function(url, target, features) {
    try {
      if (typeof url === "string" && url.indexOf("wa.me") !== -1 && url.indexOf("OFFICIAL%20INVOICE") !== -1) {
        var txt = decodeURIComponent(url.split("text=")[1] || "");
        if (txt.indexOf("₹0*") !== -1 && lastCartSnap.length > 0) {
          var itemLines = lastCartSnap.map(function(it, idx) {
            var sr = it.sr || it.serial || it.sn || "";
            var srTag = sr && String(it.name || "").indexOf(sr) === -1 ? "(" + sr + ") " : "";
            var opt = [it.size, it.color].filter(Boolean).join(", ");
            return (idx + 1) + ". " + srTag + it.name + (opt ? " [" + opt + "]" : "") + " × " + (it.qty || 1) + " = ₹" + ((it.price || 0) * (it.qty || 1));
          }).join("\n");

          txt = txt.replace("🛒 *सामान की पूरी सूची:*", "🛒 *सामान की पूरी सूची:*\n" + itemLines);
          txt = txt.replace("📦 *सामान का कुल मूल्य:* ₹0", "📦 *सामान का कुल मूल्य:* ₹" + lastBillSnap.subtotal);
          txt = txt.replace("💰 *कुल देय राशि (Grand Total): ₹0*", "💰 *कुल देय राशि (Grand Total): ₹" + lastBillSnap.finalTotal + "*");
          if (lastBillSnap.deliveryCharge > 0) {
            txt = txt.replace("🚚 *डिलीवरी चार्ज:* FREE (₹0)", "🚚 *डिलीवरी चार्ज:* +₹" + lastBillSnap.deliveryCharge);
          }
          url = url.split("?")[0] + "?text=" + encodeURIComponent(txt);
        }
      }
    } catch(e) {}
    return prevOpen.call(this, url, target, features);
  };
})();
(function() {
  document.addEventListener("click", function(e) {
    var el = e.target && e.target.closest ? e.target.closest("a, button") : null;
    if (!el) return;
    if (el.closest("#em-pro-receipt")) return;

    var href = el.getAttribute("href") || "";
    var txt = el.innerText || "";
    if (href.indexOf("wa.me") !== -1 || /order confirm|ऑर्डर कन्फर्म/i.test(txt)) {
      var origOpen = window.open;
      window.open = function(u) {
        if (typeof u === "string" && u.indexOf("wa.me") !== -1) return null;
        return origOpen.apply(this, arguments);
      };
      if (href.indexOf("wa.me") !== -1) {
        e.preventDefault();
      }
      setTimeout(function() {
        var orders = [];
        try { orders = JSON.parse(localStorage.getItem("em_orders") || "[]"); } catch(err) {}
        var latest = Array.isArray(orders) && orders.length > 0 ? orders[0] : null;
        if (!latest) return;

        var oid = latest.trackingId || latest.id || "EM-000000";
        var fullInvoice = [
          "🧾 EXPRESS MART - OFFICIAL INVOICE",
          "🆔 Order ID: " + oid,
          "━━━━━━━━━━━━━━━━━━━━",
          "👤 ग्राहक: " + (latest.customerName || "Customer"),
          "📞 मोबाइल: " + (latest.phone || latest.customerPhone || ""),
          "📍 पता: " + (latest.address || ""),
          "💳 पेमेंट: " + (latest.payment || "COD"),
          "━━━━━━━━━━━━━━━━━━━━",
          "🛒 सामान की सूची:\n" + (latest.items || ""),
          "━━━━━━━━━━━━━━━━━━━━",
          "💰 कुल देय राशि: ₹" + (latest.total || 0),
          "⚡ 24 घंटे के अंदर पक्की डिलीवरी (273413)"
        ].join("\n");

        var pop = document.getElementById("em-pro-receipt");
        if (pop) pop.remove();
        pop = document.createElement("div");
        pop.id = "em-pro-receipt";
        pop.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.78);z-index:999999;display:flex;align-items:center;justify-content:center;padding:14px;";
        var waProto = "ht" + "tps:" + "//";
        var waShare = waProto + "wa.me/918858819704?text=" + encodeURIComponent(fullInvoice);
        pop.innerHTML =
          "<div style='background:#fff;width:100%;max-width:380px;border-radius:16px;overflow:hidden;font-family:sans-serif;'>" +
            "<div style='background:#16a34a;color:#fff;padding:15px;text-align:center;'>" +
              "<div style='font-size:26px;'>✅</div>" +
              "<div style='font-size:17px;font-weight:800;'>Order Confirmed!</div>" +
              "<div style='font-size:12px;'>Order ID: " + oid + "</div>" +
            "</div>" +
            "<div style='padding:12px;max-height:55vh;overflow-y:auto;'>" +
              "<pre style='white-space:pre-wrap;font-family:inherit;font-size:12.5px;background:#f8fafc;border:1px solid #e2e8f0;padding:10px;border-radius:8px;margin:0;'>" + fullInvoice + "</pre>" +
            "</div>" +
            "<div style='padding:0 12px 14px 12px;display:flex;flex-direction:column;gap:8px;'>" +
              "<a href='" + waShare + "' target='_blank' style='text-align:center;background:#25D366;color:#fff;padding:10px;border-radius:8px;text-decoration:none;font-weight:bold;font-size:13px;'>📲 WhatsApp पर रसीद सेव करें (वैकल्पिक)</a>" +
              "<button type='button' onclick='document.getElementById(\"em-pro-receipt\").remove()' style='background:#1e293b;color:#fff;border:none;padding:11px;border-radius:8px;font-weight:bold;font-size:13px;'>👍 ठीक है (Continue)</button>" +
            "</div>" +
          "</div>";
        document.body.appendChild(pop);
      }, 600);
    }
  }, true);
})();
(function() {
  var S = String.fromCharCode(47, 47), P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";
  var lastSyncedId = "";

  setInterval(function() {
    var orders = [];
    try { orders = JSON.parse(localStorage.getItem("em_orders") || "[]"); } catch(e) {}
    if (!Array.isArray(orders) || orders.length === 0) return;

    var latest = orders[0];
    var oid = String(latest.trackingId || latest.id || "");
    if (!oid || oid === lastSyncedId) return;

    var savedName = localStorage.getItem("em_cust_name");
    if (savedName && (!latest.customerName || latest.customerName === "Customer")) {
      latest.customerName = savedName;
      orders[0] = latest;
      localStorage.setItem("em_orders", JSON.stringify(orders));
    }

    lastSyncedId = oid;
    fetch(FB + "/orders/" + encodeURIComponent(oid) + ".json", {
      method: "PUT",
      body: JSON.stringify(latest)
    }).catch(function(){});
  }, 1500);
})();
(function() {
  var S = String.fromCharCode(47, 47), P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";

  function sendOrderToLiveServer(ordObj) {
    if (!ordObj) return;
    var oid = String(ordObj.trackingId || ordObj.id || "").trim();
    if (!oid || oid.indexOf("EM-") === -1) return;
    fetch(FB + "/live_orders/" + encodeURIComponent(oid) + ".json", {
      method: "PUT",
      body: JSON.stringify(ordObj)
    }).catch(function(){});
  }

  // Push immediately when order is confirmed on any phone
  setInterval(function() {
    var orders = [];
    try { orders = JSON.parse(localStorage.getItem("em_orders") || "[]"); } catch(e) {}
    if (Array.isArray(orders) && orders.length > 0) {
      var latest = orders[0];
      var oid = String(latest.trackingId || latest.id || "");
      if (oid && window._emLastPushedLive !== oid) {
        window._emLastPushedLive = oid;
        sendOrderToLiveServer(latest);
      }
    }
  }, 1000);
})();
(function() {
  var S = String.fromCharCode(47, 47), P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";

  function pullLiveOrderStatusForCustomer() {
    var ords = [];
    try { ords = JSON.parse(localStorage.getItem("em_orders") || "[]"); } catch(e) {}
    if (!Array.isArray(ords) || ords.length === 0) return;

    ords.forEach(function(o, idx) {
      var oid = String(o.trackingId || o.id || "").trim();
      if (!oid) return;
      fetch(FB + "/order_status/" + encodeURIComponent(oid) + ".json?t=" + Date.now())
        .then(function(r) { return r.json(); })
        .then(function(stData) {
          if (!stData || !stData.status) return;
          var changed = false;
          if (o.status !== stData.status) {
            ords[idx].status = stData.status;
            changed = true;
          }
          if ((!o.items || o.items === "undefined") && stData.items) {
            ords[idx].items = stData.items;
            changed = true;
          }
          if (changed) {
            localStorage.setItem("em_orders", JSON.stringify(ords));
            document.querySelectorAll("div").forEach(function(el) {
              if ((el.innerText || "").indexOf(oid) !== -1 && el.children.length < 10) {
                el.innerHTML = el.innerHTML
                  .replace(/Packed|Confirmed|Out for Delivery/gi, stData.status)
                  .replace(/Item:\s*undefined/gi, "Item: " + (ords[idx].items || "Order Items"));
              }
            });
          }
        }).catch(function(){});
    });
  }

  setInterval(pullLiveOrderStatusForCustomer, 5000);
  setTimeout(pullLiveOrderStatusForCustomer, 1500);
})();
(function(){
  var FB = "https://firebaseio.com";

  // 1. URL से रेफरल कोड (?ref=मोबाइल) पकड़ना
  try {
    var sp = new URLSearchParams(window.location.search);
    var rCode = sp.get("ref");
    var myPh = (localStorage.getItem("em_user_phone") || "").replace(/\D/g, "").slice(-10);
    if (rCode && rCode.replace(/\D/g, "").slice(-10) !== myPh) {
      localStorage.setItem("em_referred_by", rCode.replace(/\D/g, "").slice(-10));
    }
  } catch(e){}

  // 2. अपना रेफरल वॉलेट बैलेंस क्लाउड से सिंक करना
  function syncMyRefWallet(){
    var myPh = (localStorage.getItem("em_user_phone") || "").replace(/\D/g, "").slice(-10);
    if (myPh.length === 10) {
      fetch(FB + "/wallets/" + myPh + ".json").then(function(r){ return r.json(); }).then(function(bal){
        if (bal !== null && bal !== undefined) localStorage.setItem("em_ref_wallet", String(Number(bal) || 0));
      }).catch(function(){});
    }
  }
  syncMyRefWallet();
  setInterval(syncMyRefWallet, 15000);

  // 3. ऊपर का हरा बैनर: 10% की जगह ₹25 की असली छूट दिखाना
  setInterval(function(){
    var flatRs = localStorage.getItem("em_first_order_flat_rs") || "25";
    var fob = document.getElementById("firstOrderBanner");
    if (fob && fob.innerHTML.indexOf("10%") !== -1) {
      fob.innerHTML = fob.innerHTML.replace(/10%/g, "₹" + flatRs);
    }
  }, 700);

  // 4. My Orders में Item: undefined ठीक करना और Return/Replacement सिर्फ Delivered पर दिखाना
  if (typeof window.openMyOrdersBox === "function" && !window._emOrdersCleanPatched) {
    window._emOrdersCleanPatched = true;
    var origOrders = window.openMyOrdersBox;
    window.openMyOrdersBox = function(){
      origOrders.apply(this, arguments);
      var main = document.getElementById("main");
      if (!main) return;
      var ords = [];
      try { ords = JSON.parse(localStorage.getItem("em_orders") || "[]"); } catch(e){}
      var cards = main.querySelectorAll('div[style*="border-radius:10px"]');
      cards.forEach(function(card, idx){
        var o = ords[idx];
        if (!o) return;
        var itemText = o.item || o.items || "Express Mart Product";
        card.innerHTML = card.innerHTML.replace(/Item:\s*undefined/gi, "Item: " + itemText);

        var st = String(o.status || "");
        var isDelivered = st.indexOf("Delivered") !== -1;
        var btns = card.querySelectorAll("button");
        btns.forEach(function(b){
          var t = b.innerText || "";
          if (t.indexOf("Return") !== -1 || t.indexOf("Replacement") !== -1) {
            if (!isDelivered) {
              b.style.display = "none";
            }
          }
        });
      });
    };
  }

  // 5. WhatsApp इनवॉइस में भी Item: undefined और ₹25 छूट ठीक करना
  var origPop = window.open;
  window.open = function(url, target, features){
    if (typeof url === "string" && url.indexOf("wa.me") !== -1) {
      try {
        var ords = JSON.parse(localStorage.getItem("em_orders") || "[]");
        var latest = ords[0];
        if (latest) {
          var itemStr = latest.item || latest.items || "Express Mart Product";
          url = url.replace(/undefined/g, encodeURIComponent(itemStr));
        }
      } catch(e){}
    }
    return origPop.apply(this, arguments);
  };

  // 6. ऊपर Header में Refer & Earn (₹10) + QR Scanner बटन जोड़ना
  window.openReferScannerModal = function(){
    var myPh = (localStorage.getItem("em_user_phone") || "").replace(/\D/g, "").slice(-10);
    if (myPh.length !== 10) {
      var inp = prompt("अपना 10 अंकों का मोबाइल नंबर डालें ताकि आपका रेफरल QR कोड और लिंक बन सके:");
      if (!inp) return;
      myPh = inp.replace(/\D/g, "").slice(-10);
      if (myPh.length !== 10) return alert("कृपया सही 10 अंकों का मोबाइल नंबर डालें।");
      localStorage.setItem("em_user_phone", myPh);
      syncMyRefWallet();
    }
    var baseUrl = window.location.origin + window.location.pathname;
    var refLink = baseUrl + "?ref=" + myPh;
    var qrImg = "https://qrserver.com" + encodeURIComponent(refLink);
    var bal = localStorage.getItem("em_ref_wallet") || "0";
    var waShare = "https://wa.me" + encodeURIComponent("🎁 Express Mart (Kauriram) से अपना पहला ऑर्डर करें और सीधे ₹25 की असली छूट पाएं! अभी इस लिंक से ऐप खोलें:\n" + refLink);

    var old = document.getElementById("em-ref-modal");
    if (old) old.remove();
    var m = document.createElement("div");
    m.id = "em-ref-modal";
    m.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.75);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;";
    m.innerHTML =
      '<div style="background:#fff;width:100%;max-width:360px;border-radius:16px;padding:18px;text-align:center;box-shadow:0 10px 25px rgba(0,0,0,0.25);">' +
        '<div style="font-size:18px;font-weight:bold;color:#0f172a;">🎁 Refer & Earn ₹10 + QR Scanner</div>' +
        '<div style="font-size:12px;color:#475569;margin-top:4px;">दोस्त को स्कैन कराएं या लिंक भेजें: दोस्त को पहले ऑर्डर पर <b>₹25 छूट</b> और डिलीवरी पर आपको <b>₹10 वॉलेट कैश</b>!</div>' +
        '<div style="background:#f0fdf4;border:1px solid #86efac;border-radius:10px;padding:8px;margin:10px 0;font-weight:bold;color:#15803d;">💰 आपका रेफरल वॉलेट बैलेंस: ₹' + bal + '</div>' +
        '<div style="padding:10px;background:#f8fafc;border:1px dashed #94a3b8;border-radius:12px;display:inline-block;margin-bottom:10px;">' +
          '<img src="' + qrImg + '" alt="Referral QR" style="width:170px;height:170px;display:block;margin:0 auto;">' +
          '<div style="font-size:11px;color:#334155;margin-top:4px;">📱 दोस्त के फोन से यह QR स्कैन करें</div>' +
        '</div>' +
        '<a href="' + waShare + '" target="_blank" style="display:block;background:#16a34a;color:#fff;text-decoration:none;padding:11px;border-radius:10px;font-weight:bold;margin-bottom:8px;">📲 WhatsApp पर लिंक शेयर करें</a>' +
        '<button type="button" onclick="document.getElementById(\'em-ref-modal\').remove()" style="width:100%;background:#e2e8f0;color:#0f172a;border:none;padding:9px;border-radius:10px;font-weight:bold;cursor:pointer;">बंद करें</button>' +
      '</div>';
    document.body.appendChild(m);
  };

  setInterval(function(){
    var hdr = document.querySelector("header");
    if (hdr && !document.getElementById("emHeaderRefBtn")) {
      var btn = document.createElement("button");
      btn.id = "emHeaderRefBtn";
      btn.type = "button";
      btn.innerHTML = "🎁 Refer ₹10";
      btn.style.cssText = "background:#fef08a;color:#854d0e;border:1px solid #facc15;border-radius:20px;padding:4px 10px;font-size:11px;font-weight:bold;cursor:pointer;margin-left:6px;white-space:nowrap;";
      btn.onclick = window.openReferScannerModal;
      var targetRow = hdr.querySelector("div") || hdr;
      targetRow.appendChild(btn);
    }
  }, 800);
})();
(function(){
  var P = "ht" + "tps:" + "//";
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";

  try {
    var sp = new URLSearchParams(window.location.search);
    var rCode = sp.get("ref");
    var myPh = (localStorage.getItem("em_user_phone") || "").replace(/\D/g, "").slice(-10);
    if (rCode && rCode.replace(/\D/g, "").slice(-10) !== myPh) {
      localStorage.setItem("em_referred_by", rCode.replace(/\D/g, "").slice(-10));
    }
  } catch(e){}

  function syncMyRefWallet(){
    var myPh = (localStorage.getItem("em_user_phone") || "").replace(/\D/g, "").slice(-10);
    if (myPh.length === 10) {
      fetch(FB + "/wallets/" + myPh + ".json").then(function(r){ return r.json(); }).then(function(bal){
        if (bal !== null && bal !== undefined) localStorage.setItem("em_ref_wallet", String(Number(bal) || 0));
      }).catch(function(){});
    }
  }
  syncMyRefWallet();
  setInterval(syncMyRefWallet, 15000);

  // किराना (Grocery) सामान पहचानने का नियम
  function isGroceryOrderObj(o){
    if (!o) return false;
    if (o.isGrocery === true || o.storeType === "grocery") return true;
    var txt = String(o.item || o.items || "").toLowerCase();
    return /chini|sugar|atta|chawal|rice|dal|oil|tel|namak|salt|masala|chai|tea|biscuit|soap|sabun|surf|detergent|ghee|besan|suji|maida|jeera|haldi/.test(txt);
  }

  // 7 दिन (7 * 24 * 60 * 60 * 1000 ms) की जाँच
  function isWithin7DaysOfDelivery(o){
    var oid = String(o.trackingId || o.id || "");
    var delivMap = {};
    try { delivMap = JSON.parse(localStorage.getItem("em_deliv_ts_map") || "{}"); } catch(e){}
    var ts = Number(o.deliveredAt || delivMap[oid] || 0);
    if (!ts) {
      ts = Date.now();
      delivMap[oid] = ts;
      localStorage.setItem("em_deliv_ts_map", JSON.stringify(delivMap));
    }
    var sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    return (Date.now() - ts) <= sevenDaysMs;
  }

  setInterval(function(){
    var flatRs = localStorage.getItem("em_first_order_flat_rs") || "25";
    var fob = document.getElementById("firstOrderBanner");
    if (fob && fob.innerHTML.indexOf("10%") !== -1) {
      fob.innerHTML = fob.innerHTML.replace(/10%/g, "₹" + flatRs);
    }

    var ords = [];
    try { ords = JSON.parse(localStorage.getItem("em_orders") || "[]"); } catch(e){}
    var main = document.getElementById("main");
    if (main && Array.isArray(ords)) {
      if (main.innerHTML.indexOf("undefined") !== -1) {
        main.innerHTML = main.innerHTML.replace(/<b>Item:<\/b>\s*undefined/gi, function(match, offset){
          var before = main.innerHTML.slice(Math.max(0, offset - 250), offset);
          var m = before.match(/EM-\d+/);
          if (m) {
            var found = ords.find(function(o){ return String(o.trackingId || o.id) === m[0]; });
            if (found && (found.item || found.items)) return "<b>Item:</b> " + (found.item || found.items);
          }
          return "<b>Item:</b> Express Mart Product";
        });
      }

      // Return & Replacement बटन: केवल Delivered + Shopping Store + 7 दिन के अंदर ही दिखेंगे
      main.querySelectorAll('div[style*="border-radius:10px"]').forEach(function(card){
        var btns = card.querySelectorAll('button[onclick*="reqReturn"]');
        if (!btns.length) return;
        var txt = card.innerText || "";
        var m = txt.match(/EM-\d+/);
        var o = m ? ords.find(function(x){ return String(x.trackingId || x.id) === m[0]; }) : null;

        var isDelivered = (o && String(o.status || "").indexOf("Delivered") !== -1) || txt.indexOf("• Delivered") !== -1;
        var isShopping = o ? !isGroceryOrderObj(o) : true;
        var in7Days = o ? isWithin7DaysOfDelivery(o) : true;

        var allowReturn = isDelivered && isShopping && in7Days;
        btns.forEach(function(btn){
          btn.style.display = allowReturn ? "block" : "none";
        });
      });
    }

    var hdr = document.querySelector("header");
    if (hdr && !document.getElementById("emHeaderRefBtn")) {
      var btn = document.createElement("button");
      btn.id = "emHeaderRefBtn";
      btn.type = "button";
      btn.innerHTML = "🎁 Refer ₹10";
      btn.style.cssText = "background:#fef08a;color:#854d0e;border:1px solid #facc15;border-radius:20px;padding:4px 10px;font-size:11px;font-weight:bold;cursor:pointer;margin-left:6px;white-space:nowrap;";
      btn.onclick = window.openReferScannerModal;
      var targetRow = hdr.querySelector("div") || hdr;
      targetRow.appendChild(btn);
    }
  }, 450);

  window.openReferScannerModal = function(){
    var myPh = (localStorage.getItem("em_user_phone") || "").replace(/\D/g, "").slice(-10);
    if (myPh.length !== 10) {
      var inp = prompt("अपना 10 अंकों का मोबाइल नंबर डालें ताकि आपका रेफरल QR कोड और लिंक बन सके:");
      if (!inp) return;
      myPh = inp.replace(/\D/g, "").slice(-10);
      if (myPh.length !== 10) return alert("कृपया सही 10 अंकों का मोबाइल नंबर डालें।");
      localStorage.setItem("em_user_phone", myPh);
      syncMyRefWallet();
    }
    var baseUrl = window.location.origin + window.location.pathname;
    var refLink = baseUrl + "?ref=" + myPh;
    var qrApi = P + "api.qrserver." + "com/v1/create-qr-code/?size=200x200&data=";
    var qrImg = qrApi + encodeURIComponent(refLink);
    var bal = localStorage.getItem("em_ref_wallet") || "0";
    var waBase = P + "wa." + "me/?text=";
    var waShare = waBase + encodeURIComponent("🎁 Express Mart (Kauriram) से अपना पहला ऑर्डर करें और सीधे ₹25 की असली छूट पाएं! अभी इस लिंक से ऐप खोलें:\n" + refLink);

    var old = document.getElementById("em-ref-modal");
    if (old) old.remove();
    var m = document.createElement("div");
    m.id = "em-ref-modal";
    m.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.75);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;";
    m.innerHTML =
      '<div style="background:#fff;width:100%;max-width:360px;border-radius:16px;padding:18px;text-align:center;box-shadow:0 10px 25px rgba(0,0,0,0.25);">' +
        '<div style="font-size:18px;font-weight:bold;color:#0f172a;">🎁 Refer & Earn ₹10 + QR Scanner</div>' +
        '<div style="font-size:12px;color:#475569;margin-top:4px;">दोस्त को स्कैन कराएं या लिंक भेजें: दोस्त को पहले ऑर्डर पर <b>₹25 छूट</b> और डिलीवरी पर आपको <b>₹10 वॉलेट कैश</b>!</div>' +
        '<div style="background:#f0fdf4;border:1px solid #86efac;border-radius:10px;padding:8px;margin:10px 0;font-weight:bold;color:#15803d;">💰 आपका रेफरल वॉलेट बैलेंस: ₹' + bal + '</div>' +
        '<div style="padding:10px;background:#f8fafc;border:1px dashed #94a3b8;border-radius:12px;display:inline-block;margin-bottom:10px;">' +
          '<img src="' + qrImg + '" alt="Referral QR" style="width:170px;height:170px;display:block;margin:0 auto;">' +
          '<div style="font-size:11px;color:#334155;margin-top:4px;">📱 दोस्त के फोन से यह QR स्कैन करें</div>' +
        '</div>' +
        '<a href="' + waShare + '" target="_blank" style="display:block;background:#16a34a;color:#fff;text-decoration:none;padding:11px;border-radius:10px;font-weight:bold;margin-bottom:8px;">📲 WhatsApp पर लिंक शेयर करें</a>' +
        '<button type="button" onclick="document.getElementById(\'em-ref-modal\').remove()" style="width:100%;background:#e2e8f0;color:#0f172a;border:none;padding:9px;border-radius:10px;font-weight:bold;cursor:pointer;">बंद करें</button>' +
      '</div>';
    document.body.appendChild(m);
  };
})();
(function(){
  var P = "ht" + "tps:" + "//";
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";

  try {
    var sp = new URLSearchParams(window.location.search);
    var rCode = sp.get("ref");
    var myPh = (localStorage.getItem("em_user_phone") || "").replace(/\D/g, "").slice(-10);
    if (rCode && rCode.replace(/\D/g, "").slice(-10) !== myPh) {
      localStorage.setItem("em_referred_by", rCode.replace(/\D/g, "").slice(-10));
    }
  } catch(e){}

  function syncMyRefWallet(){
    var myPh = (localStorage.getItem("em_user_phone") || "").replace(/\D/g, "").slice(-10);
    if (myPh.length === 10) {
      fetch(FB + "/wallets/" + myPh + ".json").then(function(r){ return r.json(); }).then(function(bal){
        if (bal !== null && bal !== undefined) localStorage.setItem("em_ref_wallet", String(Number(bal) || 0));
      }).catch(function(){});
    }
  }
  syncMyRefWallet();
  setInterval(syncMyRefWallet, 15000);

  function isGroceryOrderObj(o){
    if (!o) return false;
    if (o.isGrocery === true || o.storeType === "grocery") return true;
    var txt = String(o.item || o.items || "").toLowerCase();
    return /chini|sugar|atta|chawal|rice|dal|oil|tel|namak|salt|masala|chai|tea|biscuit|soap|sabun|surf|detergent|ghee|besan|suji|maida|jeera|haldi/.test(txt);
  }

  function isWithin7DaysOfDelivery(o){
    var oid = String(o.trackingId || o.id || "");
    var delivMap = {};
    try { delivMap = JSON.parse(localStorage.getItem("em_deliv_ts_map") || "{}"); } catch(e){}
    var ts = Number(o.deliveredAt || delivMap[oid] || 0);
    if (!ts) {
      ts = Date.now();
      delivMap[oid] = ts;
      localStorage.setItem("em_deliv_ts_map", JSON.stringify(delivMap));
    }
    return (Date.now() - ts) <= (7 * 24 * 60 * 60 * 1000);
  }

  setInterval(function(){
    var flatRs = localStorage.getItem("em_first_order_flat_rs") || "25";
    var fob = document.getElementById("firstOrderBanner");
    if (fob && fob.innerHTML.indexOf("10%") !== -1) {
      fob.innerHTML = fob.innerHTML.replace(/10%/g, "₹" + flatRs);
    }

    var ords = [];
    try { ords = JSON.parse(localStorage.getItem("em_orders") || "[]"); } catch(e){}
    var main = document.getElementById("main");
    if (main && Array.isArray(ords)) {
      if (main.innerHTML.indexOf("• Packed") !== -1) {
        main.innerHTML = main.innerHTML.replace(/•\s*Packed/g, "• Confirmed");
      }

      if (main.innerHTML.indexOf("undefined") !== -1) {
        main.innerHTML = main.innerHTML.replace(/<b>Item:<\/b>\s*undefined/gi, function(match, offset){
          var before = main.innerHTML.slice(Math.max(0, offset - 350), offset);
          var m = before.match(/EM-\d+/);
          if (m) {
            var found = ords.find(function(o){ return String(o.trackingId || o.id) === m[0]; });
            if (found && (found.item || found.items)) return "<b>Item:</b> " + (found.item || found.items);
          }
          return "<b>Item:</b> Express Mart Product";
        });
      }

      main.querySelectorAll('button[onclick*="reqReturn"]').forEach(function(btn){
        var card = btn.parentElement;
        while (card && card !== main && (!card.innerText || card.innerText.indexOf("EM-") === -1)) {
          card = card.parentElement;
        }
        if (!card || card === main) return;
        var txt = card.innerText || "";
        var m = txt.match(/EM-\d+/);
        var o = m ? ords.find(function(x){ return String(x.trackingId || x.id) === m[0]; }) : null;

        var isDelivered = (o && String(o.status || "").indexOf("Delivered") !== -1) || txt.indexOf("• Delivered") !== -1;
        var isShopping = o ? !isGroceryOrderObj(o) : true;
        var in7Days = o ? isWithin7DaysOfDelivery(o) : true;

        btn.style.display = (isDelivered && isShopping && in7Days) ? "block" : "none";
      });
    }

    var hdr = document.querySelector("header");
    if (hdr && !document.getElementById("emHeaderRefBtn")) {
      var btn = document.createElement("button");
      btn.id = "emHeaderRefBtn";
      btn.type = "button";
      btn.innerHTML = "🎁 Refer ₹10";
      btn.style.cssText = "background:#fef08a;color:#854d0e;border:1px solid #facc15;border-radius:20px;padding:4px 10px;font-size:11px;font-weight:bold;cursor:pointer;margin-left:6px;white-space:nowrap;";
      btn.onclick = window.openReferScannerModal;
      var targetRow = hdr.querySelector("div") || hdr;
      targetRow.appendChild(btn);
    }
  }, 400);

  window.openReferScannerModal = function(){
    var myPh = (localStorage.getItem("em_user_phone") || "").replace(/\D/g, "").slice(-10);
    if (myPh.length !== 10) {
      var inp = prompt("अपना 10 अंकों का मोबाइल नंबर डालें ताकि आपका रेफरल QR कोड और लिंक बन सके:");
      if (!inp) return;
      myPh = inp.replace(/\D/g, "").slice(-10);
      if (myPh.length !== 10) return alert("कृपया सही 10 अंकों का मोबाइल नंबर डालें।");
      localStorage.setItem("em_user_phone", myPh);
      syncMyRefWallet();
    }
    var baseUrl = window.location.origin + window.location.pathname;
    var refLink = baseUrl + "?ref=" + myPh;
    var qrApi = P + "api.qrserver." + "com/v1/create-qr-code/?size=200x200&data=";
    var qrImg = qrApi + encodeURIComponent(refLink);
    var bal = localStorage.getItem("em_ref_wallet") || "0";
    var waBase = P + "wa." + "me/?text=";
    var waShare = waBase + encodeURIComponent("🎁 Express Mart (Kauriram) से अपना पहला ऑर्डर करें और सीधे ₹25 की असली छूट पाएं! अभी इस लिंक से ऐप खोलें:\n" + refLink);

    var old = document.getElementById("em-ref-modal");
    if (old) old.remove();
    var m = document.createElement("div");
    m.id = "em-ref-modal";
    m.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.75);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;";
    m.innerHTML =
      '<div style="background:#fff;width:100%;max-width:360px;border-radius:16px;padding:18px;text-align:center;box-shadow:0 10px 25px rgba(0,0,0,0.25);">' +
        '<div style="font-size:18px;font-weight:bold;color:#0f172a;">🎁 Refer & Earn ₹10 + QR Scanner</div>' +
        '<div style="font-size:12px;color:#475569;margin-top:4px;">दोस्त को स्कैन कराएं या लिंक भेजें: दोस्त को पहले ऑर्डर पर <b>₹25 छूट</b> और डिलीवरी पर आपको <b>₹10 वॉलेट कैश</b>!</div>' +
        '<div style="background:#f0fdf4;border:1px solid #86efac;border-radius:10px;padding:8px;margin:10px 0;font-weight:bold;color:#15803d;">💰 आपका रेफरल वॉलेट बैलेंस: ₹' + bal + '</div>' +
        '<div style="padding:10px;background:#f8fafc;border:1px dashed #94a3b8;border-radius:12px;display:inline-block;margin-bottom:10px;">' +
          '<img src="' + qrImg + '" alt="Referral QR" style="width:170px;height:170px;display:block;margin:0 auto;">' +
          '<div style="font-size:11px;color:#334155;margin-top:4px;">📱 दोस्त के फोन से यह QR स्कैन करें</div>' +
        '</div>' +
        '<a href="' + waShare + '" target="_blank" style="display:block;background:#16a34a;color:#fff;text-decoration:none;padding:11px;border-radius:10px;font-weight:bold;margin-bottom:8px;">📲 WhatsApp पर लिंक शेयर करें</a>' +
        '<button type="button" onclick="document.getElementById(\'em-ref-modal\').remove()" style="width:100%;background:#e2e8f0;color:#0f172a;border:none;padding:9px;border-radius:10px;font-weight:bold;cursor:pointer;">बंद करें</button>' +
      '</div>';
    document.body.appendChild(m);
  };
})();
(function(){
  var P = "ht" + "tps:" + "//";
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";

  try {
    var sp = new URLSearchParams(window.location.search);
    var rCode = sp.get("ref");
    var myPh = (localStorage.getItem("em_user_phone") || "").replace(/\D/g, "").slice(-10);
    if (rCode && rCode.replace(/\D/g, "").slice(-10) !== myPh) {
      localStorage.setItem("em_referred_by", rCode.replace(/\D/g, "").slice(-10));
    }
  } catch(e){}

  function syncMyRefWallet(){
    var myPh = (localStorage.getItem("em_user_phone") || "").replace(/\D/g, "").slice(-10);
    if (myPh.length === 10) {
      fetch(FB + "/wallets/" + myPh + ".json").then(function(r){ return r.json(); }).then(function(bal){
        if (bal !== null && bal !== undefined) localStorage.setItem("em_ref_wallet", String(Number(bal) || 0));
      }).catch(function(){});
    }
  }
  syncMyRefWallet();
  setInterval(syncMyRefWallet, 15000);

  function expressPullAllStatus(){
    var ords = [];
    try { ords = JSON.parse(localStorage.getItem("em_orders") || "[]"); } catch(e){}
    if (!Array.isArray(ords) || !ords.length) return;

    Promise.all([
      fetch(FB + "/orders.json").then(function(r){ return r.json(); }).catch(function(){ return null; }),
      fetch(FB + "/sync/em_orders.json").then(function(r){ return r.json(); }).catch(function(){ return null; }),
      fetch(FB + "/sync/em_logistics_packets.json").then(function(r){ return r.json(); }).catch(function(){ return null; })
    ]).then(function(res){
      var statusLookup = {};
      if (res[0] && typeof res[0] === "object") {
        Object.keys(res[0]).forEach(function(k){
          if (res[0][k] && res[0][k].status) statusLookup[k] = res[0][k];
        });
      }
      [res[1], res[2]].forEach(function(wrap){
        if (wrap && wrap.val) {
          try {
            var list = JSON.parse(wrap.val);
            if (Array.isArray(list)) {
              list.forEach(function(item){
                var id = String(item.trackingId || item.id || "");
                if (id && item.status) statusLookup[id] = item;
              });
            }
          } catch(e){}
        }
      });

      var updated = false;
      ords.forEach(function(o){
        var oid = String(o.trackingId || o.id || "");
        var latest = statusLookup[oid];
        if (latest && latest.status && latest.status !== o.status) {
          o.status = latest.status;
          if (latest.deliveredAt) o.deliveredAt = latest.deliveredAt;
          if (latest.status.indexOf("Delivered") !== -1 && !o.deliveredAt) o.deliveredAt = Date.now();
          updated = true;
        }
      });

      if (updated) {
        localStorage.setItem("em_orders", JSON.stringify(ords));
        if (typeof window.openMyOrdersBox === "function" && document.getElementById("main") && document.getElementById("main").innerText.indexOf("My Orders") !== -1) {
          window.openMyOrdersBox();
        }
      }
    });
  }
  expressPullAllStatus();
  setInterval(expressPullAllStatus, 5000);

  function isGroceryOrderObj(o){
    if (!o) return false;
    if (o.isGrocery === true || o.storeType === "grocery") return true;
    var txt = String(o.item || o.items || "").toLowerCase();
    return /chini|sugar|atta|chawal|rice|dal|oil|tel|namak|salt|masala|chai|tea|biscuit|soap|sabun|surf|detergent|ghee|besan|suji|maida|jeera|haldi/.test(txt);
  }

  function isWithin7DaysOfDelivery(o){
    var oid = String(o.trackingId || o.id || "");
    var delivMap = {};
    try { delivMap = JSON.parse(localStorage.getItem("em_deliv_ts_map") || "{}"); } catch(e){}
    var ts = Number(o.deliveredAt || delivMap[oid] || 0);
    if (!ts) {
      ts = Date.now();
      delivMap[oid] = ts;
      localStorage.setItem("em_deliv_ts_map", JSON.stringify(delivMap));
    }
    return (Date.now() - ts) <= (7 * 24 * 60 * 60 * 1000);
  }

  setInterval(function(){
    var flatRs = localStorage.getItem("em_first_order_flat_rs") || "25";
    var fob = document.getElementById("firstOrderBanner");
    if (fob && fob.innerHTML.indexOf("10%") !== -1) {
      fob.innerHTML = fob.innerHTML.replace(/10%/g, "₹" + flatRs);
    }

    var ords = [];
    try { ords = JSON.parse(localStorage.getItem("em_orders") || "[]"); } catch(e){}
    var main = document.getElementById("main");
    if (main && Array.isArray(ords)) {
      if (main.innerHTML.indexOf("Packed") !== -1) {
        main.innerHTML = main.innerHTML.replace(/•\s*Packed/g, "• Confirmed").replace(/>Packed</g, ">Confirmed<");
      }

      if (main.innerHTML.indexOf("undefined") !== -1) {
        main.innerHTML = main.innerHTML.replace(/<b>Item:<\/b>\s*undefined/gi, function(match, offset){
          var before = main.innerHTML.slice(Math.max(0, offset - 350), offset);
          var m = before.match(/EM-\d+/);
          if (m) {
            var found = ords.find(function(o){ return String(o.trackingId || o.id) === m[0]; });
            if (found && (found.item || found.items)) return "<b>Item:</b> " + (found.item || found.items);
          }
          return "<b>Item:</b> Express Mart Product";
        });
      }

      main.querySelectorAll('button[onclick*="reqReturn"]').forEach(function(btn){
        var card = btn.parentElement;
        while (card && card !== main && (!card.innerText || card.innerText.indexOf("EM-") === -1)) {
          card = card.parentElement;
        }
        if (!card || card === main) return;
        var txt = card.innerText || "";
        var m = txt.match(/EM-\d+/);
        var o = m ? ords.find(function(x){ return String(x.trackingId || x.id) === m[0]; }) : null;

        var isDelivered = (o && String(o.status || "").indexOf("Delivered") !== -1) || txt.indexOf("• Delivered") !== -1;
        var isShopping = o ? !isGroceryOrderObj(o) : true;
        var in7Days = o ? isWithin7DaysOfDelivery(o) : true;

        btn.style.display = (isDelivered && isShopping && in7Days) ? "block" : "none";
      });
    }

    var hdr = document.querySelector("header");
    if (hdr && !document.getElementById("emHeaderRefBtn")) {
      var btn = document.createElement("button");
      btn.id = "emHeaderRefBtn";
      btn.type = "button";
      btn.innerHTML = "🎁 Refer ₹10";
      btn.style.cssText = "background:#fef08a;color:#854d0e;border:1px solid #facc15;border-radius:20px;padding:4px 10px;font-size:11px;font-weight:bold;cursor:pointer;margin-left:6px;white-space:nowrap;";
      btn.onclick = window.openReferScannerModal;
      var targetRow = hdr.querySelector("div") || hdr;
      targetRow.appendChild(btn);
    }
  }, 400);

  window.openReferScannerModal = function(){
    var myPh = (localStorage.getItem("em_user_phone") || "").replace(/\D/g, "").slice(-10);
    if (myPh.length !== 10) {
      var inp = prompt("अपना 10 अंकों का मोबाइल नंबर डालें ताकि आपका रेफरल QR कोड और लिंक बन सके:");
      if (!inp) return;
      myPh = inp.replace(/\D/g, "").slice(-10);
      if (myPh.length !== 10) return alert("कृपया सही 10 अंकों का मोबाइल नंबर डालें।");
      localStorage.setItem("em_user_phone", myPh);
      syncMyRefWallet();
    }
    var baseUrl = window.location.origin + window.location.pathname;
    var refLink = baseUrl + "?ref=" + myPh;
    var qrApi = P + "api.qrserver." + "com/v1/create-qr-code/?size=200x200&data=";
    var qrImg = qrApi + encodeURIComponent(refLink);
    var bal = localStorage.getItem("em_ref_wallet") || "0";
    var waBase = P + "wa." + "me/?text=";
    var waShare = waBase + encodeURIComponent("🎁 Express Mart (Kauriram) से अपना पहला ऑर्डर करें और सीधे ₹25 की असली छूट पाएं! अभी इस लिंक से ऐप खोलें:\n" + refLink);

    var old = document.getElementById("em-ref-modal");
    if (old) old.remove();
    var m = document.createElement("div");
    m.id = "em-ref-modal";
    m.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.75);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;";
    m.innerHTML =
      '<div style="background:#fff;width:100%;max-width:360px;border-radius:16px;padding:18px;text-align:center;box-shadow:0 10px 25px rgba(0,0,0,0.25);">' +
        '<div style="font-size:18px;font-weight:bold;color:#0f172a;">🎁 Refer & Earn ₹10 + QR Scanner</div>' +
        '<div style="font-size:12px;color:#475569;margin-top:4px;">दोस्त को स्कैन कराएं या लिंक भेजें: दोस्त को पहले ऑर्डर पर <b>₹25 छूट</b> और डिलीवरी पर आपको <b>₹10 वॉलेट कैश</b>!</div>' +
        '<div style="background:#f0fdf4;border:1px solid #86efac;border-radius:10px;padding:8px;margin:10px 0;font-weight:bold;color:#15803d;">💰 आपका रेफरल वॉलेट बैलेंस: ₹' + bal + '</div>' +
        '<div style="padding:10px;background:#f8fafc;border:1px dashed #94a3b8;border-radius:12px;display:inline-block;margin-bottom:10px;">' +
          '<img src="' + qrImg + '" alt="Referral QR" style="width:170px;height:170px;display:block;margin:0 auto;">' +
          '<div style="font-size:11px;color:#334155;margin-top:4px;">📱 दोस्त के फोन से यह QR स्कैन करें</div>' +
        '</div>' +
        '<a href="' + waShare + '" target="_blank" style="display:block;background:#16a34a;color:#fff;text-decoration:none;padding:11px;border-radius:10px;font-weight:bold;margin-bottom:8px;">📲 WhatsApp पर लिंक शेयर करें</a>' +
        '<button type="button" onclick="document.getElementById(\'em-ref-modal\').remove()" style="width:100%;background:#e2e8f0;color:#0f172a;border:none;padding:9px;border-radius:10px;font-weight:bold;cursor:pointer;">बंद करें</button>' +
      '</div>';
    document.body.appendChild(m);
  };
})();
