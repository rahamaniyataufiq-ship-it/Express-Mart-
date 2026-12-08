var EM_CATS = ["All","Men's Wear","Women's Wear","Shoes","Sunglasses","Mobile Accessories","Home Appliances"];
var EM_PRODS = [
  {id:"1",section:"normal",category:"Men's Wear",name:"Men's Cotton Shirt",mrp:899,price:449,sizes:["M","L","XL"],colors:["Navy","White","Black"],icon:"👕"},
  {id:"2",section:"normal",category:"Women's Wear",name:"Women's Kurti Set",mrp:1199,price:599,sizes:["S","M","L"],colors:["Pink","Yellow","Blue"],icon:"👗"},
  {id:"3",section:"normal",category:"Shoes",name:"Sports Running Shoes",mrp:1299,price:649,sizes:["7","8","9"],colors:["Black","White","Red"],icon:"👟"},
  {id:"4",section:"normal",category:"Sunglasses",name:"UV Aviator Sunglasses",mrp:699,price:299,sizes:[],colors:["Black","Gold"],icon:"🕶️"},
  {id:"5",section:"normal",category:"Mobile Accessories",name:"Fast Charger & Cable",mrp:799,price:349,sizes:[],colors:["White","Black"],icon:"🔌"},
  {id:"6",section:"normal",category:"Home Appliances",name:"Electric Kettle 1.5L",mrp:1199,price:699,sizes:[],colors:["Silver","Black"],icon:"⚡"},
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
