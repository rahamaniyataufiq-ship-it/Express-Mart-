var EM_PRO_EXTRA = [
  {id:"14",section:"normal",category:"Beauty & Personal Care",name:"Dove Body Wash & Grooming Kit",mrp:499,price:249,sizes:[],colors:["Original"],icon:"🧴"},
  {id:"15",section:"normal",category:"Home & Kitchen",name:"LED Emergency Bulb & Tool Kit",mrp:599,price:299,sizes:[],colors:["White"],icon:"💡"},
  {id:"16",section:"normal",category:"Mobile Accessories",name:"boAt Wireless Neckband",mrp:1999,price:799,sizes:[],colors:["Black","Blue"],icon:"🎧"},
  {id:"17",section:"normal",category:"Men's Wear",name:"Trendy Oversized T-Shirt",mrp:799,price:299,sizes:["M","L","XL"],colors:["Olive","Black","Red"],icon:"👕"},
  {id:"18",section:"normal",category:"Shoes",name:"Men's Stylish Sandals",mrp:599,price:199,sizes:["7","8","9"],colors:["Olive","Black"],icon:"🩴"},
  {id:"19",section:"normal",category:"Watches & Sunglasses",name:"Classic Leather Watch",mrp:699,price:249,sizes:[],colors:["Brown","Black"],icon:"⌚"},
  {id:"20",section:"grocery",category:"Fruits & Vegetables",name:"Fresh Potato & Onion 2kg",mrp:110,price:85,sizes:[],colors:[],icon:"🥔"},
  {id:"21",section:"grocery",category:"Snacks & Drinks",name:"Lays & Haldiram Namkeen Pack",mrp:120,price:99,sizes:[],colors:[],icon:"🍟"},
  {id:"22",section:"grocery",category:"Tea & Biscuits",name:"Tata Tea Gold 250g + Biscuit",mrp:195,price:165,sizes:[],colors:[],icon:"☕"},
  {id:"23",section:"grocery",category:"Dairy & Eggs",name:"Fresh Amul Milk & Bread Pack",mrp:115,price:95,sizes:[],colors:[],icon:"🥛"},
  {id:"24",section:"grocery",category:"Cleaning Essentials",name:"Harpic + Vim Liquid Combo",mrp:240,price:189,sizes:[],colors:[],icon:"🧹"}
];
if(typeof EM_PRODS!=="undefined"){
  EM_PRO_EXTRA.forEach(function(ep){ if(!EM_PRODS.some(function(p){return p.id===ep.id;})) EM_PRODS.push(ep); });
}

var EM_CAT_CARDS = {
  normal: [
    {t:"Men's Wear",ic:"👕",bg:"#eff6ff"}, {t:"Women's Wear",ic:"👗",bg:"#fdf2f8"},
    {t:"Shoes",ic:"👟",bg:"#fefce8"}, {t:"Mobile Accessories",ic:"🎧",bg:"#f0fdf4"},
    {t:"Beauty & Personal Care",ic:"🧴",bg:"#faf5ff"}, {t:"Home & Kitchen",ic:"🏠",bg:"#fff7ed"},
    {t:"Watches & Sunglasses",ic:"⌚",bg:"#f1f5f9"}, {t:"Home Appliances",ic:"⚡",bg:"#ecfeff"}
  ],
  grocery: [
    {t:"Grocery",ic:"🌾",bg:"#fefce8",lbl:"Atta, Rice & Dal"}, {t:"Fruits & Vegetables",ic:"🍎",bg:"#f0fdf4",lbl:"Fruits & Veg"},
    {t:"Dairy & Eggs",ic:"🥛",bg:"#eff6ff",lbl:"Dairy & Bread"}, {t:"Snacks & Drinks",ic:"🍟",bg:"#fff7ed",lbl:"Snacks & Drinks"},
    {t:"Tea & Biscuits",ic:"☕",bg:"#fdf2f8",lbl:"Tea & Biscuits"}, {t:"Cleaning Essentials",ic:"🧹",bg:"#ecfeff",lbl:"Cleaning"}
  ]
};
var EM_BUDGET_MAX = 0;

function addProductToSmartCart(id,name,price,opt,rep,isChini){
  var regTotal=smartCart.filter(function(i){return !i.isChini;}).reduce(function(s,i){return s+(i.price*i.qty);},0);
  if(isChini){
    if(smartCart.some(function(i){return i.isChini;})) return alert("Rs.9 Chini sirf 1 pack mil sakti hai!");
    if(regTotal<599) return alert("Rs.9 Chini ke liye kam se kam Rs.599 ka saman cart me jodein! Abhi Rs."+regTotal+" hain.");
  }
  var label=name+(opt&&opt.trim()?" ["+opt.trim()+"]":"");
  var k=id+"-"+(opt||""),ex=smartCart.find(function(i){return i.key===k;});
  if(ex)ex.qty++;else smartCart.push({key:k,id:id,name:label,price:price,qty:1,isChini:!!isChini});
  saveAndRefreshCart();alert(label+" cart me jud gaya!");
}

function saveAndRefreshCart(){
  var regTotal=smartCart.filter(function(i){return !i.isChini;}).reduce(function(s,i){return s+(i.price*i.qty);},0);
  if(regTotal<599) smartCart=smartCart.filter(function(i){return !i.isChini;});
  localStorage.setItem("em_smart_cart",JSON.stringify(smartCart));
  var qty=smartCart.reduce(function(s,i){return s+i.qty;},0),sub=smartCart.reduce(function(s,i){return s+(i.price*i.qty);},0);
  var cfg=JSON.parse(localStorage.getItem("em_offer_cfg")||'{"firstPct":30}'),first=!localStorage.getItem("em_first_order_done");
  var fin=first?Math.round(sub*(1-(Number(cfg.firstPct||30)/100))):sub;
  var el=document.getElementById("cart-summary");if(el)el.innerText=qty+" | Rs."+fin;
}
function openCatFilter(catName, maxP){
  EM_CUR = catName || "All";
  EM_BUDGET_MAX = maxP || 0;
  emShowCatalog();
  window.scrollTo(0, 120);
}

function emShowCatalog(){
  var q=(document.getElementById("q").value||"").toLowerCase().trim(), stk=JSON.parse(localStorage.getItem("em_stock_map")||"{}");
  var imgMap=JSON.parse(localStorage.getItem("em_prod_imgs")||"{}");
  var cust=JSON.parse(localStorage.getItem("em_custom_products")||"[]").map(function(cp){
    var arr=(cp.imgs&&cp.imgs.length)?cp.imgs:(cp.img?[cp.img]:[]);
    var sn=cp.sn||("SN-"+String(cp.id).slice(-4));
    return{id:cp.id,sn:sn,section:cp.sec||"normal",category:cp.cat,name:cp.name,mrp:cp.mrp||cp.price,price:cp.price,sizes:cp.sizes?cp.sizes.split(","):[],colors:cp.colors?cp.colors.split(","):[],imgs:arr,icon:"📦"};
  });
  var defs=EM_PRODS.map(function(p){ return Object.assign({}, p, {price:p.price||p.g||299, sn:p.sn||("SN-"+(100+Number(p.id)))}); });
  var isFiltered = (EM_CUR!=="All" || EM_BUDGET_MAX>0 || q.length>0);

  var topHtml = "";
  if(!isFiltered){
    var cards = EM_CAT_CARDS[EM_SEC] || EM_CAT_CARDS.normal;
    topHtml += '<div style="background:#fff;padding:10px;margin:8px 8px 4px;border-radius:10px;box-shadow:0 1px 4px rgba(0,0,0,.06)"><b style="font-size:13px;color:#1e3a8a">🔥 '+(EM_SEC==="grocery"?"Grocery & Daily Needs":"Shop by Category")+'</b><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px">' + cards.map(function(c){
      return '<div onclick="openCatFilter(\''+c.t.replace(/'/g,"\\'")+'\',0)" style="background:'+c.bg+';padding:8px 4px;border-radius:8px;text-align:center;cursor:pointer;border:1px solid #e2e8f0"><div style="font-size:22px">'+c.ic+'</div><div style="font-size:10px;font-weight:bold;margin-top:3px;color:#0f172a;line-height:1.2">'+(c.lbl||c.t)+'</div></div>';
    }).join("") + '</div></div>';

    if(EM_SEC==="normal"){
      topHtml += '<div style="display:flex;gap:6px;padding:4px 8px 8px">' + [199,299,399,499].map(function(b){
        return '<div onclick="openCatFilter(\'All\','+b+')" style="flex:1;background:linear-gradient(135deg,#f59e0b,#ea580c);color:#fff;padding:8px 4px;border-radius:8px;text-align:center;font-weight:bold;cursor:pointer;font-size:11px">Under<br><span style="font-size:14px">₹'+b+'</span></div>';
      }).join("") + '</div>';
    }
  } else {
    var title = q ? ('Search: "'+q+'"') : (EM_BUDGET_MAX>0 ? ('Under ₹'+EM_BUDGET_MAX+' Deals') : EM_CUR);
    topHtml += '<div style="display:flex;justify-content:space-between;align-items:center;background:#eff6ff;padding:8px 12px;margin:8px;border-radius:8px;border:1px solid #bfdbfe"><b style="color:#1e3a8a;font-size:13px">📂 '+title+'</b><button type="button" onclick="openCatFilter(\'All\',0)" style="background:#1e3a8a;color:#fff;border:none;padding:5px 10px;border-radius:6px;font-size:11px;font-weight:bold">⬅️ सभी कैटेगरी</button></div>';
  }

  var all=cust.concat(defs).filter(function(p){
    if(q && (p.name.toLowerCase().indexOf(q)!==-1 || p.sn.toLowerCase().indexOf(q)!==-1)) return true;
    if(q) return false;
    if(p.section!==EM_SEC) return false;
    if(EM_BUDGET_MAX>0) return Number(p.price)<=EM_BUDGET_MAX;
    if(EM_CUR!=="All") return String(p.category||"").toLowerCase()===EM_CUR.toLowerCase();
    return true;
  });

  var gridHtml = all.length ? ('<div class="grid">'+all.map(function(p){
    var pid=String(p.id),out=stk[pid]===false,off=p.mrp>p.price?Math.round(((p.mrp-p.price)/p.mrp)*100):0;
    var imgs=(p.imgs&&p.imgs.length)?p.imgs:(imgMap[pid]||[]),img=imgs.length?'<img id="mimg_'+pid+'" src="'+imgs[0]+'">':'<div class="p-icon">'+(p.icon||"🛍️")+'</div>';
    var thumbs=imgs.length>1?'<div style="display:flex;gap:4px;margin-top:4px;overflow-x:auto">'+imgs.map(function(u){return '<img src="'+u+'" onclick="document.getElementById(\'mimg_'+pid+'\').src=\''+u+'\'" style="width:28px;height:28px;object-fit:cover;border-radius:4px;border:1px solid #2874f0">';}).join("")+'</div>':'';
    var sz=(p.sizes&&p.sizes.length&&!out)?'<select id="sz_'+pid+'">'+p.sizes.map(function(s){return '<option value="'+s.trim()+'">Size: '+s.trim()+'</option>';}).join("")+'</select>':'';
    var cl=(p.colors&&p.colors.length&&!out)?'<select id="cl_'+pid+'">'+p.colors.map(function(c){return '<option value="'+c.trim()+'">Color: '+c.trim()+'</option>';}).join("")+'</select>':'';
    var snTag='<div style="display:inline-block;background:#e0e7ff;color:#1e40af;font-size:10px;font-weight:bold;padding:2px 5px;border-radius:4px">🔢 '+p.sn+'</div>';
    var pNameWithSn='('+p.sn+') '+p.name;
    return '<div class="card">'+(off>0?'<div class="off-tag">'+off+'% OFF</div>':'')+(out?'<div class="oos-tag">OUT OF STOCK</div>':'')+img+thumbs+'<div style="margin-top:5px">'+snTag+'<br><b>'+p.name+'</b><br><b style="color:#16a34a">Rs.'+p.price+'</b> <del style="color:#94a3b8">Rs.'+p.mrp+'</del>'+cl+sz+'</div>'+(out?'<button class="btn" disabled>Out of Stock</button>':'<button type="button" class="btn" onclick="addProductToSmartCart(\''+pid+'\',\''+pNameWithSn.replace(/'/g,"\\'")+'\','+p.price+',(document.getElementById(\'cl_'+pid+'\')?document.getElementById(\'cl_'+pid+'\').value+\' \':\'\')+(document.getElementById(\'sz_'+pid+'\')?document.getElementById(\'sz_'+pid+'\').value:\'\'))">+ Add to Cart</button>')+'</div>';
  }).join("")+'</div>') : '<div class="box" style="text-align:center;color:#64748b">इस कैटेगरी में अभी कोई सामान नहीं है।</div>';

  document.getElementById("main").innerHTML = topHtml + gridHtml;
}
setTimeout(function(){ if(typeof emShowCatalog==="function") emShowCatalog(); }, 150);
