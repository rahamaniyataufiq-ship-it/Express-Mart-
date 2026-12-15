<!DOCTYPE html>
<html lang="hi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0,maximum-scale=1.0,user-scalable=no">
<title>Express Mart - Kauriram 273413</title>
<style>
*{box-sizing:border-box;margin:0;padding:0;font-family:Arial,sans-serif}
body{background:#f1f3f6;padding-bottom:80px;color:#111}
header{background:#2874f0;color:#fff;padding:10px 14px;position:sticky;top:0;z-index:100}
.top-row,.pin-strip,.chini-bar,.nav{display:flex;justify-content:space-between;align-items:center}
.pin-strip{background:rgba(0,0,0,.2);padding:5px 8px;border-radius:6px;margin:6px 0;font-size:12px}
.pin-strip input{width:85px;padding:4px;border:none;border-radius:4px;font-weight:bold}
.pin-strip button{background:#ffe500;border:none;padding:4px 10px;border-radius:4px;font-weight:bold}
.search{width:100%;padding:9px;border:none;border-radius:6px;font-size:13px}
.step-boxes,.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:10px}
.step-box{background:#fff;padding:10px;border-radius:10px;text-align:center;border:2px solid #cbd5e1;cursor:pointer}
.step-box.act-normal{background:#2874f0;color:#fff;border-color:#ffe500}
.step-box.act-grocery{background:#2e7d32;color:#fff;border-color:#ffe500}
.cats{display:flex;gap:8px;overflow-x:auto;background:#fff;padding:10px}
.cats button{background:#e7f0ff;color:#2874f0;border:1px solid #bfdbfe;padding:6px 12px;border-radius:16px;font-size:12px;white-space:nowrap;font-weight:bold}
.cats button.act{background:#2874f0;color:#fff}
.chini-bar{background:linear-gradient(90deg,#ff512f,#dd2476);color:#fff;margin:10px;padding:10px 12px;border-radius:10px}
.offer-strip{background:#16a34a;color:#fff;margin:6px 10px 0;padding:8px;border-radius:8px;text-align:center;font-size:12px;font-weight:bold}
.card{background:#fff;border-radius:8px;padding:8px;box-shadow:0 1px 4px rgba(0,0,0,.1);display:flex;flex-direction:column;position:relative}
.card img,.p-icon{width:100%;height:120px;object-fit:cover;border-radius:6px;background:#f8fafc;display:flex;align-items:center;justify-content:center;font-size:48px}
.off-tag{position:absolute;top:6px;left:6px;background:#16a34a;color:#fff;font-size:10px;font-weight:bold;padding:2px 6px;border-radius:4px}
.out-tag,.oos-tag{position:absolute;top:6px;right:6px;background:#dc2626;color:#fff;font-size:10px;font-weight:bold;padding:2px 6px;border-radius:4px}
select,input{width:100%;padding:6px;margin-top:5px;border:1px solid #ccc;border-radius:6px;font-size:12px}
.btn,.btn-add{width:100%;background:#ffe500;color:#111;border:none;padding:8px;border-radius:6px;font-weight:bold;margin-top:6px;cursor:pointer}
.btn-main,.btn-blue{width:100%;background:#2874f0;color:#fff;border:none;padding:10px;border-radius:8px;font-weight:bold;margin-top:8px;cursor:pointer}
.nav{position:fixed;bottom:0;left:0;right:0;background:#fff;border-top:1px solid #ddd;padding:6px 8px;z-index:99}
.nav button{background:none;border:none;font-weight:bold;font-size:13px;color:#2874f0;cursor:pointer}
.box{background:#fff;margin:12px;padding:15px;border-radius:8px}
#emPosterModal{display:none;position:fixed;inset:0;background:rgba(0,0,0,.85);z-index:10000;align-items:center;justify-content:center;padding:14px}
.pm-wrap{position:relative;width:100%;max-width:400px;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.6)}
.pm-close{position:absolute;top:10px;right:10px;width:34px;height:34px;border-radius:50%;background:rgba(0,0,0,.75);color:#fff;border:2px solid #fff;font-size:18px;font-weight:bold;cursor:pointer;z-index:2}
</style>
<link rel="manifest" href="manifest.json">
<link rel="icon" type="image/png" href="icon-customer.png">
<link rel="apple-touch-icon" href="icon-customer.png">
<meta name="theme-color" content="#ff6600">
</head>
<body>
<header>
  <div class="top-row">
    <div style="font-size:17px"><b>Express <span style="color:#ffe500">Mart</span></b></div>
    <div style="display:flex;gap:6px;align-items:center">
      <button type="button" onclick="openMyOrdersBox()" style="background:#ffe500;border:none;padding:5px 8px;border-radius:6px;font-size:11px;font-weight:bold">📦 Orders</button>
      <div id="userArea" onclick="openCustomerOtpLogin()" style="background:rgba(255,255,255,.2);padding:5px 9px;border-radius:14px;font-size:12px;cursor:pointer">👤 Login</div>
    </div>
  </div>
  <div class="pin-strip">
    <span>📍 PIN:</span>
    <input id="pinBox" value="273413" maxlength="6">
    <button type="button" onclick="checkKauriram()">Check</button>
    <span id="pinMsg" style="margin-left:auto;color:#ffe500;font-weight:bold">कौड़ीराम 273413 ✔</span>
  </div>
  <input class="search" id="q" oninput="emShowCatalog()" placeholder="Search Shirt, Shoes, Grocery in Kauriram...">
</header>
<div class="offer-strip" id="firstOrderBanner">🎉 धमाका ऑफर: पहले ऑर्डर पर सीधे 10% की असली छूट!</div>
<div class="step-boxes">
  <div class="step-box act-normal" id="boxNormal" onclick="emSetSection('normal')"><b>🛍️ Normal Order</b><div style="font-size:11px;margin-top:3px">कपड़े, जूते, इलेक्ट्रॉनिक्स</div></div>
  <div class="step-box" id="boxGrocery" onclick="emSetSection('grocery')"><b>🥦 Grocery Store</b><div style="font-size:11px;margin-top:3px">किराना, आटा, तेल, दाल</div></div>
</div>
<div class="cats" id="cats"></div>
<div class="chini-bar">
  <div><b>🔥 ₹9 चीनी धमाका</b><div style="font-size:11px">1Kg चीनी ₹9 में (₹599+ की खरीद पर)</div></div>
  <button type="button" onclick="addProductToSmartCart('999','1Kg चीनी (₹9 ऑफर)',9,true)" style="background:#ffe500;border:none;padding:7px 11px;border-radius:6px;font-weight:bold">+ ₹9 में लें</button>
</div>
<div id="main"></div>
<div class="nav">
  <button type="button" onclick="emGoHome()">🏠 Home</button>
  <button type="button" onclick="openSmartCartModal()" style="background:#2874f0;color:#fff;padding:8px 14px;border-radius:20px">🛒 <span id="cart-summary">0 सामान | ₹0</span></button>
  <button type="button" onclick="openMyOrdersBox()">📦 Orders</button>
</div>

<div id="emPosterModal">
  <div class="pm-wrap">
    <button type="button" class="pm-close" onclick="closeEmPoster()">✕</button>
    <img id="emPosterImg" src="" alt="Welcome Offer" style="width:100%;max-height:74vh;object-fit:contain;display:block;background:#0f172a">
    <div style="padding:10px;background:#fff">
      <button type="button" onclick="closeEmPoster()" style="width:100%;background:linear-gradient(90deg,#16a34a,#15803d);color:#fff;border:none;padding:12px;border-radius:10px;font-weight:bold;font-size:15px">🛍️ अभी शॉपिंग शुरू करें</button>
    </div>
  </div>
</div>
<script src="app_engine.js?v=5"></script>
<script src="en_catalog_pro.js?v=10"></script>
<script src="part2.js?v=6"></script>
<script>
function closeEmPoster(){
  var m = document.getElementById("emPosterModal");
  if(m) m.style.display = "none";
  sessionStorage.setItem("em_poster_seen", "1");
}

function checkAndShowPoster(){
  if(sessionStorage.getItem("em_poster_seen") === "1") return;
  var pCfg = {};
  try { pCfg = JSON.parse(localStorage.getItem("en_welcome_poster") || "{}"); } catch(e){}
  if(pCfg && pCfg.enabled === false) return;
  var imgEl = document.getElementById("emPosterImg");
  var modalEl = document.getElementById("emPosterModal");
  if(!imgEl || !modalEl) return;
  if(pCfg && pCfg.img){
    imgEl.onload = function(){ modalEl.style.display = "flex"; };
    imgEl.src = pCfg.img;
  } else {
    imgEl.onload = function(){ modalEl.style.display = "flex"; };
    imgEl.onerror = function(){ modalEl.style.display = "none"; };
    imgEl.src = "./welcome.png?t=" + new Date().toDateString();
  }
}

function applyLiveLossLeaderBanner(){
  var bar = document.querySelector(".chini-bar");
  if(!bar) return;
  var cfg = {};
  try { cfg = JSON.parse(localStorage.getItem("en_loss_leader") || "{}"); } catch(e){}
  if(cfg.enabled === false){ bar.style.display = "none"; return; }
  bar.style.display = "flex";
  if(cfg.name){
    var divs = bar.getElementsByTagName("div");
    if(divs[0]) divs[0].innerHTML = "<b>" + (cfg.title || "🔥 स्पेशल ऑफर") + "</b><div style='font-size:11px'>" + cfg.name + " ₹" + (cfg.price || 9) + " में (₹" + (cfg.minAmount || 599) + "+ की खरीद पर)</div>";
    var btn = bar.querySelector("button");
    if(btn) btn.innerText = "+ ₹" + (cfg.price || 9) + " में लें";
  }
}

(function(){
  var S = String.fromCharCode(47, 47);
  var P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fh-default-rtdb.firebaseio." + "com";
  var origSet = localStorage.setItem.bind(localStorage);
  var syncing = false, firstLoadDone = false, deferredPrompt = null;

  var urlRef = new URLSearchParams(window.location.search).get("ref");
  if (urlRef) origSet("em_pending_ref", urlRef);

  window.addEventListener("beforeinstallprompt", function(e) {
    e.preventDefault();
    deferredPrompt = e;
    showAutoDownloadBanner();
  });

  function triggerAppDownload() {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function(res) {
        if (res.outcome === "accepted") {
          var b = document.getElementById("emAutoBanner");
          if (b) b.remove();
        }
        deferredPrompt = null;
      });
    } else {
      alert("📲 ऐप डाउनलोड करने के लिए:\n1. ऊपर दाईं तरफ 3 बिंदु (⋮) दबाएं।\n2. 'Install app' या 'Add to Home screen' चुनें।");
    }
  }

  function showAutoDownloadBanner() {
    if (window.matchMedia("(display-mode: standalone)").matches) return;
    var topRow = document.querySelector(".top-row div:last-child");
    if (topRow && !document.getElementById("emDIBtn")) {
      var b = document.createElement("button");
      b.id = "emDIBtn"; b.type = "button"; b.innerText = "📲 App";
      b.style.cssText = "background:#16a34a;color:#fff;border:none;padding:5px 8px;border-radius:6px;font-size:11px;font-weight:bold;cursor:pointer";
      b.onclick = triggerAppDownload;
      topRow.insertBefore(b, topRow.firstChild);
    }
  }
  setTimeout(showAutoDownloadBanner, 1200);

  localStorage.setItem = function(k, v) {
    origSet(k, v);
    if (syncing) return;
    var lk = k.toLowerCase();
    if (lk.indexOf("cart") !== -1 || lk.indexOf("user") !== -1 || lk.indexOf("login") !== -1 || lk.indexOf("otp") !== -1) return;

    fetch(FB + "/sync/" + encodeURIComponent(k) + ".json", {
      method: "PUT",
      body: JSON.stringify({ val: v, t: Date.now() })
    }).catch(function(){});
    if (k === "en_orders") fetch(FB + "/orders.json", { method: "PUT", body: v }).catch(function(){});
  };

  function pullCustomer() {
    fetch(FB + "/sync.json").then(function(r){ return r.json(); }).then(function(all){
      if (!all) return;
      syncing = true;
      var ref = false;
      Object.keys(all).forEach(function(k){
        var lk = k.toLowerCase();
        if (lk.indexOf("cart") !== -1 || lk.indexOf("user") !== -1 || lk.indexOf("login") !== -1 || lk.indexOf("otp") !== -1) return;
        if (all[k] && all[k].val && localStorage.getItem(k) !== all[k].val) {
          origSet(k, all[k].val);
          if (lk.indexOf("prod") !== -1 || lk.indexOf("config") !== -1 || lk.indexOf("poster") !== -1 || lk.indexOf("loss") !== -1) ref = true;
        }
      });
      if (!firstLoadDone) setTimeout(checkAndShowPoster, 400);
      firstLoadDone = true;
      syncing = false;
      applyLiveLossLeaderBanner();
      if (ref && typeof emShowCatalog === "function") emShowCatalog();
      if (typeof emSetSection === "function" && !document.getElementById("main").innerHTML) emSetSection("normal");
    }).catch(function(){
      syncing = false;
      if (!firstLoadDone) { firstLoadDone = true; checkAndShowPoster(); }
    });
  }

  applyLiveLossLeaderBanner();
  pullCustomer();
  setInterval(pullCustomer, 3500);
})();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.getRegistrations().then(function(regs) {
    regs.forEach(function(r) { r.unregister(); });
  });
}
</script>
<script src="fix.js?v=57"></script>
</body>
</html>
