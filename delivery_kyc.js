var POTP = String(Math.floor(1000 + Math.random()*9000));
var KYC_IMGS = {selfie:"", adhF:"", adhB:""};

document.getElementById("pLock").innerHTML = '<div style="display:flex;gap:6px;margin-bottom:10px"><button id="tabLog" onclick="swAuth(1)" class="b-blue" style="flex:1">🔐 ड्यूटी लॉगिन</button><button id="tabKyc" onclick="swAuth(2)" style="flex:1;background:#e2e8f0;color:#0f172a">🪪 नई KYC ID बनाएं</button></div><div id="boxLog"><input id="lPhone" type="tel" maxlength="10" placeholder="रजिस्टर्ड मोबाइल नंबर (10 अंक) *"><input id="lPin" type="password" placeholder="Partner PIN (2734) *"><div style="background:#fef9c3;border:1px dashed #ca8a04;padding:8px;border-radius:6px;margin-top:8px;font-weight:bold;text-align:center">Screen Login OTP: <span style="font-size:18px">'+POTP+'</span></div><input id="lOtpIn" type="number" placeholder="ऊपर दिख रहा OTP डालें *"><button class="b-blue" onclick="pLogin()" style="width:100%;margin-top:10px">✅ ड्यूटी शुरू करें (Login)</button></div><div id="boxKyc" style="display:none"><small style="color:#dc2626;font-weight:bold">* 2 नंबर + 5 प्रूफ + आधार फोटो के बाद Admin Approval ज़रूरी है</small><input id="kName" placeholder="1. पूरा नाम (आधार के अनुसार) *"><input id="kPh1" type="tel" maxlength="10" placeholder="2A. खुद का मोबाइल नंबर (10 अंक) *"><input id="kPh2" type="tel" maxlength="10" placeholder="2B. घर/परिवार का दूसरा नंबर *"><input id="kVill" placeholder="3(i). गाँव / मोहल्ला *"><input id="kThana" placeholder="3(ii). पोस्ट और थाना *"><input id="kPin" value="273413"><input id="kGuar" placeholder="3(iv). गारंटर का नाम और रिश्ता *"><input id="kVeh" placeholder="3(v). गाड़ी नंबर *"><input id="kAdhLast" type="number" maxlength="4" placeholder="4. आधार के आखिरी 4 अंक *"><label class="kyc-lbl">📸 5A. लाइव सेल्फी *</label><input type="file" accept="image/*" capture="user" onchange="readKycImg(this,\'selfie\')"><label class="kyc-lbl">🪪 5B. आधार Front *</label><input type="file" accept="image/*" capture="environment" onchange="readKycImg(this,\'adhF\')"><label class="kyc-lbl">🪪 5C. आधार Back *</label><input type="file" accept="image/*" capture="environment" onchange="readKycImg(this,\'adhB\')"><button class="b-green" onclick="submitKyc()">📤 KYC प्रूफ Admin को भेजें</button></div>';

function swAuth(t){
  document.getElementById("boxLog").style.display = t===1?"block":"none";
  document.getElementById("boxKyc").style.display = t===2?"block":"none";
  document.getElementById("tabLog").className = t===1?"b-blue":"";
  document.getElementById("tabKyc").className = t===2?"b-blue":"";
}

function readKycImg(inp, key){
  if(!inp.files || !inp.files[0]) return;
  var r = new FileReader();
  r.onload = function(e){
    var im = new Image();
    im.onload = function(){
      var cv = document.createElement("canvas"); cv.width = 320; cv.height = 240;
      cv.getContext("2d").drawImage(im, 0, 0, 320, 240);
      KYC_IMGS[key] = cv.toDataURL("image/jpeg", 0.65);
    };
    im.src = e.target.result;
  };
  r.readAsDataURL(inp.files[0]);
}

function submitKyc(){
  var n=document.getElementById("kName").value.trim(), p1=document.getElementById("kPh1").value.trim(), p2=document.getElementById("kPh2").value.trim();
  var v=document.getElementById("kVill").value.trim(), th=document.getElementById("kThana").value.trim(), pin=document.getElementById("kPin").value.trim();
  var g=document.getElementById("kGuar").value.trim(), vh=document.getElementById("kVeh").value.trim(), al=document.getElementById("kAdhLast").value.trim();
  if(!n || p1.length<10 || p2.length<10 || p1===p2) return alert("Naam aur 2 alag-alag 10-digit number dalein!");
  if(!v || !th || !g || !vh || al.length!==4) return alert("5 Pata/Guarantor jankari aur Aadhaar ke aakhiri 4 ank dalein!");
  if(!KYC_IMGS.selfie || !KYC_IMGS.adhF || !KYC_IMGS.adhB) return alert("Selfie aur Aadhaar Front/Back teeno photo zaruri hain!");
  var boys = JSON.parse(localStorage.getItem("em_delivery_boys")||"[]");
  if(boys.some(function(b){ return b.phone===p1; })) return alert("Ye mobile number pahle se registered hai!");
  var pid = "EMP-" + p1.slice(-4);
  boys.push({partnerId:pid, name:n, phone:p1, altPhone:p2, village:v, thana:th, pincode:pin, guarantor:g, vehicle:vh, adhLast4:al, selfie:KYC_IMGS.selfie, adhF:KYC_IMGS.adhF, adhB:KYC_IMGS.adhB, approved:false});
  localStorage.setItem("em_delivery_boys", JSON.stringify(boys));
  alert("KYC Submit ho gayi! Partner ID: "+pid+"\nAdmin Approval ke baad Login karein."); swAuth(1);
}

function pLogin(){
  var ph=document.getElementById("lPhone").value.trim(), pin=document.getElementById("lPin").value.trim(), o=document.getElementById("lOtpIn").value.trim();
  if(ph.length<10) return alert("10-digit mobile number dalein!");
  if(pin!=="2734") return alert("Galat PIN! 2734 dalein");
  if(o!==POTP) return alert("Galat OTP! "+POTP+" dalein");
  var boys = JSON.parse(localStorage.getItem("em_delivery_boys")||"[]");
  var me = boys.find(function(b){ return String(b.phone).slice(-10)===ph.slice(-10); });
  if(!me) return alert("KYC ID nahi mili! Pahle 'Nayi KYC ID Banayein' par click karein.");
  if(!me.approved) return alert("⏳ Admin Approval Pending! Master Admin Panel se approve hone dein.");
  localStorage.setItem("fx_partner", JSON.stringify(me));
  if(typeof initPartner==="function") initPartner();
}
