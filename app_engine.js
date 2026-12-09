var EM_CATS = ["All","Men's Wear","Women's Wear","Shoes","Sunglasses","Mobile Accessories","Home Appliances"];
var EM_PRODS = [
  {id:"1",section:"normal",category:"Men's Wear",name:"Men's Cotton Shirt",mrp:899,price:449,sizes:["M","L","XL"],colors:["Navy","White","Black"],icon:"👕"},
  {id:"2",section:"normal",category:"Women's Wear",name:"Women's Kurti Set",mrp:1199,price:599,sizes:["S","M","L"],colors:["Pink","Yellow","Blue"],icon:"👗"},
  {id:"3",section:"normal",category:"Shoes",name:"Sports Running Shoes",mrp:1299,price:649,sizes:["7","8","9"],colors:["Black","White","Red"],icon:"👟"},
  {id:"4",section:"normal",category:"Sunglasses",name:"UV Aviator Sunglasses",mrp:699,price:299,sizes:[],colors:["Black","Gold"],icon:"🕶️"},
  {id:"5",section:"normal",category:"Mobile Accessories",name:"Fast Charger & Cable",mrp:799,price:349,sizes:[],colors:["White","Black"],icon:"🔌"},
  {id:"6",section:"normal",category:"Home Appliances",name:"Electric Kettle 1.5L",mrp:1199,g:699,sizes:[],colors:["Silver","Black"],icon:"⚡"},
  {id:"11",section:"grocery",category:"Grocery",name:"Aashirvaad Atta 5kg",mrp:260,price:235,sizes:[],colors:[],icon:"🌾"},
  {id:"12",section:"grocery",category:"Grocery",name:"Mustard Oil 1L",mrp:175,price:145,sizes:[],colors:[],icon:"🫗"},
  {id:"13",section:"grocery",category:"Grocery",name:"Arhar Dal 1kg",mrp:180,price:160,sizes:[],colors:[],icon:"🍲"}
];
var EM_SEC = "normal", EM_CUR = "All", genCustOtp = "";
var smartCart = JSON.parse(localStorage.getItem("em_smart_cart")||"[]");

function checkKauriram(){
  var p=(document.getElementById("pinBox").value||"").trim();
  document.getElementById("pinMsg").innerText=(p==="273413")?"Kauriram 273413 ✅":"Sirf 273413 ❌";
}
function openCustomerOtpLogin(){
  genCustOtp=String(Math.floor(1000+Math.random()*9000));
  document.getElementById("main").innerHTML='<div class="box"><h3>🔐 Customer Screen OTP Login</h3><input id="custMobIn" type="tel" maxlength="10" placeholder="10-digit Mobile Number"><div style="background:#fef9c3;padding:8px;margin-top:8px;text-align:center;font-weight:bold">Screen OTP: '+genCustOtp+'</div><input id="custOtpIn" type="number" placeholder="Upar dikh raha OTP dalein"><button type="button" class="btn-blue" onclick="verifyCustomerOtp()">Verify & Login</button></div>';
}
function verifyCustomerOtp(){
  var mob=(document.getElementById("custMobIn").value||"").trim(),otp=(document.getElementById("custOtpIn").value||"").trim();
  if(mob.length<10)return alert("10-digit mobile number dalein!");
  if(otp!==genCustOtp)return alert("Galat Screen OTP!");
  localStorage.setItem("em_cust_phone",mob);document.getElementById("userArea").innerText=mob;emGoHome();
}
function emGoHome(){EM_CUR="All";document.getElementById("q").value="";emSetSection(EM_SEC);}
function emSetSection(sec){
  EM_SEC=sec;EM_CUR="All";
  document.getElementById("boxNormal").className="step-box"+(sec==="normal"?" act-normal":"");
  document.getElementById("boxGrocery").className="step-box"+(sec==="grocery"?" act-grocery":"");
  var c=document.getElementById("cats");
  if(sec==="normal"){c.style.display="flex";c.innerHTML=EM_CATS.map(function(x){return '<button type="button" class="'+(EM_CUR===x?'act':'')+'" onclick="EM_CUR=\''+x.replace(/'/g,"\\'")+'\';emShowCatalog()">'+x+'</button>';}).join("");}
  else{c.style.display="none";}
  emShowCatalog();
}
function emShowCatalog(){
  var q=(document.getElementById("q").value||"").toLowerCase(),stk=JSON.parse(localStorage.getItem("em_stock_map")||"{}");
  var cust=JSON.parse(localStorage.getItem("em_custom_products")||"[]").map(function(cp){
    var arr=(cp.imgs&&cp.imgs.length)?cp.imgs:(cp.img?[cp.img]:[]);
    return{id:cp.id,section:cp.sec||"normal",category:cp.cat,name:cp.name,mrp:cp.mrp||cp.price,price:cp.price,sizes:cp.sizes?cp.sizes.split(","):[],colors:cp.colors?cp.colors.split(","):[],imgs:arr,icon:"📦"};
  });
  var all=cust.concat(EM_PRODS).filter(function(p){return p.section===EM_SEC&&(EM_SEC!=="normal"||EM_CUR==="All"||p.category===EM_CUR)&&(!q||p.name.toLowerCase().indexOf(q)!==-1);});
  document.getElementById("main").innerHTML='<div class="grid">'+all.map(function(p){
    var pid=String(p.id),out=stk[pid]===false,off=p.mrp>p.price?Math.round(((p.mrp-p.price)/p.mrp)*100):0;
    var imgs=p.imgs||[],img=imgs.length?'<img id="mimg_'+pid+'" src="'+imgs[0]+'">':'<div class="p-icon">'+(p.icon||"🛍️")+'</div>';
    var thumbs=imgs.length>1?'<div style="display:flex;gap:4px;margin-top:4px;overflow-x:auto">'+imgs.map(function(u){return '<img src="'+u+'" onclick="document.getElementById(\'mimg_'+pid+'\').src=\''+u+'\'" style="width:28px;height:28px;object-fit:cover;border-radius:4px;border:1px solid #2874f0">';}).join("")+'</div>':'';
    var sz=(p.sizes&&p.sizes.length&&!out)?'<select id="sz_'+pid+'">'+p.sizes.map(function(s){return '<option value="'+s.trim()+'">Size: '+s.trim()+'</option>';}).join("")+'</select>':'';
    var cl=(p.colors&&p.colors.length&&!out)?'<select id="cl_'+pid+'">'+p.colors.map(function(c){return '<option value="'+c.trim()+'">Color: '+c.trim()+'</option>';}).join("")+'</select>':'';
    return '<div class="card">'+(off>0?'<div class="off-tag">'+off+'% OFF</div>':'')+(out?'<div class="oos-tag">OUT OF STOCK</div>':'')+img+thumbs+'<div style="margin-top:6px"><b>'+p.name+'</b><br><b style="color:#16a34a">Rs.'+p.price+'</b> <del style="color:#94a3b8">Rs.'+p.mrp+'</del>'+cl+sz+'</div>'+(out?'<button class="btn" disabled>Out of Stock</button>':'<button type="button" class="btn" onclick="addProductToSmartCart(\''+pid+'\',\''+p.name.replace(/'/g,"\\'")+'\','+p.price+',(document.getElementById(\'cl_'+pid+'\')?document.getElementById(\'cl_'+pid+'\').value+\' \':\'\')+(document.getElementById(\'sz_'+pid+'\')?document.getElementById(\'sz_'+pid+'\').value:\'\'))">+ Add to Cart</button>')+'</div>';
  }).join("")+'</div>';
}
function addProductToSmartCart(id,name,price,opt,rep,isChini){
  var reg=smartCart.filter(function(i){return !i.isChini;}).reduce(function(s,i){return s+i.qty;},0);
  if(isChini){if(smartCart.some(function(i){return i.isChini;}))return alert("Rs.9 Chini sirf 1 pack mil sakti hai!");if(reg<3)return alert("Rs.9 Chini ke liye kam se kam 3 saman jodein! Abhi "+reg+" hain.");}
  var label=name+(opt&&opt.trim()?" ["+opt.trim()+"]":"");
  var k=id+"-"+(opt||""),ex=smartCart.find(function(i){return i.key===k;});
  if(ex)ex.qty++;else smartCart.push({key:k,id:id,name:label,price:price,qty:1,isChini:!!isChini});
  saveAndRefreshCart();alert(label+" cart me jud gaya!");
}
function saveAndRefreshCart(){
  var reg=smartCart.filter(function(i){return !i.isChini;}).reduce(function(s,i){return s+i.qty;},0);
  if(reg<3)smartCart=smartCart.filter(function(i){return !i.isChini;});
  localStorage.setItem("em_smart_cart",JSON.stringify(smartCart));
  var qty=smartCart.reduce(function(s,i){return s+i.qty;},0),sub=smartCart.reduce(function(s,i){return s+(i.price*i.qty);},0);
  var cfg=JSON.parse(localStorage.getItem("em_offer_cfg")||'{"firstPct":30}'),first=!localStorage.getItem("em_first_order_done");
  var fin=first?Math.round(sub*(1-(Number(cfg.firstPct||30)/100))):sub;
  var el=document.getElementById("cart-summary");if(el)el.innerText=qty+" | Rs."+fin;
}
function openSmartCartModal(){
  if(!smartCart.length)return alert("Cart khali hai!");
  var sub=smartCart.reduce(function(s,i){return s+(i.price*i.qty);},0),cfg=JSON.parse(localStorage.getItem("em_offer_cfg")||'{"firstPct":30}'),pct=Number(cfg.firstPct||30),first=!localStorage.getItem("em_first_order_done"),disc=first?Math.round(sub*(pct/100)):0,fin=sub-disc;
  document.getElementById("main").innerHTML='<div class="box"><h3>🛒 Smart Cart</h3>'+smartCart.map(function(i){return '<div style="padding:6px 0;border-bottom:1px solid #eee">'+i.name+' x'+i.qty+' = <b>Rs.'+(i.price*i.qty)+'</b></div>';}).join("")+'<div style="background:#f0fdf4;padding:8px;margin:8px 0">Total: Rs.'+sub+(disc>0?'<br>First Order '+pct+'% Chhoot: -Rs.'+disc:'')+'<br><b>Final Pay: Rs.'+fin+'</b></div><input id="ordName" placeholder="Pura Naam"><input id="ordPhone" type="tel" maxlength="10" placeholder="10-digit Mobile Number"><input id="ordAddr" placeholder="Kauriram Pata (273413)"><select id="ordPay"><option value="COD">Cash on Delivery (Bina OTP)</option><option value="Prepaid">Prepaid UPI (Screen OTP ke sath)</option></select><button type="button" class="btn-blue" onclick="placeFinalOrder('+fin+')">Order Confirm Karein (Rs.'+fin+')</button></div>';
}
function placeFinalOrder(fin){
  var n=document.getElementById("ordName").value.trim(),p=document.getElementById("ordPhone").value.trim(),a=document.getElementById("ordAddr").value.trim(),pm=document.getElementById("ordPay").value;
  if(!n||p.length<10||!a)return alert("Naam, mobile number aur pata bharein!");
  var tid="EM-"+Math.floor(100000+Math.random()*900000),otp=(pm==="Prepaid")?String(Math.floor(1000+Math.random()*9000)):"",items=smartCart.map(function(i){return i.name+" x"+i.qty;}).join(", ");
  var ord={id:tid,trackingId:tid,customer:n,customerName:n,phone:p,address:a+" (273413)",item:items,total:fin,amount:fin,paymentMode:pm,payMode:pm,otp:otp,status:"Packed"};
  var l=JSON.parse(localStorage.getItem("em_orders")||"[]");l.unshift(ord);localStorage.setItem("em_orders",JSON.stringify(l));
  var pk=JSON.parse(localStorage.getItem("em_logistics_packets")||"[]");pk.unshift(ord);localStorage.setItem("em_logistics_packets",JSON.stringify(pk));
  localStorage.setItem("em_first_order_done","1");smartCart=[];saveAndRefreshCart();
  var waMsg="NEW ORDER - EXPRESS MART\nID: "+tid+"\nCustomer: "+n+" ("+p+")\nAddress: "+a+" (273413)\nItems (Color/Size): "+items+"\nFinal Total: Rs."+fin+" ("+pm+")"+(otp?"\nPrepaid OTP: "+otp:"");
  window.open("https://wa.me"+encodeURIComponent(waMsg),"_blank");
  alert("Order Confirm! ID: "+tid+(otp?"\nPrepaid Screen OTP: "+otp:""));openMyOrdersBox();
}
function openMyOrdersBox(){
  var orders=JSON.parse(localStorage.getItem("em_orders")||"[]");
  document.getElementById("main").innerHTML='<div class="box"><h3>📦 Mere Orders ('+orders.length+')</h3>'+(orders.length?orders.map(function(o){var ret=(o.status==="Delivered")?'<button type="button" onclick="submitCustomerReturn(\''+o.trackingId+'\')" style="width:100%;margin-top:6px;padding:7px;background:#ea580c;color:#fff;border:none;border-radius:6px">Return Request</button>':'';return '<div style="border:1px solid #cbd5e1;padding:8px;border-radius:6px;margin-top:8px"><b>'+o.trackingId+'</b> - '+(o.status||"Packed")+'<br>'+o.item+'<br>Rs.'+o.total+' ('+o.paymentMode+')'+(o.otp?'<br><b>Prepaid OTP: '+o.otp+'</b>':'')+ret+'</div>';}).join(""):"<p>Abhi koi order nahi hai.</p>")+'</div>';
}
function submitCustomerReturn(tid){
  var r=prompt("Return karne ka karan likhein:","Size / Quality Issue");if(!r)return;
  var orders=JSON.parse(localStorage.getItem("em_orders")||"[]"),ord=orders.find(function(x){return x.trackingId===tid;});
  if(ord){ord.status="Return Requested";localStorage.setItem("em_orders",JSON.stringify(orders));}
  var rets=JSON.parse(localStorage.getItem("em_return_requests")||"[]");rets.unshift({id:tid,customer:ord?ord.customerName:"Customer",phone:ord?ord.phone:"",reason:r,status:"Pending Owner Approval"});localStorage.setItem("em_return_requests",JSON.stringify(rets));
  alert("Return Request Admin ko bhej di gayi hai!");openMyOrdersBox();
}
setTimeout(function(){var m=localStorage.getItem("em_cust_phone");if(m&&document.getElementById("userArea"))document.getElementById("userArea").innerText=m;saveAndRefreshCart();emSetSection("normal");},150);
window.placeFinalOrder = function(fin){
  var n=(document.getElementById("ordName")||{}).value||"", p=(document.getElementById("ordPhone")||{}).value||"", a=(document.getElementById("ordAddr")||{}).value||"", pm=(document.getElementById("ordPay")||{}).value||"COD";
  n=n.trim(); p=p.replace(/\D/g,""); a=a.trim();
  if(!n || p.length<10 || !a) return alert("Naam, 10-digit mobile number aur pata bharein!");
  var m = location.search.match(/ref=([A-Za-z0-9-]+)/);
  if(m && m[1]) localStorage.setItem("em_active_ref", m[1].toUpperCase());
  var rc = localStorage.getItem("em_active_ref") || "";
  var tid="EM-"+Math.floor(100000+Math.random()*900000), otp=(pm==="Prepaid")?String(Math.floor(1000+Math.random()*9000)):"";
  var items=(typeof smartCart!=="undefined"?smartCart:[]).map(function(i){return i.name+" x"+i.qty;}).join(", ");
  var ord={id:tid,trackingId:tid,customer:n,customerName:n,phone:p,address:a+" (273413)",item:items,total:fin,amount:fin,paymentMode:pm,payMode:pm,otp:otp,refCode:rc,status:"Packed"};
  var l=JSON.parse(localStorage.getItem("em_orders")||"[]"); l.unshift(ord); localStorage.setItem("em_orders",JSON.stringify(l));
  var pk=JSON.parse(localStorage.getItem("em_logistics_packets")||"[]"); pk.unshift(ord); localStorage.setItem("em_logistics_packets",JSON.stringify(pk));
  localStorage.setItem("em_first_order_done","1"); smartCart=[]; if(typeof saveAndRefreshCart==="function") saveAndRefreshCart();
  var waMsg="NEW ORDER - EXPRESS MART\nID: "+tid+"\nCustomer: "+n+" ("+p+")\nAddress: "+a+" (273413)\nItems (Color/Size): "+items+"\nFinal Total: Rs."+fin+" ("+pm+")"+(rc?"\nReferral: "+rc:"")+(otp?"\nPrepaid OTP: "+otp:"");
  window.open("https://wa.me"+encodeURIComponent(waMsg),"_blank");
  alert("✅ Order Confirm! ID: "+tid+(otp?"\n🔐 Prepaid OTP: "+otp:"")); if(typeof openMyOrdersBox==="function") openMyOrdersBox();
};
var _origSetSec = emSetSection;
emSetSection = function(sec){
  _origSetSec(sec);
  var cb = document.querySelector(".chini-bar");
  if(cb) cb.style.display = (sec === "grocery") ? "flex" : "none";
};
setTimeout(function(){ var cb = document.querySelector(".chini-bar"); if(cb) cb.style.display = "none"; }, 250);
window.placeFinalOrder = function(fin){
  if(!smartCart || !smartCart.length) return alert("Cart khali hai! Naya saman jodein.");
  var n=(document.getElementById("ordName")||{}).value||"", p=(document.getElementById("ordPhone")||{}).value||"", a=(document.getElementById("ordAddr")||{}).value||"", pm=(document.getElementById("ordPay")||{}).value||"COD";
  n=n.trim(); p=p.replace(/\D/g,""); a=a.trim();
  if(!n || p.length<10 || !a) return alert("Naam, 10-digit mobile number aur pata bharein!");
  var m = location.search.match(/[?&]ref=([^&]+)/i);
  if(m && m[1]) localStorage.setItem("em_active_ref", decodeURIComponent(m[1]).trim().toUpperCase());
  var rc = localStorage.getItem("em_active_ref") || "";
  var tid="EM-"+Math.floor(100000+Math.random()*900000), otp=(pm==="Prepaid")?String(Math.floor(1000+Math.random()*9000)):"";
  var items=smartCart.map(function(i){return i.name+" x"+i.qty;}).join(", ");
  var ord={id:tid, trackingId:tid, customer:n, customerName:n, phone:p, address:a+" (273413)", item:items, items:items, total:fin, amount:fin, payMode:pm, otp:otp, status:"Packed", refCode:rc, date:new Date().toLocaleDateString()};
  var l=JSON.parse(localStorage.getItem("em_orders")||"[]"); l.unshift(ord); localStorage.setItem("em_orders",JSON.stringify(l));
  localStorage.setItem("em_first_order_done","1"); smartCart=[]; saveAndRefreshCart();
  var waMsg="NEW ORDER - EXPRESS MART\nID: "+tid+"\nCustomer: "+n+" ("+p+")\nAddress: "+a+" (273413)\nItems: "+items+"\nPay: "+pm+" Rs."+fin+(rc?"\nRef: "+rc:"");
  window.open("https:" + "https://wa.me" + encodeURIComponent(waMsg), "_blank");
  alert("Order Confirm! ID: "+tid+(otp?"\nPrepaid Screen OTP: "+otp:"")); openMyOrdersBox();
};
window.openMyOrdersBox = function(){
  var orders=JSON.parse(localStorage.getItem("em_orders")||"[]");
  document.getElementById("main").innerHTML='<div class="box"><h3>📦 Mere Orders ('+orders.length+')</h3>'+(orders.length?orders.map(function(o){
    var days = o.deliveredAt ? (Date.now() - o.deliveredAt) / 86400000 : 0;
    var btns = (o.status==="Delivered" && days <= 7) ? '<div style="display:flex;gap:6px;margin-top:6px"><button type="button" onclick="submitCustomerReturn(\''+o.trackingId+'\',\'Return\')" style="flex:1;padding:6px;background:#fee2e2;color:#dc2626">↩️ Return</button><button type="button" onclick="submitCustomerReturn(\''+o.trackingId+'\',\'Replacement\')" style="flex:1;padding:6px;background:#dbeafe;color:#1e40af">🔄 Replace</button></div>' : '';
    var boyInfo = o.deliveryBoy ? ('<br><small style="color:#1e40af">🚚 Partner: <b>'+o.deliveryBoy+'</b> ('+(o.deliveryPhone||'')+')</small>') : '';
    var recInfo = o.receiverInfo ? ('<br><small style="color:#166534">🤝 Received by: <b>'+o.receiverInfo+'</b> ('+(o.receiverTime||'')+')</small>') : '';
    return '<div style="border:1px solid #cbd5e1;padding:8px;border-radius:6px;margin-top:8px"><b>'+o.trackingId+'</b> • <span style="color:#16a34a;font-weight:bold">'+(o.status||"Packed")+'</span><br><small>'+(o.items||o.item||"")+'</small><br><b>Rs.'+o.total+'</b> ('+(o.payMode||"COD")+')'+(o.otp?' | OTP: <b>'+o.otp+'</b>':'')+boyInfo+recInfo+btns+'</div>';
  }).join(""):'<p>Abhi koi order nahi hai.</p>')+'</div>';
};

window.submitCustomerReturn = function(tid, type){
  var t = type || "Return";
  var r = prompt(t + " karne ka karan likhein:", "Size / Quality Issue"); if(!r) return;
  var orders=JSON.parse(localStorage.getItem("em_orders")||"[]"), ord=orders.find(function(x){return x.trackingId===tid;});
  if(ord){ord.status = t + " Requested"; localStorage.setItem("em_orders",JSON.stringify(orders));}
  var rets=JSON.parse(localStorage.getItem("em_return_requests")||"[]");
  rets.unshift({id:tid, customer:ord?ord.customerName:"Customer", phone:ord?ord.phone:"", reason:t+": "+r});
  localStorage.setItem("em_return_requests",JSON.stringify(rets));
  alert("✅ " + t + " Request Admin ko bhej di gayi hai!"); openMyOrdersBox();
};
function emShowCatalog(){
  var q=(document.getElementById("q").value||"").toLowerCase(),stk=JSON.parse(localStorage.getItem("em_stock_map")||"{}");
  var imgMap=JSON.parse(localStorage.getItem("em_prod_imgs")||"{}");
  var cust=JSON.parse(localStorage.getItem("em_custom_products")||"[]").map(function(cp){
    var arr=(cp.imgs&&cp.imgs.length)?cp.imgs:(cp.img?[cp.img]:[]);
    return{id:cp.id,section:cp.sec||"normal",category:cp.cat,name:cp.name,mrp:cp.mrp||cp.price,price:cp.price,sizes:cp.sizes?cp.sizes.split(","):[],colors:cp.colors?cp.colors.split(","):[],imgs:arr,icon:"📦"};
  });
  var all=cust.concat(EM_PRODS).filter(function(p){return p.section===EM_SEC&&(EM_SEC!=="normal"||EM_CUR==="All"||p.category===EM_CUR)&&(!q||p.name.toLowerCase().indexOf(q)!==-1);});
  document.getElementById("main").innerHTML='<div class="grid">'+all.map(function(p){
    var pid=String(p.id),out=stk[pid]===false,off=p.mrp>p.price?Math.round(((p.mrp-p.price)/p.mrp)*100):0;
    var imgs=(p.imgs&&p.imgs.length)?p.imgs:(imgMap[pid]||[]),img=imgs.length?'<img id="mimg_'+pid+'" src="'+imgs[0]+'">':'<div class="p-icon">'+(p.icon||"🛍️")+'</div>';
    var thumbs=imgs.length>1?'<div style="display:flex;gap:4px;margin-top:4px;overflow-x:auto">'+imgs.map(function(u){return '<img src="'+u+'" onclick="document.getElementById(\'mimg_'+pid+'\').src=\''+u+'\'" style="width:28px;height:28px;object-fit:cover;border-radius:4px;border:1px solid #2874f0">';}).join("")+'</div>':'';
    var sz=(p.sizes&&p.sizes.length&&!out)?'<select id="sz_'+pid+'">'+p.sizes.map(function(s){return '<option value="'+s.trim()+'">Size: '+s.trim()+'</option>';}).join("")+'</select>':'';
    var cl=(p.colors&&p.colors.length&&!out)?'<select id="cl_'+pid+'">'+p.colors.map(function(c){return '<option value="'+c.trim()+'">Color: '+c.trim()+'</option>';}).join("")+'</select>':'';
    return '<div class="card">'+(off>0?'<div class="off-tag">'+off+'% OFF</div>':'')+(out?'<div class="oos-tag">OUT OF STOCK</div>':'')+img+thumbs+'<div style="margin-top:6px"><b>'+p.name+'</b><br><b style="color:#16a34a">Rs.'+p.price+'</b> <del style="color:#94a3b8">Rs.'+p.mrp+'</del>'+cl+sz+'</div>'+(out?'<button class="btn" disabled>Out of Stock</button>':'<button type="button" class="btn" onclick="addProductToSmartCart(\''+pid+'\',\''+p.name.replace(/'/g,"\\'")+'\','+p.price+',(document.getElementById(\'cl_'+pid+'\')?document.getElementById(\'cl_'+pid+'\').value+\' \':\'\')+(document.getElementById(\'sz_'+pid+'\')?document.getElementById(\'sz_'+pid+'\').value:\'\'))">+ Add to Cart</button>')+'</div>';
  }).join("")+'</div>';
}
