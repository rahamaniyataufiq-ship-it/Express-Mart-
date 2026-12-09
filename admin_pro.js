var OTP = String(Math.floor(1000 + Math.random() * 9000));
if(document.getElementById("ownerScreenOtp")) document.getElementById("ownerScreenOtp").innerText = OTP;
var IMGS = [];

function unlockAdmin() {
  if (document.getElementById("admPass").value.trim() !== "273413") return alert("Galat Password! 273413 dalein");
  if (document.getElementById("admOtpIn").value.trim() !== OTP) return alert("Galat OTP! " + OTP + " dalein");
  document.getElementById("adminLock").style.display = "none";
  document.getElementById("adminBody").style.display = "block";
  document.getElementById("lockBtn").style.display = "block";
  bindAdminCamBtn(); refreshAgentDropdown();
}

function showTab(n) {
  [1,2,3,4].forEach(function(i){
    var s=document.getElementById("sec"+i), t=document.getElementById("t"+i);
    if(s) s.style.display = (i===n) ? "block" : "none";
    if(t) t.className = "tab" + (i===n ? " act" : "");
  });
  if(n===1) { bindAdminCamBtn(); refreshAgentDropdown(); }
  if(n===2) loadAdminOrders();
  if(n===3) renderAdminProductManager();
  if(n===4) { loadOfferConfig(); loadDeliveryBoys(); }
}

function bindAdminCamBtn(){
  var sec1 = document.getElementById("sec1"); if(!sec1) return;
  sec1.querySelectorAll("button").forEach(function(b){
    if(b.innerText.indexOf("स्कैनर")!==-1 || b.innerText.indexOf("Scan")!==-1) b.onclick = startAdminCam;
  });
}

function startAdminCam(){
  var box = document.getElementById("admCamBox");
  if(!box){
    box = document.createElement("div"); box.id = "admCamBox"; box.style.margin = "8px 0";
    var inp = document.getElementById("assignPktId"); if(inp) inp.parentNode.insertBefore(box, inp);
  }
  box.style.display = "block";
  box.innerHTML = '<video id="admVid" autoplay playsinline style="width:100%;max-height:200px;background:#000;border-radius:8px"></video><button type="button" onclick="stopAdminCam()" style="background:#dc2626;color:#fff;margin-top:4px;padding:6px">❌ कैमरा बंद करें</button>';
  if(navigator.mediaDevices && navigator.mediaDevices.getUserMedia){
    navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}}).then(function(st){
      window._admStream = st; var v = document.getElementById("admVid"); if(v) v.srcObject = st;
      if("BarcodeDetector" in window){
        var bd = new BarcodeDetector();
        window._admTmr = setInterval(function(){
          if(!v || v.readyState<2) return;
          bd.detect(v).then(function(c){ if(c.length){ document.getElementById("assignPktId").value = c[0].rawValue.trim().toUpperCase(); stopAdminCam(); alert("Scanned: "+c[0].rawValue); } }).catch(function(){});
        }, 600);
      }
    }).catch(function(){ stopAdminCam(); alert("Camera allow karein ya niche ID type karein."); });
  }
}

function stopAdminCam(){
  if(window._admTmr) clearInterval(window._admTmr);
  if(window._admStream) window._admStream.getTracks().forEach(function(t){ t.stop(); });
  var b = document.getElementById("admCamBox"); if(b){ b.style.display="none"; b.innerHTML=""; }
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
  renderAdminProductManager(); alert("Saman Live ho gaya!");
}

function renderAdminProductManager(){
  var list=JSON.parse(localStorage.getItem("em_custom_products")||"[]"), stk=JSON.parse(localStorage.getItem("em_stock_map")||"{}");
  document.getElementById("adminProductList").innerHTML=list.map(function(p, idx){
    var live=stk[p.id]!==false;
    return '<div class="card"><b>'+p.name+'</b> (Rs.'+p.price+' <del>Rs.'+p.mrp+'</del>)<br><small>Color: '+(p.colors||"None")+' | Photos: '+(p.imgs?p.imgs.length:(p.img?1:0))+'</small><div style="display:flex;gap:6px;margin-top:6px"><button type="button" onclick="togStk(\''+p.id+'\')" style="flex:1;margin:0;padding:6px;background:'+(live?'#dcfce7':'#fee2e2')+'">'+(live?'🟢 Live':'🔴 Unlive')+'</button><button type="button" onclick="editProdColor('+idx+')" style="flex:1;margin:0;padding:6px;background:#dbeafe;color:#1e40af">🎨 Color/Rate</button><button type="button" onclick="delProd('+idx+')" style="width:auto;margin:0;padding:6px 10px;background:#ef4444;color:#fff">Del</button></div></div>';
  }).join("");
}
function editProdColor(idx){ var list=JSON.parse(localStorage.getItem("em_custom_products")||"[]"), p=list[idx]; if(!p) return; var nc=prompt("Naya Color:", p.colors||""); if(nc!==null) p.colors=nc.trim(); var np=prompt("Naya Rate:", p.price); if(np&&Number(np)>0) p.price=Number(np); localStorage.setItem("em_custom_products",JSON.stringify(list)); renderAdminProductManager(); }
function delProd(idx){ if(!confirm("Saman hatayein?")) return; var list=JSON.parse(localStorage.getItem("em_custom_products")||"[]"); list.splice(idx,1); localStorage.setItem("em_custom_products",JSON.stringify(list)); renderAdminProductManager(); }
function togStk(id){ var stk=JSON.parse(localStorage.getItem("em_stock_map")||"{}"); stk[id]=!(stk[id]!==false); localStorage.setItem("em_stock_map",JSON.stringify(stk)); renderAdminProductManager(); }
function loadOfferConfig(){ var c=JSON.parse(localStorage.getItem("em_offer_cfg")||'{"firstPct":30,"banner":"First Order 30% OFF!"}'); document.getElementById("cfgFirstPct").value=c.firstPct||30; document.getElementById("cfgBannerTxt").value=c.banner||""; }
function saveStoreOfferConfig(){ localStorage.setItem("em_offer_cfg",JSON.stringify({firstPct:Number(document.getElementById("cfgFirstPct").value||0),banner:document.getElementById("cfgBannerTxt").value})); alert("Offer Save!"); }

function getDeliveryBoys(){ return JSON.parse(localStorage.getItem("em_delivery_boys")||"[]"); }
function addDeliveryBoy(){
  var n=document.getElementById("agNewName").value.trim(), p=document.getElementById("agNewPhone").value.trim();
  if(!n||p.length<10) return alert("Naam aur 10-digit number dalein!");
  var a=getDeliveryBoys(); a.push({partnerId:"EMP-"+p.slice(-4), name:n, phone:p, approved:true});
  localStorage.setItem("em_delivery_boys",JSON.stringify(a));
  document.getElementById("agNewName").value=""; document.getElementById("agNewPhone").value="";
  loadDeliveryBoys(); refreshAgentDropdown(); alert("Agent Jud Gaya!");
}

function loadDeliveryBoys(){
  var ords = JSON.parse(localStorage.getItem("em_orders")||"[]");
  document.getElementById("deliveryBoysList").innerHTML = getDeliveryBoys().map(function(b,i){
    var ph10 = String(b.phone||"").slice(-10), del=0, can=0, pen=0, cash=0, refCnt=0, rCode="EM-"+ph10.slice(-4);
    ords.forEach(function(o){
      if(String(o.refCode||"").toUpperCase()===rCode) refCnt++;
      if(String(o.deliveryPhone||"").slice(-10)===ph10){
        if(o.status==="Delivered"){ del++; if(!o.cashSettled && String(o.payMode||o.paymentMode||"").toUpperCase()!=="PREPAID") cash += Number(o.total||o.amount||0); }
        else if(String(o.status||"").indexOf("Cancelled")!==-1) can++;
        else pen++;
      }
    });
    var stats = '<div style="background:#f0fdf4;border:1px solid #bbf7d0;padding:6px;border-radius:6px;margin-top:5px;font-size:12px">✅ Delivered: <b>'+del+'</b> | ⏳ Pending: <b>'+pen+'</b> | ❌ Cancel: <b>'+can+'</b><br>💰 Pending COD Cash: <b style="color:#dc2626">₹'+cash+'</b> | 🎁 Ref: <b>'+refCnt+' (₹'+(refCnt*10)+')</b></div>';
    var kycHtml = b.adhF ? ('<div style="margin-top:5px;font-size:11px;background:#f8fafc;padding:6px;border-radius:6px">Alt: '+(b.altPhone||'-')+' | Gaon: '+(b.village||'-')+' | Guarantor: '+(b.guarantor||'-')+' | Gadi: '+(b.vehicle||'-')+' | Aadhaar: ****'+(b.adhLast4||'')+'<div style="display:flex;gap:4px;margin-top:4px"><img src="'+b.selfie+'" style="height:45px;border-radius:4px"><img src="'+b.adhF+'" style="height:45px;border-radius:4px"><img src="'+b.adhB+'" style="height:45px;border-radius:4px"></div></div>') : '';
    return '<div class="card"><b>'+b.name+'</b> ('+b.phone+') <span style="color:#16a34a;font-size:12px">['+(b.partnerId||'Active')+']</span>'+stats+kycHtml+'<div style="display:flex;gap:6px;margin-top:6px">'+(cash>0?'<button type="button" onclick="settleCash(\''+b.phone+'\')" style="flex:1;padding:6px;background:#2563eb;color:#fff">💵 Cash Received</button>':'')+'<button type="button" onclick="delBoy('+i+')" style="width:auto;padding:6px 10px;background:#fee2e2;color:#dc2626">Del</button></div></div>';
  }).join("");
}
function settleCash(ph){ if(!confirm("Kya aapne agent se sara COD Cash jama le liya?")) return; var ords=JSON.parse(localStorage.getItem("em_orders")||"[]"); ords.forEach(function(o){ if(o.status==="Delivered" && String(o.deliveryPhone||"").slice(-10)===String(ph).slice(-10)) o.cashSettled=true; }); localStorage.setItem("em_orders",JSON.stringify(ords)); loadDeliveryBoys(); alert("COD Cash Hisab Clear!"); }
function delBoy(i){ if(!confirm("Agent hatayein?")) return; var a=getDeliveryBoys(); a.splice(i,1); localStorage.setItem("em_delivery_boys",JSON.stringify(a)); loadDeliveryBoys(); refreshAgentDropdown(); }
function refreshAgentDropdown(){ var el=document.getElementById("selectAgentDropdown"); if(el) el.innerHTML='<option value="">-- Ladka Chunein --</option>'+getDeliveryBoys().map(function(b,i){return '<option value="'+i+'">'+b.name+' ('+b.phone+')</option>';}).join(""); }

function ownerAssignPacket(){
  var id=document.getElementById("assignPktId").value.trim().toUpperCase(), i=document.getElementById("selectAgentDropdown").value;
  if(!id||i==="") return alert("Tracking ID aur Ladka dono chunein!");
  var ag=getDeliveryBoys()[i], orders=JSON.parse(localStorage.getItem("em_orders")||"[]"), found=false;
  orders.forEach(function(o){ if((o.trackingId||o.id)===id){ o.status="Out for Delivery"; o.delStep=1; o.deliveryBoy=ag.name; o.deliveryPhone=ag.phone; found=true; } });
  localStorage.setItem("em_orders",JSON.stringify(orders));
  var ph=ag.phone.replace(/\D/g,""); if(ph.length===10) ph="91"+ph;
  var appUrl=location.origin+"/Express-Mart-/delivery.html";
  window.open("https:" + "//" + "wa.me/" + ph + "?text=" + encodeURIComponent("Express Mart Packet: " + id + "\nLink: " + appUrl), "_blank");
  alert(found?"✅ Packet Assigned & Live Updated!":"⚠️ ID Orders list me nahi mili, phir bhi WhatsApp bhej diya.");
}

function quickAssign(tid){ document.getElementById("assignPktId").value = tid; showTab(1); }

function printEmLabel(tid){
  var o = JSON.parse(localStorage.getItem("em_orders")||"[]").find(function(x){ return (x.trackingId||x.id)===tid; });
  if(!o) return;
  var w = window.open("","_blank");
  w.document.write('<html><body style="font-family:Arial;padding:15px"><div style="border:2px solid #000;padding:12px;max-width:340px"><h2>EXPRESS MART (273413)</h2><hr><b>ID: '+tid+'</b><br><b>To:</b> '+o.customerName+' ('+(o.phone||'')+')<br><b>Address:</b> '+(o.address||'Kauriram')+'<hr><b>Items:</b> '+(o.items||o.item||'Item')+'<br><h3>Total: Rs.'+o.total+' ('+(o.payMode||'COD')+')</h3></div><script>window.print();<\/script></body></html>');
}

function loadAdminOrders(){
  var o=JSON.parse(localStorage.getItem("em_orders")||"[]"), r=JSON.parse(localStorage.getItem("em_return_requests")||"[]"), a=getDeliveryBoys();
  document.getElementById("allOrdersList").innerHTML='<h4>Return Requests ('+r.length+')</h4>'+r.map(function(x,i){return '<div class="card" style="background:#fff7ed"><b>Return: '+x.id+'</b> ('+x.reason+')<select id="rb_'+i+'"><option value="">-- Ladka Chunein --</option>'+a.map(function(b,bi){return '<option value="'+bi+'">'+b.name+'</option>';}).join("")+'</select><button type="button" class="btn-green" onclick="appRet('+i+')">Approve & Assign</button></div>';}).join("")+'<h4 style="margin-top:10px">Customer Orders & Packing List ('+o.length+')</h4>'+o.map(function(x){
    var id = x.trackingId||x.id;
    var boy = x.deliveryBoy ? ('👷 <b>'+x.deliveryBoy+'</b> ('+(x.deliveryPhone||'')+')') : '⏳ Unassigned';
    var rec = x.receiverInfo ? ('<br>🤝 Received: <b>'+x.receiverInfo+'</b> ('+(x.receiverTime||'')+')') : '';
    var sig = x.agentSign ? ('<br><img src="'+x.agentSign+'" style="height:40px;border:1px solid #cbd5e1;margin-top:4px;background:#fff">') : '';
    var packBox = '<div style="background:#f0f9ff;border:1px solid #bae6fd;padding:7px;border-radius:6px;margin:6px 0;font-size:13px">🛍️ <b>सामान (Color/Size):</b> '+(x.items||x.item||'Item')+'<br>📍 <b>पता:</b> '+(x.address||'Kauriram')+'<br>💰 <b>Rs.'+x.total+'</b> ('+(x.payMode||'COD')+')</div>';
    return '<div class="card"><b>🆔 '+id+'</b> • <span style="color:#2563eb;font-weight:bold">'+(x.status||"Packed")+'</span><br>👤 '+x.customerName+' ('+(x.phone||'')+')'+packBox+'<small>'+boy+rec+sig+'</small><div style="display:flex;gap:6px;margin-top:8px"><button type="button" onclick="printEmLabel(\''+id+'\')" style="flex:1;padding:7px;background:#0f172a;color:#fff">🖨️ Print Label</button><button type="button" onclick="quickAssign(\''+id+'\')" style="flex:1;padding:7px;background:#16a34a;color:#fff">🚚 Assign Ladka</button></div></div>';
  }).join("");
}

function appRet(i){
  var r=JSON.parse(localStorage.getItem("em_return_requests")||"[]"), a=getDeliveryBoys(), idx=document.getElementById("rb_"+i).value;
  if(idx==="") return alert("Ladka chunein!");
  var ag=a[idx], ret=r[i]; ret.status="Pickup Assigned"; ret.deliveryBoy=ag.name;
  localStorage.setItem("em_return_requests",JSON.stringify(r));
  var ph=ag.phone.replace(/\D/g,""); if(ph.length===10) ph="91"+ph;
  var appUrl=location.origin+"/Express-Mart-/delivery.html";
  window.open("https:" + "//" + "wa.me/" + ph + "?text=" + encodeURIComponent("Return Pickup: " + ret.id + "\nLink: " + appUrl), "_blank");
  loadAdminOrders(); alert("Return Approved & Assigned!");
}
