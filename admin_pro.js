var OTP = String(Math.floor(1000 + Math.random() * 9000));
if(document.getElementById("ownerScreenOtp")) document.getElementById("ownerScreenOtp").innerText = OTP;
var IMGS = [];

function unlockAdmin(){
  if (document.getElementById("admPass").value.trim() !== "273413") return alert("Galat Password!");
  if (document.getElementById("admOtpIn").value.trim() !== OTP) return alert("Galat OTP!");
  document.getElementById("adminLock").style.display = "none";
  document.getElementById("adminBody").style.display = "block";
  document.getElementById("lockBtn").style.display = "block";
  bindAdminCamBtn(); refreshAgentDropdown();
}

function showTab(n){
  [1,2,3,4].forEach(function(i){
    var s = document.getElementById("sec"+i), t = document.getElementById("t"+i);
    if(s) s.style.display = (i===n) ? "block" : "none";
    if(t) t.className = "tab" + (i===n ? " act" : "");
  });
  if(n===1){ bindAdminCamBtn(); refreshAgentDropdown(); }
  if(n===2) loadAdminOrders();
  if(n===3) renderAdminProductManager();
  if(n===4){ loadOfferConfig(); loadDeliveryBoys(); }
}

function bindAdminCamBtn(){
  var sec1 = document.getElementById("sec1"); if(!sec1) return;
  sec1.querySelectorAll("button").forEach(function(b){
    if(b.innerText.indexOf("कैमरा")!==-1 || b.innerText.indexOf("Scan")!==-1) b.onclick = startAdminCam;
  });
}

function startAdminCam(){
  var box = document.getElementById("admCamBox");
  if(!box){
    box = document.createElement("div"); box.id = "admCamBox"; box.style.cssText = "margin:10px 0;text-align:center;";
    var inp = document.getElementById("assignPktId"); if(inp) inp.parentNode.insertBefore(box, inp);
  }
  box.style.display = "block";
  box.innerHTML = '<video id="admVid" autoplay playsinline style="width:100%;max-height:200px;border-radius:8px;background:#000"></video>';
  if(navigator.mediaDevices && navigator.mediaDevices.getUserMedia){
    navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}}).then(function(st){
      window._admStream = st; var v = document.getElementById("admVid"); if(v) v.srcObject = st;
      if("BarcodeDetector" in window){
        var bd = new BarcodeDetector();
        window._admTmr = setInterval(function(){
          if(!v || v.readyState<2) return;
          bd.detect(v).then(function(c){ if(c.length){ document.getElementById("assignPktId").value = c[0].rawValue; stopAdminCam(); } }).catch(function(){});
        }, 600);
      }
    }).catch(function(){ stopAdminCam(); alert("Camera allow karein ya number likhein."); });
  }
}

function stopAdminCam(){
  if(window._admTmr) clearInterval(window._admTmr);
  if(window._admStream) window._admStream.getTracks().forEach(function(t){ t.stop(); });
  var b = document.getElementById("admCamBox"); if(b) b.style.display = "none";
}
function readProdImg(inp){
  IMGS = []; var prev = document.getElementById("imgPrev"); if(prev) prev.innerHTML = "";
  if(!inp.files || !inp.files.length) return;
  Array.from(inp.files).slice(0,4).forEach(function(file){
    var r = new FileReader();
    r.onload = function(e){
      var im = new Image();
      im.onload = function(){
        var cv = document.createElement("canvas"); cv.width = 400; cv.height = 400;
        cv.getContext("2d").drawImage(im, 0, 0, 400, 400);
        var url = cv.toDataURL("image/jpeg", 0.7); IMGS.push(url);
        if(prev) prev.innerHTML += '<img src="'+url+'" style="height:55px;margin:3px;border-radius:4px">';
      };
      im.src = e.target.result;
    };
    r.readAsDataURL(file);
  });
}

function saveStoreProduct(){
  var sec = document.getElementById("pSec").value, cat = document.getElementById("pCat").value.trim(), name = document.getElementById("pName").value.trim();
  var mrp = Number(document.getElementById("pMrp").value)||0, price = Number(document.getElementById("pPrice").value)||0;
  var sizes = document.getElementById("pSizes").value.trim(), colors = (document.getElementById("pColors")||{value:""}).value.trim();
  if(!name || !price) return alert("Naam aur Offer Rate dalein!");
  var list = JSON.parse(localStorage.getItem("em_custom_products")||"[]");
  list.unshift({id:"CP-"+Date.now(), sec:sec, cat:cat||"General", name:name, mrp:mrp||price, price:price, sizes:sizes, colors:colors, imgs:IMGS.slice()});
  localStorage.setItem("em_custom_products", JSON.stringify(list));
  IMGS = []; document.getElementById("pName").value = ""; document.getElementById("pPrice").value = "";
  if(document.getElementById("pColors")) document.getElementById("pColors").value = "";
  if(document.getElementById("imgPrev")) document.getElementById("imgPrev").innerHTML = "";
  renderAdminProductManager(); alert("Saman Live ho gaya!");
}

function getDeliveryBoys(){ return JSON.parse(localStorage.getItem("em_delivery_boys")||"[]"); }

function addDeliveryBoy(){
  var n = document.getElementById("agNewName").value.trim(), p = document.getElementById("agNewPhone").value.trim();
  if(!n || p.length<10) return alert("Naam aur 10-digit number dalein!");
  var a = getDeliveryBoys(); a.push({partnerId:"EMP-"+p.slice(-4), name:n, phone:p});
  localStorage.setItem("em_delivery_boys", JSON.stringify(a));
  document.getElementById("agNewName").value = ""; document.getElementById("agNewPhone").value = "";
  loadDeliveryBoys(); refreshAgentDropdown(); alert("Agent Jud Gaya!");
}

function loadDeliveryBoys(){
  var ords = JSON.parse(localStorage.getItem("em_orders")||"[]");
  document.getElementById("deliveryBoysList").innerHTML = getDeliveryBoys().map(function(b){
    var ph10 = String(b.phone||"").slice(-10), del = 0, pen = 0, cash = 0;
    ords.forEach(function(o){
      if(String(o.deliveryPhone||"").slice(-10) === ph10){
        if(o.status === "Delivered"){ del++; if(!o.cashSettled && String(o.payMode||"COD").indexOf("COD")!==-1) cash += Number(o.total||0); }
        else if(String(o.status||"").indexOf("Cancelled")===-1) pen++;
      }
    });
    return '<div class="card" style="background:#f0fdf4;border:1px solid #bbf7d0"><b>'+b.name+'</b> ('+b.phone+')<br><small>Del: '+del+' | Pen: '+pen+' | Cash: Rs.'+cash+'</small></div>';
  }).join("");
}

function refreshAgentDropdown(){
  var el = document.getElementById("selectAgentDropdown"); if(!el) return;
  el.innerHTML = '<option value="">-- Delivery Boy --</option>' + getDeliveryBoys().map(function(b){ return '<option value="'+b.name+'|'+b.phone+'">'+b.name+' ('+b.phone+')</option>'; }).join("");
}
function ownerAssignPacket(){
  var id = document.getElementById("assignPktId").value.trim().toUpperCase();
  var ag = getDeliveryBoys()[0];
  var sel = document.getElementById("selectAgentDropdown");
  if(sel && sel.value){ var pt = sel.value.split("|"); ag = {name:pt[0], phone:pt[1]}; }
  if(!id || !ag) return alert("Tracking ID aur Ladka dono chunein!");
  var orders = JSON.parse(localStorage.getItem("em_orders")||"[]"), found = false;
  orders.forEach(function(o){ if((o.trackingId||o.id)===id){ o.status = "Out for Delivery"; o.deliveryBoy = ag.name; o.deliveryPhone = ag.phone; found = true; } });
  localStorage.setItem("em_orders", JSON.stringify(orders));
  var ph = String(ag.phone).replace(/\D/g,""); if(ph.length===10) ph="91"+ph;
  var S = String.fromCharCode(47,47);
  var appUrl = "https:" + S + "rahamaniyataufiq-ship-it.github.io/Express-Mart-/delivery.html";
  window.open("https:" + S + "wa.me/" + ph + "?text=" + encodeURIComponent("Express Mart Delivery: " + id + "\nLink: " + appUrl));
  alert(found ? "Packet Assigned & Dispatched!" : "ID Orders list me nahi mili!");
}

function quickAssign(tid){ document.getElementById("assignPktId").value = tid; showTab(1); }

function makeCodeSvg(txt){
  var bars = '<svg width="46" height="195" viewBox="0 0 46 195"><rect width="46" height="195" fill="#fff"/>';
  for(var y=4; y<190; y+=4){
    var c = txt.charCodeAt(y % txt.length);
    var h = (c % 3 === 0) ? 3 : 1.5;
    if((c + y) % 2 === 0) bars += '<rect x="2" y="'+y+'" width="42" height="'+h+'" fill="#000"/>';
  }
  bars += '</svg>';
  var qr = '<svg width="115" height="115" viewBox="0 0 21 21"><rect width="21" height="21" fill="#fff"/>';
  function finder(ox, oy){
    qr += '<rect x="'+ox+'" y="'+oy+'" width="7" height="7" fill="#000"/><rect x="'+(ox+1)+'" y="'+(oy+1)+'" width="5" height="5" fill="#fff"/><rect x="'+(ox+2)+'" y="'+(oy+2)+'" width="3" height="3" fill="#000"/>';
  }
  finder(0,0); finder(14,0); finder(0,14);
  for(var r=0; r<21; r++){
    for(var col=0; col<21; col++){
      if((r<8 && col<8) || (r<8 && col>12) || (r>12 && col<8)) continue;
      var v = (txt.charCodeAt((r*7+col)%txt.length) + r*3 + col*5) % 3;
      if(v === 0) qr += '<rect x="'+col+'" y="'+r+'" width="1" height="1" fill="#000"/>';
    }
  }
  qr += '</svg>';
  return { bars: bars, qr: qr };
}

function printEmLabel(tid){
  var o = JSON.parse(localStorage.getItem("em_orders")||"[]").find(function(x){ return (x.trackingId||x.id)===tid; });
  if(!o) return;
  var id = o.trackingId || o.id, nm = o.customer || o.name || "Customer", ph = o.phone || o.mobile || "";
  var ad = o.address || "Kauriram 273413", tot = o.total || o.amount || 0, pm = o.payMode || "COD";
  var itms = Array.isArray(o.items) ? o.items.map(function(i){ return i.name + " x" + (i.qty||1); }).join(", ") : (o.items || "Order Items");
  var gfx = makeCodeSvg(id);
  var w = window.open("","_blank");
  w.document.write('<html><head><style>@page{size:6in 2in;margin:0}body{margin:0;padding:6px;font-family:Arial,sans-serif;background:#fff}.wrap{position:relative;width:5.8in;height:1.85in;padding:10px;box-sizing:border-box;display:flex;gap:10px;align-items:center}' +
    '.c{position:absolute;width:16px;height:16px;border:3px solid #000}.tl{top:2px;left:2px;border-right:none;border-bottom:none}.tr{top:2px;right:2px;border-left:none;border-bottom:none}.bl{bottom:2px;left:2px;border-right:none;border-top:none}.br{bottom:2px;right:2px;border-left:none;border-top:none}' +
    '.bar-col{display:flex;align-items:center;gap:4px}.awb-v{writing-mode:vertical-rl;font-weight:bold;font-size:11px;letter-spacing:1px}' +
    '.mid{flex:1;display:flex;flex-direction:column;justify-content:space-between;height:100%}.top-r{display:flex;justify-content:space-between;align-items:flex-start}' +
    '.cod-box{font-size:20px;font-weight:900;border:2px solid #000;padding:2px 8px;border-radius:4px}.cust{font-size:11px;line-height:1.3;margin-top:4px}' +
    '</style></head><body onload="window.print()">' +
    '<div class="wrap"><div class="c tl"></div><div class="c tr"></div><div class="c bl"></div><div class="c br"></div>' +
    '<div class="bar-col">'+gfx.bars+'<div class="awb-v">'+id+'</div></div>' +
    '<div class="mid"><div class="top-r"><div><div style="font-size:11px;font-weight:bold">STD Express-Mart Logistics</div><div style="font-size:13px;font-weight:900">KAU/273413</div><div class="cod-box" style="margin-top:4px">'+pm+' ₹'+tot+'</div></div><div>'+gfx.qr+'</div></div>' +
    '<div class="cust"><b>'+nm+'</b> ('+ph+')<br>'+ad+'<br><span style="font-size:10px">Item: '+itms+'</span><div style="text-align:right;font-weight:bold;font-size:10px;margin-top:2px">Ordered Through Express Mart</div></div></div></div></body></html>');
  w.document.close();
}

function dispatchEmOrder(tid){
  var orders = JSON.parse(localStorage.getItem("em_orders")||"[]");
  orders.forEach(function(o){ if((o.trackingId||o.id)===tid) o.status = "Out for Delivery"; });
  localStorage.setItem("em_orders", JSON.stringify(orders));
  loadAdminOrders();
  alert("Order " + tid + " Dispatched!");
}
function loadAdminOrders(){
  var orders = JSON.parse(localStorage.getItem("em_orders")||"[]");
  var rets = JSON.parse(localStorage.getItem("em_return_requests")||"[]");
  var boys = getDeliveryBoys();
  var boyOpts = '<option value="">-- Ladka Chunein --</option>' + boys.map(function(b){ return '<option value="'+b.name+'|'+b.phone+'">'+b.name+' ('+b.phone+')</option>'; }).join("");
  var retHtml = rets.map(function(r, idx){
    var rId = r.trackingId || r.orderId || r.id;
    if(!rId || rId === "undefined") return "";
    var rName = r.customer || r.name || "Customer";
    var rPhone = r.phone || r.mobile || "";
    return '<div class="card" style="border-left:4px solid #ef4444"><b>Return: '+rId+'</b> ('+(r.reason||"Return Request")+')<br>👤 <b>'+rName+'</b> ('+rPhone+') • 📍 '+(r.address||"")+'<select id="retBoy_'+idx+'">'+boyOpts+'</select><button class="btn-green" onclick="appRet('+idx+')">Approve & Assign</button></div>';
  }).join("");
  var ordHtml = '<h3>Customer Orders & Packing List ('+orders.length+')</h3>' + orders.slice().reverse().map(function(o){
    var id = o.trackingId || o.id, nm = o.customer || o.name || "Customer", ph = o.phone || o.mobile || "";
    var itms = Array.isArray(o.items) ? o.items.map(function(i){ return i.name + " x" + (i.qty||1); }).join(", ") : (o.items || "");
    var st = o.status || "Pending";
    return '<div class="card"><div><b>🆔 '+id+'</b> • <span style="color:#16a34a;font-weight:bold">'+st+'</span></div><div>👤 '+nm+' ('+ph+')</div><div style="background:#f8fafc;padding:6px;margin:6px 0;border-radius:6px">🛍️ '+itms+'<br>📍 '+(o.address||"")+'<br>💰 <b>Rs.'+(o.total||0)+'</b></div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px"><button class="btn-dark" onclick="printEmLabel(\''+id+'\')">🖨️ 2x6 Label</button><button class="btn-blue" onclick="dispatchEmOrder(\''+id+'\')">🚚 Dispatch</button><button class="btn-green" onclick="quickAssign(\''+id+'\')">🛵 Assign</button></div></div>';
  }).join("");
  document.getElementById("allOrdersList").innerHTML = retHtml + ordHtml;
}

function appRet(i){
  var r = JSON.parse(localStorage.getItem("em_return_requests")||"[]");
  var sel = document.getElementById("retBoy_"+i);
  var val = sel ? sel.value : "";
  if(!val) return alert("Ladka chunein!");
  var parts = val.split("|"), ret = r[i];
  var rId = ret.trackingId || ret.orderId || ret.id || "Return";
  var rName = ret.customer || ret.name || "Customer", rPhone = ret.phone || ret.mobile || "";
  ret.status = "Pickup Assigned"; ret.deliveryBoy = parts[0]; ret.deliveryPhone = parts[1];
  localStorage.setItem("em_return_requests", JSON.stringify(r));
  var ph = parts[1].replace(/\D/g,""); if(ph.length===10) ph="91"+ph;
  var S = String.fromCharCode(47,47);
  var appUrl = "https:" + S + "rahamaniyataufiq-ship-it.github.io/Express-Mart-/delivery.html";
  var msg = "Return Pickup: " + rId + "\nCustomer: " + rName + " (" + rPhone + ")\nAddress: " + (ret.address||"") + "\nLink: " + appUrl;
  window.open("https:" + S + "wa.me/" + ph + "?text=" + encodeURIComponent(msg));
  loadAdminOrders(); alert("Return Approved & Assigned!");
}

var DEF_PRODS = [
  {id:"1",name:"Men's Cotton Shirt",mrp:899,price:449,colors:"Navy,White"},
  {id:"2",name:"Women's Kurti Set",mrp:1199,price:599,colors:"Pink,Yellow"},
  {id:"3",name:"Sports Running Shoes",mrp:1299,price:649,colors:"Black,White"},
  {id:"4",name:"UV Aviator Sunglasses",mrp:899,price:299,colors:"Black,Gold"},
  {id:"5",name:"Fast Charger & Cable",mrp:799,price:349,colors:"White,Black"},
  {id:"6",name:"Electric Kettle 1.5L",mrp:1199,price:699,colors:"Silver"},
  {id:"11",name:"Aashirvaad Atta 5kg",mrp:260,price:235,colors:""},
  {id:"12",name:"Mustard Oil 1L",mrp:175,price:145,colors:""},
  {id:"13",name:"Arhar Dal 1kg",mrp:180,price:160,colors:""}
];

function renderAdminProductManager(qStr){
  var q = (qStr !== undefined ? qStr : (document.getElementById("admProdQ")||{value:""}).value).toLowerCase();
  var cust = JSON.parse(localStorage.getItem("em_custom_products")||"[]");
  var stk = JSON.parse(localStorage.getItem("em_stock_map")||"{}");
  var imgMap = JSON.parse(localStorage.getItem("em_prod_imgs")||"{}");
  var all = cust.map(function(p, i){ return {id:String(p.id), name:p.name, price:p.price, mrp:p.mrp, colors:p.colors||"", isCust:true, cIdx:i, imgs:p.imgs||imgMap[p.id]||[]}; })
    .concat(DEF_PRODS.map(function(p){ return {id:String(p.id), name:p.name, price:p.price, mrp:p.mrp, colors:p.colors||"", isCust:false, imgs:imgMap[p.id]||[]}; }));
  var liveCnt = all.filter(function(p){ return stk[p.id] !== false; }).length;
  var filt = all.filter(function(p){ return !q || p.name.toLowerCase().indexOf(q) !== -1; });
  var topBar = '<div style="background:#f8fafc;border:1px solid #cbd5e1;padding:8px;border-radius:8px;margin-bottom:8px">' +
    '<div style="font-size:12px;font-weight:bold;margin-bottom:5px">📊 कुल सामान: '+all.length+' | <span style="color:#16a34a">LIVE: '+liveCnt+'</span> | <span style="color:#ef4444">UNLIVE: '+(all.length-liveCnt)+'</span></div>' +
    '<input id="admProdQ" value="'+q+'" oninput="renderAdminProductManager(this.value)" placeholder="🔍 सामान का नाम खोजें..." style="width:100%;padding:8px;border:1px solid #94a3b8;border-radius:6px"></div>';
  var listHtml = filt.map(function(p){
    var live = stk[p.id] !== false;
    var thumb = p.imgs.length ? '<img src="'+p.imgs[0]+'" style="width:45px;height:45px;object-fit:cover;border-radius:6px">' : '<div style="width:45px;height:45px;background:#e2e8f0;border-radius:6px;display:flex;align-items:center;justify-content:center">🛍️</div>';
    var delBtn = p.isCust ? '<button style="background:#ef4444;color:#fff;padding:6px 8px;border:none;border-radius:6px;font-size:11px" onclick="delProd('+p.cIdx+')">🗑️ Delete</button>' : '';
    var colBtn = p.isCust ? '<button style="background:#0284c7;color:#fff;padding:6px 8px;border:none;border-radius:6px;font-size:11px" onclick="editProdColor('+p.cIdx+')">🎨 Color</button>' : '';
    return '<div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:8px">' +
      '<div style="display:flex;align-items:center;gap:8px">'+thumb+'<div><b>'+p.name+'</b><br><small>Rs.'+p.price+' <del>Rs.'+p.mrp+'</del></small></div></div>' +
      '<div style="display:flex;flex-direction:column;gap:4px"><button style="background:'+(live?"#16a34a":"#64748b")+';color:#fff;padding:6px 10px;border:none;border-radius:6px;font-size:11px;font-weight:bold" onclick="togStk(\''+p.id+'\')">'+(live?"✅ LIVE":"⛔ UNLIVE")+'</button>'+colBtn+delBtn+'</div></div>';
  }).join("");
  document.getElementById("adminProductList").innerHTML = topBar + listHtml;
}

function editProdColor(idx){ var list = JSON.parse(localStorage.getItem("em_custom_products")||"[]"); if(!list[idx]) return; var c = prompt("Naye Colors likhein (Black, White):", list[idx].colors||""); if(c!==null){ list[idx].colors = c; localStorage.setItem("em_custom_products", JSON.stringify(list)); renderAdminProductManager(); } }
function togStk(id){ var stk = JSON.parse(localStorage.getItem("em_stock_map")||"{}"); stk[id] = (stk[id]===false); localStorage.setItem("em_stock_map", JSON.stringify(stk)); renderAdminProductManager(); }
function delProd(idx){ if(!confirm("Saman hatayein?")) return; var list = JSON.parse(localStorage.getItem("em_custom_products")||"[]"); list.splice(idx,1); localStorage.setItem("em_custom_products", JSON.stringify(list)); renderAdminProductManager(); }
function loadOfferConfig(){ var c = JSON.parse(localStorage.getItem("em_offer_cfg")||"{}"); if(c.firstPct) document.getElementById("cfgFirstPct").value = c.firstPct; if(c.bannerTxt) document.getElementById("cfgBannerTxt").value = c.bannerTxt; }
function saveStoreOfferConfig(){ localStorage.setItem("em_offer_cfg", JSON.stringify({firstPct: Number(document.getElementById("cfgFirstPct").value)||30, bannerTxt: document.getElementById("cfgBannerTxt").value})); alert("Offer Saved!"); }
