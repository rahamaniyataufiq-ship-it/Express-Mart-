var scanMode = "", verifyTargetId = "", signedMap = {}, callLog = {};

document.getElementById("pBody").innerHTML = '<div class="box"><h4 style="margin-bottom:6px">📷 पैकेट Scan & Pickup / Assign</h4><div id="qrReader" style="width:100%;display:none;margin-bottom:8px"></div><input id="pickId" placeholder="Tracking ID स्कैन करें या लिखें (EM-123456)"><div style="display:flex;gap:8px;margin-top:8px"><button class="b-dark" onclick="startCam(\'pick\')" style="flex:1">📷 Scan करें</button><button class="b-blue" onclick="pickupPkt()" style="flex:1">📦 +Pickup / Assign</button></div></div><div class="box"><div style="display:flex;justify-content:space-between;align-items:center"><h4>📋 मेरे लाइव पैकेट्स (Live Tracking)</h4><button onclick="loadPkts()" style="background:#f1f5f9;border:1px solid #cbd5e1;padding:5px 10px;font-size:12px">🔄 Refresh</button></div><div id="pktList"></div></div>';

function initPartner(){
  var p = JSON.parse(localStorage.getItem("fx_partner")||"null"); if(!p) return;
  document.getElementById("pLock").style.display="none";
  document.getElementById("pBody").style.display="block";
  document.getElementById("outBtn").style.display="block";
  document.getElementById("hdrSub").innerText = "🪪 " + (p.partnerId||"EMP") + " • " + p.name;
  loadPkts();
}

function startCam(mode, targetId){
  scanMode = mode; verifyTargetId = targetId || "";
  var el = document.getElementById("qrReader"); el.style.display = "block";
  el.innerHTML = '<video id="camVid" autoplay playsinline style="width:100%;max-height:220px;background:#000;border-radius:8px"></video><div style="display:flex;gap:6px;margin-top:6px"><input id="camManIn" placeholder="'+(targetId?'Verify ID: '+targetId:'Scan na ho to ID likhein')+'" style="margin:0"><button type="button" class="b-green" style="width:auto;margin:0;padding:0 14px" onclick="confirmCamIn()">OK</button><button type="button" class="b-red" style="margin:0;padding:0 12px" onclick="stopCam()">X</button></div>';
  el.scrollIntoView({behavior:"smooth"});
  if(navigator.mediaDevices && navigator.mediaDevices.getUserMedia){
    navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}}).then(function(st){
      window._camStream = st; var v = document.getElementById("camVid"); if(v) v.srcObject = st;
      if("BarcodeDetector" in window){
        var bd = new BarcodeDetector();
        window._camTmr = setInterval(function(){
          if(!v || v.readyState<2) return;
          bd.detect(v).then(function(codes){ if(codes.length){ document.getElementById("camManIn").value = codes[0].rawValue; confirmCamIn(); } }).catch(function(){});
        }, 600);
      }
    }).catch(function(){ alert("Camera allow karein ya niche box me ID likh kar OK dabayein."); });
  }
}

function stopCam(){
  if(window._camTmr) clearInterval(window._camTmr);
  if(window._camStream) window._camStream.getTracks().forEach(function(t){ t.stop(); });
  var el = document.getElementById("qrReader"); if(el){ el.style.display="none"; el.innerHTML=""; }
}

function confirmCamIn(){
  var val = (document.getElementById("camManIn").value||"").trim().toUpperCase();
  if(!val) return alert("Tracking ID dalein!");
  stopCam();
  if(scanMode==="pick"){ document.getElementById("pickId").value = val; pickupPkt(); }
  else if(scanMode==="verify"){ if(val.indexOf(verifyTargetId)!==-1) advanceStep(verifyTargetId, 3); else alert("Galat Packet! Sahi ID ("+verifyTargetId+") dalein."); }
}

function pickupPkt(){
  var p = JSON.parse(localStorage.getItem("fx_partner")||"null"), id = document.getElementById("pickId").value.trim().toUpperCase();
  if(!id) return alert("Tracking ID dalein!");
  var ords = JSON.parse(localStorage.getItem("em_orders")||"[]"), o = ords.find(function(x){ return (x.trackingId||x.id)===id; });
  if(!o) return alert("Ye Tracking ID Admin Panel me nahi mili!");
  o.status = "Out for Delivery"; o.delStep = 1; o.deliveryBoy = p.name; o.deliveryPhone = p.phone; o.partnerId = p.partnerId||"";
  localStorage.setItem("em_orders", JSON.stringify(ords)); document.getElementById("pickId").value = ""; loadPkts(); alert("Packet Pickup & Assign ho gaya!");
}

function advanceStep(id, nextStep){
  var ords = JSON.parse(localStorage.getItem("em_orders")||"[]"), o = ords.find(function(x){ return (x.trackingId||x.id)===id; }); if(!o) return;
  o.delStep = nextStep;
  if(nextStep===2) o.status = "Reached Location (Step 2/4)";
  if(nextStep===3) o.status = "Packet Scanned (Step 3/4)";
  if(nextStep===4) o.status = "Customer Contacted (Step 4/4)";
  localStorage.setItem("em_orders", JSON.stringify(ords)); loadPkts();
}

function confirmReceiver(id){
  var rel = document.getElementById("rel_"+id).value, rname = document.getElementById("rname_"+id).value.trim();
  if(rel!=="Self" && !rname) return alert(rel + " ka naam likhna zaruri hai!");
  var ords = JSON.parse(localStorage.getItem("em_orders")||"[]"), o = ords.find(function(x){ return (x.trackingId||x.id)===id; }); if(!o) return;
  o.receiverInfo = rel==="Self" ? "Self (Customer)" : (rel + " (" + rname + ")");
  o.receiverTime = new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', second:'2-digit'});
  localStorage.setItem("em_orders", JSON.stringify(ords)); loadPkts();
}
function initSigPads(){
  document.querySelectorAll(".sig-pad").forEach(function(cv){
    var id = cv.getAttribute("data-id"), ctx = cv.getContext("2d"), draw = false, strokes = 0;
    ctx.lineWidth = 2.5; ctx.strokeStyle = "#0f172a"; ctx.lineCap = "round";
    function pos(e){ var r = cv.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return {x:(t.clientX-r.left)*(cv.width/r.width), y:(t.clientY-r.top)*(cv.height/r.height)}; }
    cv.onmousedown = cv.ontouchstart = function(e){ draw=true; var p=pos(e); ctx.beginPath(); ctx.moveTo(p.x,p.y); e.preventDefault(); };
    cv.onmousemove = cv.ontouchmove = function(e){ if(!draw) return; var p=pos(e); ctx.lineTo(p.x,p.y); ctx.stroke(); strokes++; if(strokes>12){ signedMap[id]=true; var b=document.getElementById("delBtn_"+id); if(b){b.disabled=false;b.style.opacity="1";} } e.preventDefault(); };
    cv.onmouseup = cv.ontouchend = function(){ draw=false; };
  });
}

function clearSig(id){ var cv = document.getElementById("sig_"+id); if(cv){ cv.getContext("2d").clearRect(0,0,cv.width,cv.height); signedMap[id]=false; var b=document.getElementById("delBtn_"+id); if(b){b.disabled=true;b.style.opacity="0.45";} } }

function loadPkts(){
  var p = JSON.parse(localStorage.getItem("fx_partner")||"null"); if(!p) return;
  var ords = JSON.parse(localStorage.getItem("em_orders")||"[]");
  var myPkts = ords.filter(function(x){ return (x.status!=="Packed") && (!x.deliveryPhone || String(x.deliveryPhone).slice(-10)===String(p.phone).slice(-10)); });
  var codCash = 0, delCnt = 0;
  myPkts.forEach(function(x){ if(x.status==="Delivered"){ delCnt++; if(!x.cashSettled && String(x.payMode||x.paymentMode||"").toUpperCase()!=="PREPAID") codCash += Number(x.total||x.amount||0); } });
  document.getElementById("cashTxt").innerText = "Pending COD Cash: ₹" + codCash + " (" + delCnt + " Del)";
  document.getElementById("pktList").innerHTML = myPkts.length ? myPkts.map(function(x){
    var id = x.trackingId || x.id, amt = x.total || x.amount || 0, isPre = String(x.payMode||x.paymentMode||"").toUpperCase()==="PREPAID";
    var closed = (x.status==="Delivered" || String(x.status||"").indexOf("Cancelled")!==-1), step = Number(x.delStep||1);
    var cNum = String(x.phone||x.customerPhone||x.customerName||"").replace(/\D/g,"").slice(-10);
    var cName = String(x.customerName||x.customer||"Customer").replace(/\(.*?\)/g,"").trim(), stepHtml = "";
    if(!closed){
      if(step===1) stepHtml = '<button class="b-blue" style="width:100%;margin-top:8px" onclick="advanceStep(\''+id+'\',2)">📍 Step 1/4: कस्टमर लोकेशन पर पहुँचे</button>';
      else if(step===2) stepHtml = '<button class="b-dark" style="width:100%;margin-top:8px" onclick="startCam(\'verify\',\''+id+'\')">📷 Step 2/4: पैकेट स्कैन करके वेरिफाई करें</button>';
      else if(step===3) stepHtml = '<button class="b-blue" style="width:100%;margin-top:8px" onclick="advanceStep(\''+id+'\',4)">📞 Step 3/4: कस्टमर से बात/OTP कन्फर्म</button>';
      else if(!x.receiverInfo) stepHtml = '<div style="margin-top:8px;background:#fefce8;border:1px solid #fde047;padding:8px;border-radius:8px"><b>👤 Step 4A: पैकेट किसने लिया चुनें *</b><select id="rel_'+id+'" onchange="document.getElementById(\'rname_'+id+'\').style.display=this.value===\'Self\'?\'none\':\'block\'"><option value="Self">Self (खुद कस्टमर)</option><option value="Parents">Parents (माता-पिता)</option><option value="Guard">Guard (गार्ड)</option><option value="Friend">Friend / Neighbour (दोस्त/पड़ोसी)</option></select><input id="rname_'+id+'" placeholder="लेने वाले का नाम लिखें *" style="display:none"><button class="b-blue" style="width:100%;margin-top:8px" onclick="confirmReceiver(\''+id+'\')">⏱️ Receiver Confirm करें (Signature खोलें)</button></div>';
      else stepHtml = '<div style="margin-top:8px;background:#eff6ff;padding:8px;border-radius:8px"><small style="color:#166534">✅ Receiver: <b>'+x.receiverInfo+'</b> ('+x.receiverTime+')</small><br><b>✍️ Step 4B: नीचे Signature करें *</b><button type="button" onclick="clearSig(\''+id+'\')" style="float:right;padding:2px 8px;background:#e2e8f0;font-size:11px">Clear</button><canvas id="sig_'+id+'" data-id="'+id+'" class="sig-pad" width="300" height="110"></canvas><button id="delBtn_'+id+'" disabled style="opacity:.45" class="b-green" onclick="markDel(\''+id+'\','+isPre+',\''+(x.otp||'')+'\',\''+cNum+'\','+amt+')">✅ Final Deliver करें (₹'+amt+')</button></div>';
    }
    return '<div class="card"><div style="display:flex;justify-content:space-between;align-items:center"><b>🆔 '+id+'</b><div><span class="badge" style="margin-right:5px">'+(isPre?'PREPAID (OTP)':'COD ₹'+amt)+'</span>'+(closed?'':'<button type="button" onclick="cancelByCust(\''+id+'\',\''+cNum+'\')" style="background:#fee2e2;color:#dc2626;border:1px solid #fca5a5;padding:3px 7px;border-radius:6px;font-size:11px">❌ Cancel</button>')+'</div></div>👤 '+cName+'<br>📍 '+(x.address||'Kauriram (273413)')+'<br>🚚 Live: <b>'+x.status+'</b><div class="step-bar"><div class="st-dot '+(step>=1?'st-on':'')+'"></div><div class="st-dot '+(step>=2?'st-on':'')+'"></div><div class="st-dot '+(step>=3?'st-on':'')+'"></div><div class="st-dot '+(x.status==="Delivered"?'st-on':'')+'"></div></div>'+(closed?'':'<a href="tel:'+cNum+'" onclick="callLog[\''+id+'\']=Date.now()" class="call-btn b-blue" style="width:100%;margin-top:4px">📞 Call Customer ('+cNum+')</a>'+stepHtml+'<button class="b-orange" style="width:100%;margin-top:8px" onclick="markAct(\''+id+'\',\''+cNum+'\',\'Rescheduled (No Response)\')">📵 No Response</button>')+'</div>';
  }).join("") : "<p style='color:#64748b;margin-top:8px'>Abhi koi live packet nahi hai.</p>";
  setTimeout(initSigPads, 50);
}

function markDel(id, isPre, otp, cPhone, amt){
  if(!signedMap[id]) return alert("Pahle Signature karein!");
  if(isPre){ var u = prompt("Prepaid Order hai! Customer ka 4-digit OTP dalein:"); if(u !== otp) return alert("Galat OTP!"); }
  var cv = document.getElementById("sig_"+id), sigImg = "";
  try{ if(cv) sigImg = cv.toDataURL("image/jpeg", 0.3); }catch(e){}
  var ords = JSON.parse(localStorage.getItem("em_orders")||"[]"), o = ords.find(function(x){ return (x.trackingId||x.id)===id; });
  if(o){ o.status="Delivered"; o.delStep=4; o.agentSign=sigImg; o.deliveredAt=Date.now(); o.delTime=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}); }
  try{ localStorage.setItem("em_orders", JSON.stringify(ords)); }
  catch(e){ if(o) o.agentSign=""; localStorage.setItem("em_orders", JSON.stringify(ords)); }
  loadPkts();
  alert("✅ Order " + id + " (Rs." + amt + ") Delivered!");
  if(cPhone && cPhone.length===10) window.open("https:" + "//" + "wa.me/91" + cPhone + "?text=" + encodeURIComponent("Express Mart: Aapka order (" + id + ") Rs." + amt + " Delivered ho gaya hai! Received by: " + ((o&&o.receiverInfo)||"Self")), "_blank");
}

function cancelByCust(id, cPhone){
  if(!callLog[id]) return alert("Pahle 'Call Customer' button dabakar call karein!");
  var rsn = prompt("Customer ne kyon cancel karwaya?", "Customer Refused"); if(rsn === null) return;
  var ords = JSON.parse(localStorage.getItem("em_orders")||"[]"), o = ords.find(function(x){ return (x.trackingId||x.id)===id; });
  if(o) o.status = "Cancelled (" + (rsn||"By Customer") + ")";
  localStorage.setItem("em_orders", JSON.stringify(ords));
  if(cPhone.length===10) window.open("https:" + "//" + "wa.me/91" + cPhone + "?text=" + encodeURIComponent("Express Mart: Aapke anurodh par order (" + id + ") Cancel kar diya gaya hai. Karan: " + (rsn||"Customer Refused")), "_blank");
  loadPkts();
}

function markAct(id, cPhone, st){
  if(!callLog[id]) return alert("Pahle 'Call Customer' button dabakar call karein!");
  var ords = JSON.parse(localStorage.getItem("em_orders")||"[]"), o = ords.find(function(x){ return (x.trackingId||x.id)===id; }); if(o) o.status=st;
  localStorage.setItem("em_orders", JSON.stringify(ords));
  if(cPhone.length===10) window.open("https:" + "//" + "wa.me/91" + cPhone + "?text=" + encodeURIComponent("Express Mart: Order (" + id + ") update - " + st), "_blank");
  loadPkts();
}

function makeQr(txt){
  var c="", s=21, seed=0; for(var i=0;i<txt.length;i++) seed+=txt.charCodeAt(i)*(i+1);
  for(var r=0;r<s;r++) for(var j=0;j<s;j++){ var sq=(r<7&&j<7)||(r<7&&j>=14)||(r>=14&&j<7); var fill=sq?(r%6===0||j%6===0||(r>=2&&r<=4&&j>=2&&j<=4)||(r>=16&&r<=18&&j>=2&&j<=4)||(r>=2&&r<=4&&j>=16&&j<=18)):((r*17+j*31+seed)%3===0); if(fill) c+='<rect x="'+(j*5+5)+'" y="'+(r*5+5)+'" width="5" height="5" fill="#000"/>'; }
  return '<svg width="140" height="140" viewBox="0 0 115 115" style="margin:6px auto;display:block"><rect width="115" height="115" fill="#fff"/>'+c+'</svg>';
}

function openQrModal(){
  var p = JSON.parse(localStorage.getItem("fx_partner")||"null");
  if(!p) return alert("Pahle Login karein!");
  var code = "EM-" + String(p.phone).slice(-4);
  window._rCode = code;
  window._rLink = location.origin + "/Express-Mart-/index.html?ref=" + code;
  var orders = JSON.parse(localStorage.getItem("em_orders")||"[]"), uPh = {};
  orders.forEach(function(o){
    if(String(o.refCode||"").toUpperCase()===code && o.phone) uPh[o.phone]=true;
  });
  var cnt = Object.keys(uPh).length;
  var m = document.getElementById("qrModal");
  var html = '<div style="background:#fff;border-radius:16px;padding:16px;width:100%;max-width:340px;text-align:center">';
  html += '<div style="background:#2563eb;color:#fff;padding:12px;border-radius:10px"><b>Express Mart</b><br><small>Official Shopping App • ₹10 Per Customer</small></div>';
  html += '<div style="background:#dcfce7;color:#166534;padding:8px;border-radius:8px;margin-top:10px;font-weight:bold;font-size:13px">कुल नए ग्राहक: '+cnt+' | आपकी ₹10 कमाई: ₹'+(cnt*10)+'</div>';
  html += '<div style="border:2px dashed #3b82f6;border-radius:12px;padding:10px;margin:12px auto;width:190px">'+makeQr(window._rLink)+'<b style="color:#1e3a8a">'+code+'</b></div>';
  html += '<div style="font-size:13px"><b>Partner: '+p.name+' ('+(p.partnerId||code)+')</b><br><small style="color:#64748b">Customer ke phone se Express Mart QR scan karwayein</small></div>';
  html += '<div style="display:flex;gap:8px;margin-top:12px"><button onclick="shareRef()" class="b-green" style="margin:0;flex:1">💬 WhatsApp Link</button>';
  html += '<button onclick="document.getElementById(\'qrModal\').style.display=\'none\'" style="margin:0;flex:1;background:#ef4444;color:#fff">Close</button></div></div>';
  m.innerHTML = html;
  m.style.display = "flex";
}

function shareRef(){
  var msg = "Express Mart (273413) se ghar baithe saman mangayein! Pehle order par 30% chhoot + 3 saman par Rs.9 chini! Code: " + window._rCode + " Link: " + window._rLink;
  window.open("https:" + "//" + "wa.me/?text=" + encodeURIComponent(msg), "_blank");
}

initPartner();

