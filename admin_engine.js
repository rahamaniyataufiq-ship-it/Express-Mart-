var OTP = String(Math.floor(1000 + Math.random() * 9000));
if(document.getElementById("ownerScreenOtp")) document.getElementById("ownerScreenOtp").innerText = OTP;
var IMGS = [];

function unlockAdmin() {
  if (document.getElementById("admPass").value.trim() !== "273413") return alert("Galat Password! 273413 dalein");
  if (document.getElementById("admOtpIn").value.trim() !== OTP) return alert("Galat OTP! " + OTP + " dalein");
  document.getElementById("adminLock").style.display = "none";
  document.getElementById("adminBody").style.display = "block";
  document.getElementById("lockBtn").style.display = "block";
  refreshAgentDropdown();
}

function showTab(n) {
  [1,2,3,4].forEach(function(i){
    document.getElementById("sec"+i).style.display = (i===n) ? "block" : "none";
    document.getElementById("t"+i).className = "tab" + (i===n ? " act" : "");
  });
  if(n===1) refreshAgentDropdown();
  if(n===2) loadAdminOrders();
  if(n===3) renderAdminProductManager();
  if(n===4) { loadOfferConfig(); loadDeliveryBoys(); }
}

function readProdImg(inp){
  IMGS = [];
  var prev = document.getElementById("imgPrev"); if(prev) prev.innerHTML = "";
  if(!inp.files || !inp.files.length) return;
  Array.from(inp.files).slice(0,4).forEach(function(file){
    var r = new FileReader();
    r.onload = function(e){
      var im = new Image();
      im.onload = function(){
        var cv = document.createElement("canvas"); cv.width = 400; cv.height = 400;
        cv.getContext("2d").drawImage(im, 0, 0, 400, 400);
        var url = cv.toDataURL("image/jpeg", 0.7);
        IMGS.push(url);
        if(prev) prev.innerHTML += '<img src="'+url+'" style="height:55px;width:55px;object-fit:cover;border-radius:6px;margin:4px 4px 0 0;border:1px solid #cbd5e1">';
      };
      im.src = e.target.result;
    };
    r.readAsDataURL(file);
  });
}

function saveStoreProduct(){
  var sec=document.getElementById("pSec").value, cat=document.getElementById("pCat").value.trim(), name=document.getElementById("pName").value.trim();
  var mrp=Number(document.getElementById("pMrp").value||0), price=Number(document.getElementById("pPrice").value||0);
  var sizes=document.getElementById("pSizes").value.trim(), colors=(document.getElementById("pColors")?document.getElementById("pColors").value.trim():"");
  if(!name||!price) return alert("Naam aur Offer Rate dalein!");
  var list=JSON.parse(localStorage.getItem("em_custom_products")||"[]");
  list.unshift({id:"CP_"+Date.now(), sec:sec, cat:cat||"General", name:name, mrp:mrp||price, price:price, sizes:sizes, colors:colors, imgs:IMGS, img:IMGS[0]||""});
  localStorage.setItem("em_custom_products",JSON.stringify(list));
  IMGS=[]; document.getElementById("pName").value=""; document.getElementById("pMrp").value=""; document.getElementById("pPrice").value="";
  if(document.getElementById("pColors")) document.getElementById("pColors").value="";
  if(document.getElementById("imgPrev")) document.getElementById("imgPrev").innerHTML="";
  renderAdminProductManager(); alert("Saman Multiple Photo aur Color ke sath Live ho gaya!");
}

function renderAdminProductManager(){
  var list=JSON.parse(localStorage.getItem("em_custom_products")||"[]"), stk=JSON.parse(localStorage.getItem("em_stock_map")||"{}");
  document.getElementById("adminProductList").innerHTML=list.map(function(p, idx){
    var live=stk[p.id]!==false;
    return '<div class="card"><b>'+p.name+'</b> (Rs.'+p.price+' <del>Rs.'+p.mrp+'</del>)<br><small>Color: '+(p.colors||"None")+' | Photos: '+(p.imgs?p.imgs.length:(p.img?1:0))+'</small><div style="display:flex;gap:6px;margin-top:6px"><button type="button" onclick="togStk(\''+p.id+'\')" style="flex:1;margin:0;padding:6px;background:'+(live?'#dcfce7':'#fee2e2')+'">'+(live?'🟢 Live':'🔴 Unlive')+'</button><button type="button" onclick="editProdColor('+idx+')" style="flex:1;margin:0;padding:6px;background:#dbeafe;color:#1e40af">🎨 Color/Rate</button><button type="button" onclick="delProd('+idx+')" style="width:auto;margin:0;padding:6px 10px;background:#ef4444;color:#fff">Del</button></div></div>';
  }).join("");
}

function editProdColor(idx){
  var list=JSON.parse(localStorage.getItem("em_custom_products")||"[]"), p=list[idx]; if(!p) return;
  var nc = prompt("Naya Color likhein (jaise Black,Red,Blue):", p.colors||"");
  if(nc !== null) p.colors = nc.trim();
  var np = prompt("Naya Offer Rate likhein:", p.price);
  if(np && Number(np)>0) p.price = Number(np);
  localStorage.setItem("em_custom_products", JSON.stringify(list));
  renderAdminProductManager(); alert("Color aur Rate Update ho gaya!");
}

function delProd(idx){
  if(!confirm("Saman hatayein?")) return;
  var list=JSON.parse(localStorage.getItem("em_custom_products")||"[]"); list.splice(idx,1);
  localStorage.setItem("em_custom_products",JSON.stringify(list)); renderAdminProductManager();
}

function togStk(id){var stk=JSON.parse(localStorage.getItem("em_stock_map")||"{}");stk[id]=!(stk[id]!==false);localStorage.setItem("em_stock_map",JSON.stringify(stk));renderAdminProductManager();}
function loadOfferConfig(){var c=JSON.parse(localStorage.getItem("em_offer_cfg")||'{"firstPct":30,"banner":"First Order 30% OFF!"}');document.getElementById("cfgFirstPct").value=c.firstPct||30;document.getElementById("cfgBannerTxt").value=c.banner||"";}
function saveStoreOfferConfig(){localStorage.setItem("em_offer_cfg",JSON.stringify({firstPct:Number(document.getElementById("cfgFirstPct").value||0),banner:document.getElementById("cfgBannerTxt").value}));alert("Offer Save!");}
function getDeliveryBoys(){return JSON.parse(localStorage.getItem("em_delivery_boys")||"[]");}
function addDeliveryBoy(){var n=document.getElementById("agNewName").value.trim(),p=document.getElementById("agNewPhone").value.trim();if(!n||p.length<10)return alert("Naam aur 10-digit number dalein!");var a=getDeliveryBoys();a.push({name:n,phone:p});localStorage.setItem("em_delivery_boys",JSON.stringify(a));document.getElementById("agNewName").value="";document.getElementById("agNewPhone").value="";loadDeliveryBoys();refreshAgentDropdown();alert("Agent Jud Gaya!");}
function loadDeliveryBoys(){document.getElementById("deliveryBoysList").innerHTML=getDeliveryBoys().map(function(b,i){return '<div class="card"><b>'+b.name+'</b> - '+b.phone+' <button type="button" onclick="delBoy('+i+')" style="width:auto;padding:3px 8px;background:#fee2e2">Del</button></div>';}).join("");}
function delBoy(i){var a=getDeliveryBoys();a.splice(i,1);localStorage.setItem("em_delivery_boys",JSON.stringify(a));loadDeliveryBoys();refreshAgentDropdown();}
function refreshAgentDropdown(){document.getElementById("selectAgentDropdown").innerHTML='<option value="">-- Ladka Chunein --</option>'+getDeliveryBoys().map(function(b,i){return '<option value="'+i+'">'+b.name+' ('+b.phone+')</option>';}).join("");}
function ownerAssignPacket(){var id=document.getElementById("assignPktId").value.trim().toUpperCase(),i=document.getElementById("selectAgentDropdown").value;if(!id||i==="")return alert("ID aur Ladka chunein!");var ag=getDeliveryBoys()[i];window.open("https://wa.me"+ag.phone+"?text="+encodeURIComponent("Express Mart Packet: "+id),"_blank");alert("Assigned!");}
function loadAdminOrders(){var o=JSON.parse(localStorage.getItem("em_orders")||"[]"),r=JSON.parse(localStorage.getItem("em_return_requests")||"[]"),a=getDeliveryBoys();document.getElementById("allOrdersList").innerHTML='<h4>Return Requests ('+r.length+')</h4>'+r.map(function(x,i){return '<div class="card" style="background:#fff7ed"><b>Return: '+x.id+'</b> ('+x.reason+')<select id="rb_'+i+'"><option value="">-- Ladka Chunein --</option>'+a.map(function(b,bi){return '<option value="'+bi+'">'+b.name+'</option>';}).join("")+'</select><button type="button" class="btn-green" onclick="appRet('+i+')">Approve & Assign</button></div>';}).join("")+'<h4 style="margin-top:10px">Orders ('+o.length+')</h4>'+o.map(function(x){return '<div class="card"><b>'+x.trackingId+'</b> - '+x.customerName+' (Rs.'+x.total+')</div>';}).join("");}
function appRet(i){var r=JSON.parse(localStorage.getItem("em_return_requests")||"[]"),a=getDeliveryBoys(),idx=document.getElementById("rb_"+i).value;if(idx==="")return alert("Ladka chunein!");var boy=a[idx];r[i].status="Assigned: "+boy.name;localStorage.setItem("em_return_requests",JSON.stringify(r));window.open("https://wa.me"+boy.phone+"?text="+encodeURIComponent("Return Pickup Assigned: "+r[i].id),"_blank");loadAdminOrders();}
function startCameraScanner(){alert("Niche Tracking ID type karein.");}
