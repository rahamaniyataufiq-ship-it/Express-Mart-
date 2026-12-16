var EM_CATS = ["All","Men's Wear","Women's Wear","Shoes","Sunglasses","Mobile Accessories","Home Appliances"];
var EM_PRODS = [
  {id:"1",section:"normal",category:"Men's Wear",name:"Men's Cotton Shirt",mrp:899,price:449,sizes:["M","L","XL"],colors:["Navy","White"]},
  {id:"2",section:"normal",category:"Women's Wear",name:"Women's Kurti Set",mrp:1199,price:599,sizes:["S","M","L"],colors:["Pink","Yellow"]},
  {id:"3",section:"normal",category:"Shoes",name:"Sports Running Shoes",mrp:1299,price:649,sizes:["7","8","9"],colors:["Black","White"]},
  {id:"4",section:"normal",category:"Sunglasses",name:"UV Aviator Sunglasses",mrp:899,price:299,sizes:[],colors:["Black","Gold"]},
  {id:"5",section:"normal",category:"Mobile Accessories",name:"Fast Charger & Cable",mrp:799,price:349,sizes:[],colors:["White","Black"]},
  {id:"6",section:"normal",category:"Home Appliances",name:"Electric Kettle 1.5L",mrp:1199,price:699,sizes:[],colors:["Silver"]},
  {id:"11",section:"grocery",category:"Grocery",name:"Aashirvaad Atta 5kg",mrp:260,price:235,sizes:[],colors:[]},
  {id:"12",section:"grocery",category:"Grocery",name:"Mustard Oil 1L",mrp:175,price:145,sizes:[],colors:[]},
  {id:"13",section:"grocery",category:"Grocery",name:"Arhar Dal 1kg",mrp:180,price:160,sizes:[],colors:[]}
];
var EM_SEC = "normal", EM_CUR = "All", genCustOtp = "";
var smartCart = JSON.parse(localStorage.getItem("em_smart_cart")||"[]");

function checkKauriram(){
  var p = (document.getElementById("pinBox")||{value:""}).value.trim();
  if(document.getElementById("pinMsg")) document.getElementById("pinMsg").innerText = (p==="273413") ? "Kauriram 273413 ✅" : "Sirf 273413 ❌";
}

function openCustomerOtpLogin(){
  genCustOtp = String(Math.floor(1000+Math.random()*9000));
  document.getElementById("main").innerHTML = '<div class="box"><h3>🔐 Customer Login</h3><input id="custMobIn" type="tel" maxlength="10" placeholder="10-digit Mobile"><div style="margin:8px 0;font-weight:bold;color:#16a34a">OTP: '+genCustOtp+'</div><input id="custOtpIn" placeholder="OTP Dalein"><button class="btn-main" onclick="verifyCustomerOtp()">Verify & Login</button></div>';
}

function verifyCustomerOtp(){
  var mob = (document.getElementById("custMobIn")||{value:""}).value.trim();
  var otp = (document.getElementById("custOtpIn")||{value:""}).value.trim();
  if(mob.length<10) return alert("10-digit mobile number dalein!");
  if(otp!==genCustOtp) return alert("Galat OTP!");
  localStorage.setItem("em_cust_phone", mob);
  if(document.getElementById("userArea")) document.getElementById("userArea").innerText = mob;
  emGoHome();
}

function emGoHome(){ if(document.getElementById("q")) document.getElementById("q").value=""; emSetSection(EM_SEC); }

function emSetSection(sec){
  EM_SEC = sec; EM_CUR = "All";
  if(document.getElementById("boxNormal")) document.getElementById("boxNormal").className = "step-box" + (sec==="normal" ? " act-normal" : "");
  if(document.getElementById("boxGrocery")) document.getElementById("boxGrocery").className = "step-box" + (sec==="grocery" ? " act-grocery" : "");
  var c = document.getElementById("cats");
  if(c){
    if(sec==="normal"){ c.style.display="flex"; c.innerHTML = EM_CATS.map(function(x){ return '<button type="button" class="'+(EM_CUR===x?"act":"")+'" onclick="EM_CUR=\''+x.replace(/'/g,"\\'")+'\';emShowCatalog()">'+x+'</button>'; }).join(""); }
    else c.style.display = "none";
  }
  emShowCatalog();
}
function emShowCatalog(){
  var q = (document.getElementById("q")||{value:""}).value.toLowerCase();
  var stk = JSON.parse(localStorage.getItem("em_stock_map")||"{}");
  var imgMap = JSON.parse(localStorage.getItem("em_prod_imgs")||"{}");
  var cust = JSON.parse(localStorage.getItem("em_custom_products")||"[]").map(function(cp){
    var arr = (cp.imgs && cp.imgs.length) ? cp.imgs : (imgMap[cp.id] || []);
    return {id:cp.id, section:cp.sec||"normal", category:cp.cat||"General", name:cp.name, mrp:cp.mrp, price:cp.price, sizes:cp.sizes||[], colors:cp.colors||[], imgs:arr};
  });
  var all = cust.concat(EM_PRODS).filter(function(p){
    return p.section===EM_SEC && (EM_SEC!=="normal" || EM_CUR==="All" || p.category===EM_CUR) && (!q || p.name.toLowerCase().indexOf(q)!==-1);
  });
  document.getElementById("main").innerHTML = '<div class="grid">' + all.map(function(p){
    var pid = String(p.id), out = stk[pid]===false;
    var off = p.mrp>p.price ? Math.round((p.mrp-p.price)/p.mrp*100) : 0;
    var imgs = (p.imgs && p.imgs.length) ? p.imgs : (imgMap[pid] || []);
    var imgTag = imgs.length ? '<img src="'+imgs[0]+'" style="width:100%;height:120px;object-fit:cover;border-radius:6px">' : '<div style="height:100px;background:#f1f5f9;display:flex;align-items:center;justify-content:center;border-radius:6px;font-size:28px">🛍️</div>';
    var szList = Array.isArray(p.sizes) ? p.sizes : (p.sizes ? String(p.sizes).split(",") : []);
    var clList = Array.isArray(p.colors) ? p.colors : (p.colors ? String(p.colors).split(",") : []);
    var sz = szList.length ? '<select id="sz_'+pid+'">'+szList.map(function(s){ return '<option value="'+s.trim()+'">Size: '+s.trim()+'</option>'; }).join("")+'</select>' : '';
    var cl = clList.length ? '<select id="cl_'+pid+'">'+clList.map(function(c){ return '<option value="'+c.trim()+'">Color: '+c.trim()+'</option>'; }).join("")+'</select>' : '';
    return '<div class="card">'+(off>0?'<div class="off-tag">'+off+'% OFF</div>':'')+(out?'<div class="out-tag">OUT OF STOCK</div>':'')+imgTag+
      '<div style="font-weight:bold;margin:5px 0;font-size:13px">'+p.name+'</div><div><b>Rs.'+p.price+'</b> <del style="color:#888;font-size:11px">Rs.'+p.mrp+'</del></div>'+sz+cl+
      '<button class="btn-add" '+(out?'disabled':'')+' onclick="addProductToSmartCart(\''+pid+'\',\''+p.name.replace(/'/g,"")+'\','+p.price+',false)">+ Add to Cart</button></div>';
  }).join("") + '</div>';
}

function addProductToSmartCart(id, name, price, isChini){
  if(isChini && smartCart.some(function(i){ return i.isChini; })) return alert("Rs.9 Chini sirf 1 pack mil sakti hai!");
  var szEl = document.getElementById("sz_"+id), clEl = document.getElementById("cl_"+id);
  var opt = [szEl?szEl.value:"", clEl?clEl.value:""].filter(Boolean).join(", ");
  var label = name + (opt ? " ["+opt+"]" : "");
  var k = id + "-" + opt;
  var ex = smartCart.find(function(i){ return i.key===k; });
  if(ex) ex.qty++; else smartCart.push({key:k, id:id, name:label, price:Number(price)||0, qty:1, isChini:!!isChini});
  saveAndRefreshCart(); alert(label + " cart me jud gaya!");
}

function saveAndRefreshCart(){
  var reg = smartCart.filter(function(i){ return !i.isChini; }).reduce(function(s,i){ return s+i.qty; }, 0);
  if(!reg) smartCart = smartCart.filter(function(i){ return !i.isChini; });
  localStorage.setItem("em_smart_cart", JSON.stringify(smartCart));
  var qty = smartCart.reduce(function(s,i){ return s+i.qty; }, 0);
  var sub = smartCart.reduce(function(s,i){ return s+(i.price*i.qty); }, 0);
  var cfg = JSON.parse(localStorage.getItem("em_offer_cfg")||'{"firstPct":30}');
  var first = localStorage.getItem("em_first_order_done") ? 0 : Math.round(sub*(Number(cfg.firstPct)||30)/100);
  var fin = Math.max(0, sub - first);
  var el = document.getElementById("cart-summary");
  if(el) el.innerText = qty + " | Rs." + fin;
}
function openSmartCartModal(){
  if(!smartCart.length) return alert("Cart khali hai! Naya saman jodein.");
  var sub = smartCart.reduce(function(s,i){ return s+(i.price*i.qty); }, 0);
  var cfg = JSON.parse(localStorage.getItem("em_offer_cfg")||'{"firstPct":30}');
  var first = localStorage.getItem("em_first_order_done") ? 0 : Math.round(sub*(Number(cfg.firstPct)||30)/100);
  var fin = Math.max(0, sub - first);
  var savedPh = localStorage.getItem("em_cust_phone") || "";
  document.getElementById("main").innerHTML = '<div class="box"><h3>🛒 Aapka Cart & Checkout</h3>' +
    smartCart.map(function(i, idx){ return '<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #eee"><span>'+i.name+' x'+i.qty+'</span><b>Rs.'+(i.price*i.qty)+' <button onclick="smartCart.splice('+idx+',1);saveAndRefreshCart();openSmartCartModal()" style="background:#ef4444;color:#fff;border:none;border-radius:4px;padding:2px 6px">X</button></b></div>'; }).join("") +
    '<div style="margin:10px 0;background:#f0fdf4;padding:8px;border-radius:6px">Subtotal: Rs.'+sub+'<br>First Order Discount: -Rs.'+first+'<br><b style="font-size:16px;color:#16a34a">Total Payable: Rs.'+fin+'</b></div>' +
    '<input id="ordName" placeholder="Aapka Pura Naam" style="width:100%;padding:8px;margin-bottom:6px">' +
    '<input id="ordPhone" type="tel" maxlength="10" value="'+savedPh+'" placeholder="10-digit Mobile Number" style="width:100%;padding:8px;margin-bottom:6px">' +
    '<input id="ordAddr" placeholder="Pura Pata (Gali / Landmark, Kauriram)" style="width:100%;padding:8px;margin-bottom:6px">' +
    '<select id="ordPay" style="width:100%;padding:8px;margin-bottom:10px"><option value="COD">Cash on Delivery (COD)</option><option value="Prepaid">UPI / Online Paid</option></select>' +
    '<button class="btn-main" style="width:100%;padding:12px;background:#16a34a;color:#fff;font-weight:bold;border:none;border-radius:8px" onclick="placeFinalOrder()">✅ Order Confirm Karein (Rs.'+fin+')</button></div>';
}

function placeFinalOrder(){
  if(!smartCart.length) return alert("Cart khali hai!");
  var n = (document.getElementById("ordName")||{value:""}).value.trim();
  var p = (document.getElementById("ordPhone")||{value:""}).value.trim().replace(/\D/g,"");
  var a = (document.getElementById("ordAddr")||{value:""}).value.trim();
  var pm = (document.getElementById("ordPay")||{value:"COD"}).value;
  if(!n || p.length < 10 || !a) return alert("Kripya Naam, 10-digit Mobile Number aur Pura Pata bharein!");

  var sub = smartCart.reduce(function(s,i){ return s+(i.price*i.qty); }, 0);
  var cfg = JSON.parse(localStorage.getItem("em_offer_cfg")||'{"firstPct":30}');
  var first = localStorage.getItem("em_first_order_done") ? 0 : Math.round(sub*(Number(cfg.firstPct)||30)/100);
  var fin = Math.max(0, sub - first);

  var tid = "EM-" + Math.floor(100000 + Math.random()*900000);
  var otp = (pm === "Prepaid") ? String(Math.floor(1000 + Math.random()*9000)) : "";
  var itms = smartCart.map(function(i){ return i.name + " x" + i.qty; }).join(", ");
  var ord = { id:tid, trackingId:tid, customer:n, name:n, phone:p, address:a + " (273413)", items:itms, total:fin, amount:fin, payMode:pm, otp:otp, status:"Packed", time:new Date().toLocaleString() };

  var orders = JSON.parse(localStorage.getItem("em_orders")||"[]");
  orders.unshift(ord);
  localStorage.setItem("em_orders", JSON.stringify(orders));
  localStorage.setItem("em_cust_phone", p);
  localStorage.setItem("em_first_order_done", "1");
  var srItms = smartCart.map(function(i){
    var sn = "SN-" + String(i.id || "").slice(-4);
    return i.name + " [" + sn + "] x" + i.qty;
  }).join(", ");
  fetch("ht" + "tps:" + "//ntfy" + ".sh/em_orders_273413", {
    method: "POST",
    headers: { "Title": "New Order Express Mart" },
    body: "Order ID: " + tid + "\nName: " + n + "\nAddress: " + a + " (273413)\nItems: " + srItms + "\nTotal: Rs." + fin
  }).catch(function(){});

  smartCart = [];
  saveAndRefreshCart();

  var S = String.fromCharCode(47,47);
  var waMsg = "NEW ORDER - EXPRESS MART\nID: " + tid + "\nCustomer: " + n + " (" + p + ")\nAddress: " + a + " (273413)\nItems: " + itms + "\nTotal: Rs." + fin + " (" + pm + ")";
  window.open("https:" + S + "wa.me/918858819704?text=" + encodeURIComponent(waMsg), "_blank");
  alert("🎉 Order Confirm Ho Gaya! ID: " + tid + (otp ? "\nPrepaid Delivery OTP: " + otp : ""));
  openMyOrdersBox();
}
function openMyOrdersBox(){
  var orders = JSON.parse(localStorage.getItem("em_orders")||"[]");
  var html = orders.length ? orders.map(function(o){
    var id = o.trackingId || o.id;
    var st = o.status || "Packed";
    var step = (st === "Delivered") ? 4 : (st.indexOf("Reach") !== -1 ? 3 : ((st.indexOf("Out") !== -1 || st.indexOf("Assign") !== -1) ? 2 : 1));
    var trackBar = '<div style="display:flex;justify-content:space-between;font-size:10px;margin:8px 0;background:#f1f5f9;padding:6px;border-radius:6px">' +
      '<span style="color:'+(step>=1?'#16a34a;font-weight:bold':'#94a3b8')+'">1.Packed</span> ➔ ' +
      '<span style="color:'+(step>=2?'#16a34a;font-weight:bold':'#94a3b8')+'">2.Dispatched</span> ➔ ' +
      '<span style="color:'+(step>=3?'#16a34a;font-weight:bold':'#94a3b8')+'">3.Reached</span> ➔ ' +
      '<span style="color:'+(step>=4?'#16a34a;font-weight:bold':'#94a3b8')+'">4.Delivered</span></div>';
    var btns = (st === "Delivered") ? '<div style="display:flex;gap:6px;margin-top:8px"><button onclick="submitCustomerReturn(\''+id+'\',\'Return\')" style="flex:1;padding:6px;background:#fee2e2;border:1px solid #ef4444;border-radius:6px;font-weight:bold">🔄 Return</button><button onclick="submitCustomerReturn(\''+id+'\',\'Replace\')" style="flex:1;padding:6px;background:#e0f2fe;border:1px solid #0284c7;border-radius:6px;font-weight:bold">🔁 Replace</button></div>' : '';
    var boyInfo = o.deliveryBoy ? '<div style="font-size:11px;color:#0284c7">🛵 Rider: <b>'+o.deliveryBoy+'</b> ('+(o.deliveryPhone||"")+')</div>' : '';
    var recInfo = o.receiverInfo ? '<div style="font-size:11px;color:#16a34a">✅ Received by: <b>'+o.receiverInfo+'</b></div>' : '';
    return '<div style="border:1px solid #cbd5e1;padding:10px;border-radius:8px;margin-bottom:8px;background:#fff"><b>'+id+'</b> • <span style="color:#16a34a;font-weight:bold">'+st+'</span>'+trackBar+'<div style="font-size:12px">'+o.items+'</div><b>Rs.'+o.total+' ('+(o.payMode||"COD")+')</b>'+boyInfo+recInfo+btns+'</div>';
  }).join("") : '<p style="text-align:center;color:#64748b;padding:20px">Abhi koi order nahi hai.</p>';
  document.getElementById("main").innerHTML = '<div class="box"><h3>📦 Mere Live Orders ('+orders.length+')</h3>' + html + '</div>';
}

function submitCustomerReturn(tid, type){
  var t = type || "Return";
  var r = prompt(t + " karne ka karan likhein:", "Size / Quality Issue");
  if(!r) return;
  var orders = JSON.parse(localStorage.getItem("em_orders")||"[]");
  var ord = orders.find(function(x){ return (x.trackingId||x.id)===tid; });
  if(ord){ ord.status = t + " Requested"; localStorage.setItem("em_orders", JSON.stringify(orders)); }
  var rets = JSON.parse(localStorage.getItem("em_return_requests")||"[]");
  rets.unshift({
    id: tid, trackingId: tid,
    customer: ord ? (ord.customer || ord.name) : "Customer",
    phone: ord ? (ord.phone || ord.mobile) : "",
    address: ord ? (ord.address || "Kauriram 273413") : "Kauriram 273413",
    reason: t + ": " + r
  });
  localStorage.setItem("em_return_requests", JSON.stringify(rets));
  alert("✅ " + t + " Request Admin ko bhej di gayi hai!");
  openMyOrdersBox();
}

setTimeout(function(){
  var m = localStorage.getItem("em_cust_phone");
  if(m && document.getElementById("userArea")) document.getElementById("userArea").innerText = m;
}, 300);
