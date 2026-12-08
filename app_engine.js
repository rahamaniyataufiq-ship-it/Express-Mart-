var EM_CATS = ["All","Men's Wear","Women's Wear","Men's Shoe & Slippers","Women's Shoe & Slippers","Sunglasses","Cosmetics","Bags","Lifestyle","Baby Care","Mobile Accessories","Boys & Girls Wear","Kids Shoe & Slippers","Kids Sunglasses","Home Appliances"];
var EM_PRODS = [
  {id:"1",section:"normal",category:"Men's Wear",name:"Men's Cotton Casual Shirt",mrp:899,price:449,sizes:["M","L","XL"],icon:"👕"},
  {id:"2",section:"normal",category:"Women's Wear",name:"Women's Jaipuri Kurti Set",mrp:1199,price:599,sizes:["S","M","L","XL"],icon:"👗"},
  {id:"3",section:"normal",category:"Men's Shoe & Slippers",name:"Men's Sports Running Shoes",mrp:1299,price:649,sizes:["6","7","8","9"],icon:"👟"},
  {id:"4",section:"normal",category:"Women's Shoe & Slippers",name:"Women's Stylish Sandals",mrp:999,price:499,sizes:["4","5","6","7"],icon:"👡"},
  {id:"5",section:"normal",category:"Sunglasses",name:"UV Aviator Sunglasses",mrp:699,price:299,sizes:[],icon:"🕶️"},
  {id:"6",section:"normal",category:"Cosmetics",name:"Herbal Face Wash Kit",mrp:450,price:249,sizes:[],icon:"💄"},
  {id:"7",section:"normal",category:"Bags",name:"Waterproof Travel Bag",mrp:999,price:499,sizes:[],icon:"🎒"},
  {id:"8",section:"normal",category:"Mobile Accessories",name:"Fast Charger & Cable",mrp:799,price:349,sizes:[],icon:"🔌"},
  {id:"9",section:"normal",category:"Home Appliances",name:"Electric Kettle 1.5L",mrp:1199,price:699,sizes:[],icon:"⚡"},
  {id:"15",section:"grocery",category:"Grocery",name:"Aashirvaad Atta 5kg",mrp:260,price:235,sizes:[],icon:"🌾"},
  {id:"16",section:"grocery",category:"Grocery",name:"Fortune Mustard Oil 1L",mrp:175,price:145,sizes:[],icon:"🫗"},
  {id:"17",section:"grocery",category:"Grocery",name:"Arhar (Toor) Dal 1kg",mrp:180,price:160,sizes:[],icon:"🍲"}
];
var EM_SEC = "normal", EM_CUR = "All", genCustOtp = "";
var smartCart = JSON.parse(localStorage.getItem("em_smart_cart")||"[]");

function checkKauriram(){
  var p = (document.getElementById("pinBox").value||"").trim(), m = document.getElementById("pinMsg");
  m.innerText = (p === "273413") ? "Kauriram 273413 ✅" : "Sirf 273413 Uplabdh ❌";
}

function openCustomerOtpLogin(){
  genCustOtp = String(Math.floor(1000 + Math.random()*9000));
  document.getElementById("main").innerHTML = '<div class="box" style="max-width:380px;margin:20px auto;"><h3 style="color:#2874f0;">Customer Screen OTP Login</h3><input id="custMobIn" type="tel" maxlength="10" placeholder="10 anko ka mobile number *"><div style="background:#fef9c3;border:1px dashed #ca8a04;padding:8px;border-radius:6px;margin-top:8px;text-align:center;font-weight:bold;">Screen OTP: <span style="font-size:18px;color:#000;">'+genCustOtp+'</span></div><input id="custOtpIn" type="number" placeholder="Upar dikh raha OTP dalein *"><button type="button" class="btn-blue" onclick="verifyCustomerOtp()">Verify & Login</button></div>';
}

function verifyCustomerOtp(){
  var mob = (document.getElementById("custMobIn").value||"").trim();
  var otp = (document.getElementById("custOtpIn").value||"").trim();
  if(mob.length < 10) return alert("10 anko ka mobile number dalein!");
  if(otp !== genCustOtp) return alert("Galat Screen OTP!");
  localStorage.setItem("em_cust_phone", mob);
  document.getElementById("userArea").innerText = mob;
  alert("Login Safal!"); emGoHome();
}

function emGoHome(){ EM_CUR = "All"; document.getElementById("q").value = ""; emSetSection(EM_SEC); }

function emSetSection(sec){
  EM_SEC = sec; EM_CUR = "All";
  document.getElementById("boxNormal").className = "step-box" + (sec==="normal"?" act-normal":"");
  document.getElementById("boxGrocery").className = "step-box" + (sec==="grocery"?" act-grocery":"");
  var catsBox = document.getElementById("cats");
  if(sec === "normal"){
    catsBox.style.display = "flex";
    catsBox.innerHTML = EM_CATS.map(function(c){ return '<button type="button" class="'+(EM_CUR===c?'act':'')+'" onclick="EM_CUR=\''+c.replace(/'/g,"\\'")+'\';emShowCatalog()">'+c+'</button>'; }).join("");
  } else { catsBox.style.display = "none"; }
  emShowCatalog();
}

function emShowCatalog(){
  var q = (document.getElementById("q").value||"").toLowerCase();
  var stockMap = JSON.parse(localStorage.getItem("em_stock_map")||"{}");
  var customProds = JSON.parse(localStorage.getItem("em_custom_products")||"[]").map(function(cp){
    return { id: cp.id, section: cp.sec||"normal", category: cp.cat, name: cp.name, mrp: cp.mrp||cp.price, price: cp.price, sizes: cp.sizes?cp.sizes.split(","):[], img: cp.img||"", icon: "📦" };
  });
  var all = customProds.concat(EM_PRODS);
  var filtered = all.filter(function(p){ return p.section === EM_SEC && (EM_SEC!=="normal" || EM_CUR==="All" || p.category===EM_CUR) && (!q || p.name.toLowerCase().indexOf(q)!==-1); });
  document.getElementById("main").innerHTML = '<div class="grid">' + filtered.map(function(p){
    var pid = String(p.id), isOut = stockMap[pid] === false;
    var offPct = p.mrp > p.price ? Math.round(((p.mrp - p.price)/p.mrp)*100) : 0;
    var imgHtml = p.img ? '<img src="'+p.img+'">' : '<div class="p-icon">'+(p.icon||"🛍️")+'</div>';
    var sizeSel = (p.sizes && p.sizes.length && !isOut) ? '<select id="sz_'+pid+'">'+p.sizes.map(function(s){ return '<option value="'+s+'">'+s+'</option>'; }).join("")+'</select>' : "";
    return '<div class="card">'+(offPct>0?'<div class="off-tag">'+offPct+'% OFF</div>':'')+(isOut?'<div class="oos-tag">OUT OF STOCK</div>':'')+imgHtml+'<div style="margin-top:6px"><div style="font-size:13px;font-weight:bold">'+p.name+'</div><div style="font-size:12px;margin-top:2px"><b style="color:#16a34a;font-size:14px">Rs.'+p.price+'</b> <del style="color:#94a3b8">Rs.'+p.mrp+'</del></div>'+sizeSel+'</div>'+(isOut?'<button class="btn" disabled>Out of Stock</button>':'<button type="button" class="btn" onclick="addProductToSmartCart(\''+pid+'\',\''+p.name.replace(/'/g,"\\'")+'\','+p.price+',document.getElementById(\'sz_'+pid+'\')?document.getElementById(\'sz_'+pid+'\').value:\'\')">+ Add to Cart</button>')+'</div>';
  }).join("") + '</div>';
}

function addProductToSmartCart(id, name, price, size, rep, isChini){
  var regCount = smartCart.filter(function(i){ return !i.isChini; }).reduce(function(s,i){ return s+i.qty; }, 0);
  if(isChini){
    if(smartCart.some(function(i){ return i.isChini; })) return alert("Rs.9 Chini sirf 1 pack hi mil sakti hai!");
    if(regCount < 3) return alert("Rs.9 Chini offer ke liye cart me kam se kam 3 saman hona zaruri hai! Abhi " + regCount + " saman hain.");
  }
  var key = id + "-" + (size||"");
  var ex = smartCart.find(function(i){ return i.key === key; });
  if(ex) ex.qty++; else smartCart.push({key:key, id:id, name:name, price:price, size:size||"", qty:1, isChini:!!isChini});
  saveAndRefreshCart();
  alert(name + " cart me jud gaya!");
}

function saveAndRefreshCart(){
  var regCount = smartCart.filter(function(i){ return !i.isChini; }).reduce(function(s,i){ return s+i.qty; }, 0);
  if(regCount < 3) smartCart = smartCart.filter(function(i){ return !i.isChini; });
  localStorage.setItem("em_smart_cart", JSON.stringify(smartCart));
  var qty = smartCart.reduce(function(s,i){ return s+i.qty; }, 0);
  var sub = smartCart.reduce(function(s,i){ return s+(i.price*i.qty); }, 0);
  var cfg = JSON.parse(localStorage.getItem("em_offer_cfg")||'{"firstPct":30}');
  var isFirst = !localStorage.getItem("em_first_order_done");
  var fin = isFirst ? Math.round(sub * (1 - (Number(cfg.firstPct||30)/100))) : sub;
  var el = document.getElementById("cart-summary");
  if(el) el.innerText = qty + " | Rs." + fin;
}

function openSmartCartModal(){
  if(!smartCart.length) return alert("Cart khali hai!");
  var sub = smartCart.reduce(function(s,i){ return s+(i.price*i.qty); }, 0);
  var cfg = JSON.parse(localStorage.getItem("em_offer_cfg")||'{"firstPct":30}');
  var pct = Number(cfg.firstPct||30);
  var isFirst = !localStorage.getItem("em_first_order_done");
  var disc = isFirst ? Math.round(sub * (pct/100)) : 0;
  var fin = sub - disc;
  document.getElementById("main").innerHTML = '<div class="box"><h3 style="color:#2874f0">Smart Cart</h3>' +
    smartCart.map(function(i){ return '<div style="padding:8px 0;border-bottom:1px solid #eee;display:flex;justify-content:space-between"><span><b>'+i.name+'</b> x'+i.qty+'</span><b>Rs.'+(i.price*i.qty)+'</b></div>'; }).join("") +
    '<div style="background:#f0fdf4;padding:10px;border-radius:8px;margin:10px 0;font-size:13px">Total: Rs.'+sub+(disc>0?'<br><span style="color:#16a34a">First Order '+pct+'% Chhoot: -Rs.'+disc+'</span>':'')+'<br><b>Final Pay: Rs.'+fin+'</b></div>' +
    '<input id="ordName" placeholder="Pura Naam *"><input id="ordPhone" type="tel" maxlength="10" placeholder="10 anko ka Mobile Number *"><input id="ordAddr" placeholder="Kauriram Pata (273413) *">' +
    '<select id="ordPay"><option value="COD">Cash on Delivery (Bina OTP)</option><option value="Prepaid">Prepaid UPI (Screen OTP ke sath)</option></select>' +
    '<button type="button" class="btn-blue" onclick="placeFinalOrder('+fin+')">Order Confirm Karein (Rs.'+fin+')</button></div>';
}

function placeFinalOrder(fin){
  var n = document.getElementById("ordName").value.trim(), p = document.getElementById("ordPhone").value.trim(), a = document.getElementById("ordAddr").value.trim(), pm = document.getElementById("ordPay").value;
  if(!n || p.length<10 || !a) return alert("Naam, mobile number aur pata bharein!");
  var tid = "EM-" + Math.floor(100000 + Math.random()*900000);
  var otp = (pm==="Prepaid") ? String(Math.floor(1000 + Math.random()*9000)) : "";
  var items = smartCart.map(function(i){ return i.name+" x"+i.qty; }).join(", ");
  var ord = {id:tid, trackingId:tid, customer:n, customerName:n, phone:p, address:a+" (273413)", item:items, total:fin, amount:fin, paymentMode:pm, payMode:pm, otp:otp, status:"Packed"};
  var list = JSON.parse(localStorage.getItem("em_orders")||"[]"); list.unshift(ord);
  localStorage.setItem("em_orders", JSON.stringify(list));
