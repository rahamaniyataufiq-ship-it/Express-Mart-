var EM_SEC = "normal", EM_CUR = "All", genCustOtp = "";
function checkKauriram(){
  var p = (document.getElementById("pinBox").value||"").trim(), m = document.getElementById("pinMsg");
  m.innerText = (p === "273413") ? "कौड़ीराम 273413 ✅" : "केवल 273413 उपलब्ध ❌";
}
function openCustomerOtpLogin(){
  genCustOtp = String(Math.floor(1000 + Math.random()*9000));
  document.getElementById("main").innerHTML = '<div class="box" style="max-width:380px;margin:20px auto;"><h3 style="color:#2874f0;">🔐 Customer Screen OTP Login</h3><input id="custMobIn" type="tel" maxlength="10" placeholder="10 अंकों का मोबाइल नंबर *"><div style="background:#fef9c3;border:1px dashed #ca8a04;padding:8px;border-radius:6px;margin-top:8px;text-align:center;font-weight:bold;">Screen OTP: <span style="font-size:18px;color:#000;">'+genCustOtp+'</span></div><input id="custOtpIn" type="number" placeholder="ऊपर दिख रहा OTP डालें *"><button type="button" class="btn-blue" onclick="verifyCustomerOtp()">✅ Verify & Login</button></div>';
}
function verifyCustomerOtp(){
  var mob = (document.getElementById("custMobIn").value||"").trim();
  var otp = (document.getElementById("custOtpIn").value||"").trim();
  if(mob.length < 10) return alert("10 अंकों का मोबाइल नंबर डालें!");
  if(otp !== genCustOtp) return alert("❌ गलत Screen OTP!");
  localStorage.setItem("em_cust_phone", mob);
  document.getElementById("userArea").innerText = "👤 " + mob;
  alert("✅ लॉगिन सफल!"); emGoHome();
}
function emGoHome(){ EM_CUR = "All"; document.getElementById("q").value = ""; emSetSection(EM_SEC); }
function emSetSection(sec){
  EM_SEC = sec; EM_CUR = "All";
  document.getElementById("boxNormal").className = "step-box" + (sec==="normal"?" act-normal":"");
  document.getElementById("boxGrocery").className = "step-box" + (sec==="grocery"?" act-grocery":"");
  var catsBox = document.getElementById("cats");
  if(sec === "normal"){
    catsBox.style.display = "flex";
    var cats = typeof NORMAL_CATEGORIES !== "undefined" ? NORMAL_CATEGORIES : ["All"];
    catsBox.innerHTML = cats.map(function(c){ return '<button type="button" class="'+(EM_CUR===c?'act':'')+'" onclick="EM_CUR=\''+c.replace(/'/g,"\\'")+'\';emShowCatalog()">'+c+'</button>'; }).join("");
  } else { catsBox.style.display = "none"; }
  emShowCatalog();
}
function emShowCatalog(){
  var q = (document.getElementById("q").value||"").toLowerCase();
  var stockMap = JSON.parse(localStorage.getItem("em_stock_map")||"{}");
  var customProds = JSON.parse(localStorage.getItem("em_custom_products")||"[]").map(function(cp){
    return { id: cp.id, section: cp.sec||"normal", category: cp.cat, name: cp.name, mrp: cp.mrp||cp.price, price: cp.price, sizes: cp.sizes?cp.sizes.split(","):[], images: cp.img?[cp.img]:[], icon: "📦" };
  });
  var base = typeof storeProducts !== "undefined" ? storeProducts : [];
  var filtered = customProds.concat(base).filter(function(p){ return p.section === EM_SEC && (EM_SEC!=="normal" || EM_CUR==="All" || p.category===EM_CUR) && (!q || p.name.toLowerCase().indexOf(q)!==-1); });
  document.getElementById("main").innerHTML = '<div class="grid">' + filtered.map(function(p){
    var pid = String(p.id), isOut = stockMap[pid] === false;
    var offPct = p.mrp > p.price ? Math.round(((p.mrp - p.price)/p.mrp)*100) : 0;
    var imgHtml = (p.images && p.images.length) ? '<img src="'+p.images[0]+'" onclick="openLockedZoomViewer(\''+pid+'\')">' : '<div class="p-icon">'+(p.icon||"🛍️")+'</div>';
    var sizeSel = (p.sizes && p.sizes.length && !isOut) ? '<select id="sz_'+pid+'">'+p.sizes.map(function(s){ return '<option value="'+s+'">'+s+'</option>'; }).join("")+'</select>' : "";
    return '<div class="card">'+(offPct>0?'<div class="off-tag">'+offPct+'% OFF</div>':'')+(isOut?'<div class="oos-tag">OUT OF STOCK</div>':'')+imgHtml+'<div style="margin-top:6px"><div style="font-size:13px;font-weight:bold">'+p.name+'</div><div style="font-size:12px;margin-top:2px"><b style="color:#16a34a;font-size:14px">₹'+p.price+'</b> <del style="color:#94a3b8">₹'+p.mrp+'</del></div>'+sizeSel+'</div>'+(isOut?'<button class="btn" disabled>🔴 Out of Stock</button>':'<button type="button" class="btn" onclick="addProductToSmartCart(\''+pid+'\',\''+p.name.replace(/'/g,"\\'")+'\','+p.price+',document.getElementById(\'sz_'+pid+'\')?document.getElementById(\'sz_'+pid+'\').value:\'\')">+ Add to Cart</button>')+'</div>';
  }).join("") + '</div>';
}
async function openMyOrdersBox(){
  if(typeof fxPullLiveOrders === "function") await fxPullLiveOrders();
  var orders = JSON.parse(localStorage.getItem("em_orders")||"[]");
  document.getElementById("main").innerHTML = '<div class="box"><h3 style="color:#2874f0;margin-bottom:8px;">📦 मेरे ऑर्डर्स ('+orders.length+')</h3>' + (orders.length ? orders.map(function(o){
    var isPre = String(o.paymentMode||"").toUpperCase()==="PREPAID";
    return '<div style="border:1px solid #cbd5e1;padding:10px;border-radius:8px;margin-top:8px;font-size:12.5px;line-height:1.6;"><b>🆔 '+o.trackingId+'</b> • <span style="color:#1e40af;font-weight:bold;">'+(o.status||"Packed")+'</span><br><b>सामान:</b> '+o.item+'<br><b>राशि:</b> ₹'+o.total+' ('+o.paymentMode+')<br>'+(isPre && o.otp ? '<div style="background:#fef08a;padding:5px;border-radius:5px;margin-top:4px;font-weight:bold;">🔐 Prepaid Delivery OTP: <span style="font-size:16px">'+o.otp+'</span></div>' : '<span style="color:#15803d">💵 COD ऑर्डर (बिना OTP)</span>')+'</div>';
  }).join("") : "<p>अभी कोई ऑर्डर नहीं है।</p>") + '</div>';
}
window.addEventListener("load", function(){
  var m = localStorage.getItem("em_cust_phone");
  if(m) document.getElementById("userArea").innerText = "👤 " + m;
  if(typeof saveAndRefreshCart === "function") saveAndRefreshCart();
  emSetSection("normal");
});
