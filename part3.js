function askPin(){document.getElementById("main").innerHTML="<div class='box'><h3>Admin Panel</h3><input type='password' id='pinIn' placeholder='PIN'><button class='btn btn-blue' onclick=\"if(document.getElementById('pinIn').value==='9278189704')showAdmin();else alert('Wrong PIN')\">Open</button></div>";}
function pickImg(el){
  TMP_IMGS=[];var f=el.files,b=document.getElementById("prvBox");b.innerHTML="";
  for(var k=0;k<Math.min(f.length,5);k++){(function(x){var r=new FileReader();r.onload=function(e){var im=new Image();im.onload=function(){var cv=document.createElement("canvas");cv.width=700;cv.height=700;cv.getContext("2d").drawImage(im,0,0,700,700);var d=cv.toDataURL("image/jpeg",0.8);TMP_IMGS.push(d);b.innerHTML+="<img src='"+d+"' style='width:50px;height:50px;margin-right:4px'>";};im.src=e.target.result;};r.readAsDataURL(x);})(f[k]);}
}
function showAdmin(){
  TMP_IMGS=[];var h="<div class='box'><h3>Add Product (Max 5 Photos)</h3><input type='file' accept='image/*' multiple onchange='pickImg(this)'><div id='prvBox' style='display:flex;margin-top:5px'></div><input id='pn' placeholder='Name'><select id='pc'>"+CATS.slice(1).map(function(x){return"<option>"+x+"</option>";}).join("")+"</select><input id='pp' type='number' placeholder='Price'><input id='pcol' placeholder='Colors'><input id='psiz' placeholder='Sizes'><button class='btn' onclick='addProd()'>Publish</button></div><div class='box'><h3>Products ("+DATA.length+")</h3>";
  for(var i=0;i<DATA.length;i++)h+="<div style='display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #eee'><span>"+DATA[i].n+"</span><button class='btn-red' onclick='DATA.splice("+i+",1);localStorage.setItem(\"em_d7\",JSON.stringify(DATA));showAdmin()'>Del</button></div>";
  document.getElementById("main").innerHTML=h+"</div>";
}
function addProd(){
  var n=document.getElementById("pn").value,p=document.getElementById("pp").value;if(!n||!p)return alert("Name & Price dalein");
  DATA.unshift({n:n,c:document.getElementById("pc").value,p:p,col:document.getElementById("pcol").value||"Standard",siz:document.getElementById("psiz").value||"Free Size",imgs:TMP_IMGS.length?TMP_IMGS:[DEF]});
  localStorage.setItem("em_d7",JSON.stringify(DATA));alert("Added!");showHome();
}
sync();showHome();
const BIZ_UPI="8858819704-1@okbizaxis",BIZ_MC="BCR2DN4T2CF6JM25";
function getCfg(){try{return JSON.parse(localStorage.getItem("em_disc_cfg"))||{active:true,title:"MEGA SALE",pct:40,code:"EXPRESS50"}}catch(e){return{active:true,title:"MEGA SALE",pct:40,code:"EXPRESS50"}}}
function drawQR(t){let c=document.createElement("canvas");c.width=90;c.height=90;let x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,90,90);x.fillStyle="#000";let s=0;for(let i=0;i<t.length;i++)s+=t.charCodeAt(i)*(i+1);for(let r=0;r<16;r++)for(let col=0;col<16;col++){let sq=(r<5&&col<5)||(r<5&&col>=11)||(r>=11&&col<5);let f=sq?(r%4===0||col%4===0||(r===2&&col===2)||(r===2&&col===13)||(r===13&&col===2)):((r*13+col*29+s)%3===0);if(f)x.fillRect(col*5+5,r*5+5,5,5)}return c.toDataURL()}
function openMyOrdersBox(){let o=JSON.parse(localStorage.getItem("em_orders")||"[]");document.getElementById("main").innerHTML='<div class="box"><h3 style="color:#2874f0">My Orders ('+o.length+')</h3>'+(o.length?o.map(x=>'<div style="border:1px solid #ddd;padding:10px;border-radius:6px;margin-top:8px;font-size:12px"><b>'+x.trackingId+'</b> • <span style="color:#2e7d32">'+(x.paymentMode||"COD")+'</span><br><b>Item:</b> '+x.item+'<br><b>Price:</b> Rs.'+x.total+' • <b>Address:</b> '+x.address+'</div>').join(""):'<p style="color:#666;margin-top:8px">Abhi koi order nahi hai.</p>')+'</div>'}
function openMyLabel(){let o=JSON.parse(localStorage.getItem("em_orders")||"[]");document.getElementById("main").innerHTML='<div class="box no-print"><h3 style="color:#2874f0">Shipping Label & Dispatch</h3><input id="tidIn" placeholder="Enter Tracking ID (EM-XXXXXX)"><button class="btn-blue" onclick="mkLbl(document.getElementById(\'tidIn\').value)">Generate E-Kart Label</button></div><div class="box no-print"><h3>Ready to Ship ('+o.length+')</h3>'+(o.length?o.map(x=>'<div style="border:1px solid #ddd;padding:8px;border-radius:6px;margin-top:6px;display:flex;justify-content:space-between;align-items:center"><div><b>'+x.trackingId+'</b><br><small>'+x.customerName+' • Rs.'+x.total+' ('+(x.paymentMode||"COD")+')</small></div><button class="btn-blue" style="width:auto;margin:0;padding:5px 10px" onclick="mkLbl(\''+x.trackingId+'\')">Print</button></div>').join(""):'<p style="color:#666;margin-top:6px">Abhi koi order nahi hai.</p>')+'</div><div id="lblOut"></div>'}
function mkLbl(id){id=(id||"").trim();if(!id)return alert("Tracking ID daalein!");let o=JSON.parse(localStorage.getItem("em_orders")||"[]").find(x=>x.trackingId===id)||{trackingId:id,customerName:"Customer",address:"Bansgaon, UP",item:"Express Mart Product",total:"299",paymentMode:"COD"};document.getElementById("lblOut").innerHTML='<div class="box" style="border:2px solid #000"><div style="display:flex;justify-content:space-between;border-bottom:2px solid #000;padding-bottom:6px"><div><b style="font-size:16px">EXPRESS MART</b><br><small>E-Kart 24Hr Logistics</small></div><div style="text-align:right"><b>'+(o.paymentMode||"COD")+' • Rs.'+o.total+'</b><br><small>AWB: '+id+'</small></div></div><div style="display:flex;justify-content:space-between;align-items:center;margin:10px 0"><div style="font-size:12px;line-height:1.5"><b>To:</b> '+o.customerName+'<br>'+o.address+'<br><b>Item:</b> '+o.item+'<br><b>Return:</b> Bansgaon, UP</div><img src="'+drawQR(id)+'" style="width:85px;height:85px"></div><button class="btn-green no-print" onclick="window.print()">Print Label</button></div>'}
function saveDisc(){localStorage.setItem("em_disc_cfg",JSON.stringify({active:document.getElementById("dcA").value==="true",title:document.getElementById("dcT").value,pct:Number(document.getElementById("dcP").value)||0,code:document.getElementById("dcC").value}));alert("Discount Saved!");showHome()}
setInterval(function(){let m=document.getElementById("main");if(!m)return;if(m.querySelector(".grid")&&!document.getElementById("emBanner")){let c=getCfg();if(c.active){let b=document.createElement("div");b.id="emBanner";b.style.cssText="background:linear-gradient(90deg,#ff512f,#dd2476);color:#fff;margin:10px 10px 0;padding:10px;border-radius:8px;display:flex;justify-content:space-between;align-items:center";b.innerHTML='<div><b>'+c.title+' ('+c.pct+'% OFF)</b><br><small>Code: '+c.code+'</small></div><button onclick="navigator.clipboard.writeText(\''+c.code+'\');alert(\'Copied!\')" style="background:#ffe500;color:#000;border:none;padding:5px 10px;border-radius:5px;font-weight:bold">Copy</button>';m.insertBefore(b,m.firstChild)}}if(m.innerText.indexOf("Add Product")!==-1&&!document.getElementById("emDisc")){let c=getCfg(),d=document.createElement("div");d.id="emDisc";d.className="box";d.style.border="2px solid #2e7d32";d.innerHTML='<h3 style="color:#2e7d32">Discount Control</h3><select id="dcA"><option value="true"'+(c.active?' selected':'')+'>Offer ON</option><option value="false"'+(!c.active?' selected':'')+'>Offer OFF</option></select><input id="dcT" value="'+c.title+'"><input id="dcP" type="number" value="'+c.pct+'"><input id="dcC" value="'+c.code+'"><button class="btn-green" onclick="saveDisc()">Save Discount</button>';m.insertBefore(d,m.firstChild)}let wa=Array.from(m.querySelectorAll("button")).find(b=>b.innerText&&b.innerText.indexOf("Send Order on WhatsApp")!==-1);if(wa&&!document.getElementById("emPay")){let amt=(m.innerText.match(/Rs\.?\s*(\d+)/i)||[0,"299"])[1],p=document.createElement("div");p.id="emPay";p.style.cssText="background:#f0f7ff;border:1px solid #bfdbfe;padding:10px;border-radius:8px;margin:8px 0";p.innerHTML='<b style="font-size:12px;color:#1e40af">Payment Mode Chunein:</b><select id="paySel" onchange="document.getElementById(\'upiBox\').style.display=this.value===\'UPI\'?\'block\':\'none\'"><option value="COD">Cash on Delivery (COD)</option><option value="UPI">Online UPI Payment</option></select><div id="upiBox" style="display:none;margin-top:8px"><a href="upi://pay?pa='+BIZ_UPI+'&pn=Express%20Mart&mc='+BIZ_MC+'&am='+amt+'&cu=INR" style="display:block;text-align:center;background:#2e7d32;color:#fff;padding:9px;border-radius:5px;text-decoration:none;font-weight:bold">Pay Rs.'+amt+' via UPI App</a></div>';wa.parentNode.insertBefore(p,wa)}},300);
document.addEventListener("click", function(e) {
  if (e.target && e.target.innerText && e.target.innerText.indexOf("Send Order on WhatsApp") !== -1) {
    var box = document.querySelector(".box");
    var txt = box ? box.innerText : "";
    var tid = (txt.match(/EM-\d+/) || ["EM-" + Math.floor(100000 + Math.random() * 900000)])[0];
    var item = (txt.match(/Item:\s*(.+)/) || [0, "Express Mart Item"])[1].trim();
    var det = (txt.match(/Details:\s*(.+)/) || [0, ""])[1].trim();
    var cust = (txt.match(/Customer:\s*([^\n]+)/) || [0, "Customer"])[1].trim();
    var addr = (txt.match(/Address:\s*([^\n]+)/) || [0, "Bansgaon, UP"])[1].trim();
    var amt = (item.match(/Rs\.?\s*(\d+)/i) || [0, "299"])[1];
    var mode = document.getElementById("paySel") ? document.getElementById("paySel").value : "COD";
    var list = JSON.parse(localStorage.getItem("em_orders") || "[]");
    if (!list.some(function(o) { return o.trackingId === tid; })) {
      list.unshift({ trackingId: tid, item: item + (det ? " (" + det + ")" : ""), customerName: cust, address: addr, total: amt, paymentMode: mode });
      localStorage.setItem("em_orders", JSON.stringify(list));
      localStorage.setItem("orders", JSON.stringify(list));
    }
  }
}, true);
function reqReturn(tid, type) {
  var reason = prompt(type + " ka karan likhein (jaise: Size chhota hai / Damage hai):");
  if (!reason) return;
  var list = JSON.parse(localStorage.getItem("em_orders") || "[]");
  for (var i = 0; i < list.length; i++) {
    if (list[i].trackingId === tid) { list[i].status = type + " Requested"; break; }
  }
  localStorage.setItem("em_orders", JSON.stringify(list));
  openMyOrdersBox();
  var msg = "Hello Express Mart,\nMujhe " + type + " chahiye.\nTracking ID: " + tid + "\nReason: " + reason;
  window.location.href = "whatsapp://send?phone=919278189704&text=" + encodeURIComponent(msg);
}

function openMyOrdersBox() {
  var o = JSON.parse(localStorage.getItem("em_orders") || "[]");
  var prods = (typeof DATA !== "undefined" && Array.isArray(DATA)) ? DATA : [];
  var html = o.length ? o.map(function(x) {
    var img = x.img || "";
    if (!img && prods.length) {
      var found = prods.find(function(p) { return x.item && x.item.indexOf(p.n) !== -1; });
      if (found && found.imgs && found.imgs[0]) img = found.imgs[0];
    }
    var imgTag = img ? '<img src="' + img + '" style="width:65px;height:65px;object-fit:cover;border-radius:6px;border:1px solid #ddd;flex-shrink:0">' : '';
    var st = x.status ? '<span style="background:#fff3cd;color:#856404;padding:2px 6px;border-radius:4px;font-size:10px;font-weight:bold">' + x.status + '</span>' : '<span style="color:#2e7d32;font-weight:bold">Confirmed</span>';
    return '<div style="border:1px solid #ddd;padding:10px;border-radius:8px;margin-top:10px;font-size:12px">' +
      '<div style="display:flex;gap:10px;align-items:center">' + imgTag +
      '<div style="flex:1"><b>' + x.trackingId + '</b> • ' + (x.paymentMode || "COD") + ' • ' + st + '<br>' +
      '<b>Item:</b> ' + x.item + '<br><b>Price:</b> Rs.' + x.total + '<br><b>Address:</b> ' + x.address + '</div></div>' +
      '<div style="display:flex;gap:8px;margin-top:8px;border-top:1px dashed #eee;padding-top:8px">' +
      '<button onclick="reqReturn(\'' + x.trackingId + '\',\'Return\')" style="flex:1;background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5;padding:6px;border-radius:5px;font-size:11px;font-weight:bold;cursor:pointer">↩️ Return</button>' +
      '<button onclick="reqReturn(\'' + x.trackingId + '\',\'Replacement\')" style="flex:1;background:#e0f2fe;color:#0369a1;border:1px solid #7dd3fc;padding:6px;border-radius:5px;font-size:11px;font-weight:bold;cursor:pointer">🔄 Replacement</button>' +
      '</div></div>';
  }).join("") : '<p style="color:#666;margin-top:8px">Abhi koi order nahi hai.</p>';
  document.getElementById("main").innerHTML = '<div class="box"><h3 style="color:#2874f0">My Orders (' + o.length + ')</h3>' + html + '</div>';
}

document.addEventListener("click", function(e) {
  if (e.target && e.target.innerText && e.target.innerText.indexOf("Send Order on WhatsApp") !== -1) {
    var box = document.querySelector(".box");
    var txt = box ? box.innerText : "";
    var tid = (txt.match(/EM-\d+/) || ["EM-" + Math.floor(100000 + Math.random() * 900000)])[0];
    var item = (txt.match(/Item:\s*(.+)/) || [0, "Express Mart Item"])[1].trim();
    var det = (txt.match(/Details:\s*(.+)/) || [0, ""])[1].trim();
    var cust = (txt.match(/Customer:\s*([^\n]+)/) || [0, "Customer"])[1].trim();
    var addr = (txt.match(/Address:\s*([^\n]+)/) || [0, "Bansgaon, UP"])[1].trim();
    var amt = (item.match(/Rs\.?\s*(\d+)/i) || [0, "299"])[1];
    var mode = document.getElementById("paySel") ? document.getElementById("paySel").value : "COD";
    var img = "";
    if (typeof DATA !== "undefined" && Array.isArray(DATA)) {
      var found = DATA.find(function(p) { return item.indexOf(p.n) !== -1; });
      if (found && found.imgs && found.imgs[0]) img = found.imgs[0];
    }
    var list = JSON.parse(localStorage.getItem("em_orders") || "[]");
    if (!list.some(function(o) { return o.trackingId === tid; })) {
      list.unshift({ trackingId: tid, item: item + (det ? " (" + det + ")" : ""), customerName: cust, address: addr, total: amt, paymentMode: mode, img: img });
      localStorage.setItem("em_orders", JSON.stringify(list));
      localStorage.setItem("orders", JSON.stringify(list));
    }
  }
}, true);
const BIZ_UPI="8858819704-1@okbizaxis",BIZ_MC="BCR2DN4T2CF6JM25";
function getCfg(){try{return JSON.parse(localStorage.getItem("em_disc_cfg"))||{active:true,title:"MEGA SALE",pct:40,code:"EXPRESS50"}}catch(e){return{active:true,title:"MEGA SALE",pct:40,code:"EXPRESS50"}}}
function drawQR(t){let c=document.createElement("canvas");c.width=90;c.height=90;let x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,90,90);x.fillStyle="#000";let s=0;for(let i=0;i<t.length;i++)s+=t.charCodeAt(i)*(i+1);for(let r=0;r<16;r++)for(let col=0;col<16;col++){let sq=(r<5&&col<5)||(r<5&&col>=11)||(r>=11&&col<5);let f=sq?(r%4===0||col%4===0||(r===2&&col===2)||(r===2&&col===13)||(r===13&&col===2)):((r*13+col*29+s)%3===0);if(f)x.fillRect(col*5+5,r*5+5,5,5)}return c.toDataURL()}
function saveDisc(){localStorage.setItem("em_disc_cfg",JSON.stringify({active:document.getElementById("dcA").value==="true",title:document.getElementById("dcT").value,pct:Number(document.getElementById("dcP").value)||0,code:document.getElementById("dcC").value}));alert("Discount Saved!");showHome()}

function reqReturn(tid, type) {
  var reason = prompt(type + " ka karan likhein (jaise: Size chhota hai / Damage hai):");
  if (!reason) return;
  var list = JSON.parse(localStorage.getItem("em_orders") || "[]");
  for (var i = 0; i < list.length; i++) {
    if (list[i].trackingId === tid) { list[i].status = type + " Requested"; list[i].reason = reason; break; }
  }
  localStorage.setItem("em_orders", JSON.stringify(list));
  openMyOrdersBox();
  var msg = "Hello Express Mart,\nMujhe " + type + " chahiye.\nTracking ID: " + tid + "\nReason: " + reason;
  window.location.href = "whatsapp://send?phone=919278189704&text=" + encodeURIComponent(msg);
}

function updateReqStatus(tid, newSt) {
  var list = JSON.parse(localStorage.getItem("em_orders") || "[]");
  for (var i = 0; i < list.length; i++) {
    if (list[i].trackingId === tid) { list[i].status = newSt; break; }
  }
  localStorage.setItem("em_orders", JSON.stringify(list));
  var old = document.getElementById("emAdminExtra");
  if (old) old.remove();
}

function openMyOrdersBox() {
  var o = JSON.parse(localStorage.getItem("em_orders") || "[]");
  var prods = (typeof DATA !== "undefined" && Array.isArray(DATA)) ? DATA : [];
  var html = o.length ? o.map(function(x) {
    var img = x.img || "";
    if (!img && prods.length) {
      var found = prods.find(function(p) { return x.item && x.item.indexOf(p.n) !== -1; });
      if (found && found.imgs && found.imgs[0]) img = found.imgs[0];
    }
    var imgTag = img ? '<img src="' + img + '" style="width:65px;height:65px;object-fit:cover;border-radius:6px;border:1px solid #ddd;flex-shrink:0">' : '';
    var st = x.status ? '<span style="background:#fff3cd;color:#856404;padding:2px 6px;border-radius:4px;font-size:10px;font-weight:bold">' + x.status + '</span>' : '<span style="color:#2e7d32;font-weight:bold">Confirmed</span>';
    return '<div style="border:1px solid #ddd;padding:10px;border-radius:8px;margin-top:10px;font-size:12px">' +
      '<div style="display:flex;gap:10px;align-items:center">' + imgTag +
      '<div style="flex:1"><b>' + x.trackingId + '</b> • ' + (x.paymentMode || "COD") + ' • ' + st + '<br>' +
      '<b>Item:</b> ' + x.item + '<br><b>Price:</b> Rs.' + x.total + '<br><b>Address:</b> ' + x.address + '</div></div>' +
      '<div style="display:flex;gap:8px;margin-top:8px;border-top:1px dashed #eee;padding-top:8px">' +
      '<button onclick="reqReturn(\'' + x.trackingId + '\',\'Return\')" style="flex:1;background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5;padding:6px;border-radius:5px;font-size:11px;font-weight:bold;cursor:pointer">↩️ Return</button>' +
      '<button onclick="reqReturn(\'' + x.trackingId + '\',\'Replacement\')" style="flex:1;background:#e0f2fe;color:#0369a1;border:1px solid #7dd3fc;padding:6px;border-radius:5px;font-size:11px;font-weight:bold;cursor:pointer">🔄 Replacement</button>' +
      '</div></div>';
  }).join("") : '<p style="color:#666;margin-top:8px">Abhi koi order nahi hai.</p>';
  document.getElementById("main").innerHTML = '<div class="box"><h3 style="color:#2874f0">My Orders (' + o.length + ')</h3>' + html + '</div>';
}

function getLabelSectionHTML() {
  var o = JSON.parse(localStorage.getItem("em_orders") || "[]");
  var list = o.length ? o.map(function(x) {
    return '<div style="border:1px solid #ddd;padding:8px;border-radius:6px;margin-top:6px;display:flex;justify-content:space-between;align-items:center">' +
      '<div><b>' + x.trackingId + '</b><br><small>' + x.customerName + ' • Rs.' + x.total + ' (' + (x.paymentMode || "COD") + ')</small></div>' +
      '<button class="btn-blue" style="width:auto;margin:0;padding:5px 10px" onclick="mkLbl(\'' + x.trackingId + '\')">Print</button></div>';
  }).join("") : '<p style="color:#666;font-size:12px;margin-top:6px">Abhi koi order nahi hai.</p>';
  return '<div class="box no-print" style="border:2px solid #2874f0"><h3 style="color:#2874f0">🚚 Shipping Label & Ready to Ship (' + o.length + ')</h3>' +
    '<input id="tidIn" placeholder="Enter Tracking ID (EM-XXXXXX)">' +
    '<button class="btn-blue" onclick="mkLbl(document.getElementById(\'tidIn\').value)">Generate E-Kart Label</button>' +
    list + '<div id="lblOut"></div></div>';
}

function openMyLabel() {
  document.getElementById("main").innerHTML = getLabelSectionHTML();
}

function mkLbl(id) {
  id = (id || "").trim();
  if (!id) return alert("Tracking ID daalein!");
  var o = JSON.parse(localStorage.getItem("em_orders") || "[]").find(function(x) { return x.trackingId === id; }) || { trackingId: id, customerName: "Customer", address: "Bansgaon, UP", item: "Express Mart Product", total: "299", paymentMode: "COD" };
  document.getElementById("lblOut").innerHTML = '<div style="border:2px solid #000;padding:10px;border-radius:6px;margin-top:10px;background:#fff"><div style="display:flex;justify-content:space-between;border-bottom:2px solid #000;padding-bottom:6px"><div><b style="font-size:16px">EXPRESS MART</b><br><small>E-Kart 24Hr Logistics</small></div><div style="text-align:right"><b>' + (o.paymentMode || "COD") + ' • Rs.' + o.total + '</b><br><small>AWB: ' + id + '</small></div></div><div style="display:flex;justify-content:space-between;align-items:center;margin:10px 0"><div style="font-size:12px;line-height:1.5"><b>To:</b> ' + o.customerName + '<br>' + o.address + '<br><b>Item:</b> ' + o.item + '<br><b>Return:</b> Bansgaon, UP</div><img src="' + drawQR(id) + '" style="width:85px;height:85px"></div><button class="btn-green no-print" onclick="window.print()">🖨️ Print Label</button></div>';
}

setInterval(function() {
  var m = document.getElementById("main");
  if (!m) return;
  if (m.querySelector(".grid") && !document.getElementById("emBanner")) {
    var c = getCfg();
    if (c.active) {
      var b = document.createElement("div"); b.id = "emBanner";
      b.style.cssText = "background:linear-gradient(90deg,#ff512f,#dd2476);color:#fff;margin:10px 10px 0;padding:10px;border-radius:8px;display:flex;justify-content:space-between;align-items:center";
      b.innerHTML = '<div><b>' + c.title + ' (' + c.pct + '% OFF)</b><br><small>Code: ' + c.code + '</small></div><button onclick="navigator.clipboard.writeText(\'' + c.code + '\');alert(\'Copied!\')" style="background:#ffe500;color:#000;border:none;padding:5px 10px;border-radius:5px;font-weight:bold">Copy</button>';
      m.insertBefore(b, m.firstChild);
    }
  }
  if (m.innerText.indexOf("Add Product") !== -1 && !document.getElementById("emAdminExtra")) {
    var c = getCfg(), orders = JSON.parse(localStorage.getItem("em_orders") || "[]");
    var reqs = orders.filter(function(x) { return x.status && x.status.indexOf("Requested") !== -1; });
    var reqHtml = reqs.length ? reqs.map(function(x) {
      return '<div style="border:1px solid #fca5a5;background:#fef2f2;padding:8px;border-radius:6px;margin-top:6px;font-size:12px"><b>' + x.trackingId + '</b> • <span style="color:#b91c1c">' + x.status + '</span><br><b>Customer:</b> ' + x.customerName + '<br><b>Reason:</b> ' + (x.reason || "N/A") + '<div style="display:flex;gap:6px;margin-top:6px"><button onclick="updateReqStatus(\'' + x.trackingId + '\',\'Approved\')" style="background:#2e7d32;color:#fff;border:none;padding:4px 8px;border-radius:4px;font-size:11px">✅ Approve</button><button onclick="updateReqStatus(\'' + x.trackingId + '\',\'Rejected\')" style="background:#ef4444;color:#fff;border:none;padding:4px 8px;border-radius:4px;font-size:11px">❌ Reject</button></div></div>';
    }).join("") : '<p style="color:#666;font-size:12px;margin-top:6px">Koi nayi Return/Replacement request nahi hai.</p>';

    var wrap = document.createElement("div"); wrap.id = "emAdminExtra";
    wrap.innerHTML = getLabelSectionHTML() +
      '<div class="box no-print" style="border:2px solid #ef4444"><h3 style="color:#b91c1c">↩️ Return & Replacement Requests (' + reqs.length + ')</h3>' + reqHtml + '</div>' +
      '<div class="box no-print" style="border:2px solid #2e7d32"><h3 style="color:#2e7d32">🎯 Discount Control</h3><select id="dcA"><option value="true"' + (c.active ? ' selected' : '') + '>Offer ON</option><option value="false"' + (!c.active ? ' selected' : '') + '>Offer OFF</option></select><input id="dcT" value="' + c.title + '"><input id="dcP" type="number" value="' + c.pct + '"><input id="dcC" value="' + c.code + '"><button class="btn-green" onclick="saveDisc()">Save Discount</button></div>';
    m.insertBefore(wrap, m.firstChild);
  }
  var wa = Array.from(m.querySelectorAll("button")).find(function(b) { return b.innerText && b.innerText.indexOf("Send Order on WhatsApp") !== -1; });
  if (wa && !document.getElementById("emPay")) {
    var amt = (m.innerText.match(/Rs\.?\s*(\d+)/i) || [0, "299"])[1], p = document.createElement("div"); p.id = "emPay";
    p.style.cssText = "background:#f0f7ff;border:1px solid #bfdbfe;padding:10px;border-radius:8px;margin:8px 0";
    p.innerHTML = '<b style="font-size:12px;color:#1e40af">Payment Mode Chunein:</b><select id="paySel" onchange="document.getElementById(\'upiBox\').style.display=this.value===\'UPI\'?\'block\':\'none\'"><option value="COD">Cash on Delivery (COD)</option><option value="UPI">Online UPI Payment</option></select><div id="upiBox" style="display:none;margin-top:8px"><a href="upi://pay?pa=' + BIZ_UPI + '&pn=Express%20Mart&mc=' + BIZ_MC + '&am=' + amt + '&cu=INR" style="display:block;text-align:center;background:#2e7d32;color:#fff;padding:9px;border-radius:5px;text-decoration:none;font-weight:bold">Pay Rs.' + amt + ' via UPI App</a></div>';
    wa.parentNode.insertBefore(p, wa);
  }
}, 300);

document.addEventListener("click", function(e) {
  if (e.target && e.target.innerText && e.target.innerText.indexOf("Send Order on WhatsApp") !== -1) {
    var box = document.querySelector(".box");
    var txt = box ? box.innerText : "";
    var tid = (txt.match(/EM-\d+/) || ["EM-" + Math.floor(100000 + Math.random() * 900000)])[0];
    var item = (txt.match(/Item:\s*(.+)/) || [0, "Express Mart Item"])[1].trim();
    var det = (txt.match(/Details:\s*(.+)/) || [0, ""])[1].trim();
    var cust = (txt.match(/Customer:\s*([^\n]+)/) || [0, "Customer"])[1].trim();
    var addr = (txt.match(/Address:\s*([^\n]+)/) || [0, "Bansgaon, UP"])[1].trim();
    var amt = (item.match(/Rs\.?\s*(\d+)/i) || [0, "299"])[1];
    var mode = document.getElementById("paySel") ? document.getElementById("paySel").value : "COD";
    var img = "";
    if (typeof DATA !== "undefined" && Array.isArray(DATA)) {
      var found = DATA.find(function(p) { return item.indexOf(p.n) !== -1; });
      if (found && found.imgs && found.imgs[0]) img = found.imgs[0];
    }
    var list = JSON.parse(localStorage.getItem("em_orders") || "[]");
    if (!list.some(function(o) { return o.trackingId === tid; })) {
      list.unshift({ trackingId: tid, item: item + (det ? " (" + det + ")" : ""), customerName: cust, address: addr, total: amt, paymentMode: mode, img: img });
      localStorage.setItem("em_orders", JSON.stringify(list));
      localStorage.setItem("orders", JSON.stringify(list));
    }
  }
}, true);
