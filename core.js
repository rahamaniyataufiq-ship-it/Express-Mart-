var CATS=["All","Mens Wear","Women's Wear","Shoe","Slippers","Sunglasses","Cosmetic","Bag","Lifestyle","Kitchen"];
var DEF="https://unsplash.com";
var DATA=JSON.parse(localStorage.getItem("em_d7"))||[
  {n:"Cotton Formal Shirt",c:"Mens Wear",p:449,col:"Navy,White,Black",siz:"S,M,L,XL",imgs:["https://unsplash.com"]},
  {n:"Floral Anarkali Kurti",c:"Women's Wear",p:549,col:"Pink,Yellow,Blue",siz:"S,M,L,XL",imgs:["https://unsplash.com"]},
  {n:"Running Sports Shoe",c:"Shoe",p:679,col:"Black,White,Red",siz:"6,7,8,9,10",imgs:["https://unsplash.com"]},
  {n:"Daily Comfort Slippers",c:"Slippers",p:249,col:"Black,Brown",siz:"6,7,8,9",imgs:["https://unsplash.com"]}
];
var ORDERS=JSON.parse(localStorage.getItem("em_o7"))||[];
var USER=JSON.parse(localStorage.getItem("em_u7"))||null;
var CUR="All",TMP_IMGS=[],OTP="",PIDX=null,ZSCALE=1;

function sync(){document.getElementById("userArea").innerText=USER?(USER.n.split(" ")[0]+" | Orders("+ORDERS.length+")"):"Login";}
function openLogin(){
  if(USER){showMyOrders();return;}
  resetLogin();
  document.getElementById("loginModal").style.display="flex";
}
function closeLogin(){document.getElementById("loginModal").style.display="none";}
function resetLogin(){
  document.getElementById("s1").style.display="block";
  document.getElementById("s2").style.display="none";
  document.getElementById("otpIn").value="";
}
function sendOtp(){
  var n=document.getElementById("uName").value.trim(),p=document.getElementById("uPhone").value.trim(),a=document.getElementById("uAddr").value.trim();
  if(!n)return alert("Kripya apna poora naam likhein");
  if(p.length!==10||isNaN(p))return alert("Sahi 10-digit Mobile Number dalein");
  if(!a)return alert("Delivery Address aur Pincode dalein");
  OTP=Math.floor(100000+Math.random()*900000).toString();
  document.getElementById("s1").style.display="none";
  document.getElementById("s2").style.display="block";
  document.getElementById("lSub").innerText="+91 "+p+" ke liye OTP taiyar hai";
  var b=document.getElementById("otpShow");
  b.style.display="block";
  b.innerText="Verification OTP: "+OTP;
}
function verifyOtp(){
  var code=document.getElementById("otpIn").value.trim();
  if(!code||code!==OTP)return alert("Galat OTP! Upar dikhaya gaya 6-digit OTP sahi dalein.");
  USER={n:document.getElementById("uName").value.trim(),p:document.getElementById("uPhone").value.trim(),a:document.getElementById("uAddr").value.trim()};
  localStorage.setItem("em_u7",JSON.stringify(USER));
  sync();closeLogin();
  if(PIDX!==null){var x=PIDX;PIDX=null;buy(x);}
}
function logoutUser(){
  if(confirm("Kya aap Logout karna chahte hain?")){USER=null;localStorage.removeItem("em_u7");sync();showHome();}
}
function setZoom(s){
  ZSCALE=s;var m=document.getElementById("zMain");
  if(m){m.style.width=(s*100)+"%";m.style.maxWidth="none";m.style.maxHeight="none";}
}
function zoomImg(idx){
  ZSCALE=1;var it=DATA[idx],arr=it.imgs||[it.img||DEF];
  var z=document.getElementById("zBox");
  if(!z){z=document.createElement("div");z.id="zBox";z.style.cssText="position:fixed;inset:0;background:#000;z-index:9999;display:flex;flex-direction:column;justify-content:space-between;padding:12px";document.body.appendChild(z);}
  var th=arr.map(function(u){return"<img src='"+u+"' onclick=\"setZoom(1);document.getElementById('zMain').src='"+u+"'\" style='width:50px;height:50px;object-fit:cover;border-radius:6px;border:2px solid #fff;margin:0 4px'>"}).join("");
  z.innerHTML="<div style='display:flex;justify-content:space-between;align-items:center'><button onclick='setZoom(ZSCALE===1?2.2:1)' style='background:#2874f0;color:#fff;border:none;padding:7px 12px;border-radius:6px;font-weight:bold'>Zoom + / -</button><button onclick=\"document.getElementById('zBox').style.display='none'\" style='background:#ef4444;color:#fff;border:none;padding:7px 14px;border-radius:6px;font-weight:bold'>Close X</button></div><div style='flex:1;overflow:auto;display:flex;align-items:center;justify-content:center;margin:8px 0'><img id='zMain' src='"+arr[0]+"' onclick='setZoom(ZSCALE===1?2.2:1)' style='width:100%;height:auto;border-radius:6px;transition:width 0.2s'></div><div style='text-align:center'><div style='color:#fff;font-size:13px;font-weight:bold;margin-bottom:8px'>"+it.n+" - Rs."+it.p+"</div><div style='display:flex;justify-content:center;overflow-x:auto'>"+th+"</div></div>";
  z.style.display="flex";
}
function showHome(){
  var s=(document.getElementById("q").value||"").toLowerCase();
  document.getElementById("cats").innerHTML=CATS.map(function(c){return"<button class='"+(CUR===c?"act":"")+"' onclick=\"CUR='"+c.replace("'","\\'")+"';showHome()\">"+c+"</button>";}).join("");
  var h="<div class='grid'>";
  for(var i=0;i<DATA.length;i++){
    var it=DATA[i],arr=it.imgs||[it.img||DEF];
    if(CUR!=="All"&&it.c!==CUR)continue;
    if(s&&it.n.toLowerCase().indexOf(s)===-1)continue;
    var thumbs=arr.length>1?"<div style='display:flex;gap:4px;margin-top:5px;overflow-x:auto'>"+arr.map(function(u){return"<img src='"+u+"' onclick=\"document.getElementById('mimg"+i+"').src='"+u+"'\" style='width:32px;height:32px;border-radius:4px;border:1px solid #2874f0;cursor:pointer'>"}).join("")+"</div>":"";
    h+="<div class='card'><div><img id='mimg"+i+"' src='"+arr[0]+"' onclick='zoomImg("+i+")' onerror=\"this.src='"+DEF+"'\" style='cursor:zoom-in'>"+thumbs+"<div style='font-size:10px;color:#2874f0;font-weight:bold;margin-top:4px'>"+it.c+"</div><div style='font-size:13px;font-weight:bold'>"+it.n+"</div><div style='font-size:14px;font-weight:bold'>Rs."+it.p+"</div><select id='c"+i+"'>"+it.col.split(",").map(function(x){return"<option>Color: "+x.trim()+"</option>";}).join("")+"</select><select id='s"+i+"'>"+it.siz.split(",").map(function(x){return"<option>Size: "+x.trim()+"</option>";}).join("")+"</select></div><button class='btn' onclick='buy("+i+")'>Order Now (COD)</button></div>";
  }
  document.getElementById("main").innerHTML=h+"</div>";
}
function buy(i){
  if(!USER){PIDX=i;openLogin();return;}
  var it=DATA[i],c=document.getElementById("c"+i).value,s=document.getElementById("s"+i).value;
  var tid="EM-"+Math.floor(100000+Math.random()*900000);
  var h="<div class='box' style='border:2px solid #2874f0'><h3 style='color:#2874f0;margin-bottom:8px'>Order Confirmation</h3>"+
    "<div style='background:#f8fafc;padding:10px;border-radius:6px;font-size:13px;line-height:1.6'>"+
    "<b>Tracking ID:</b> <span style='color:#16a34a'>"+tid+"</span><br>"+
    "<b>Product:</b> "+it.n+" (Rs."+it.p+")<br>"+
    "<b>Selection:</b> "+c+" | "+s+"<br>"+
    "<b>Customer:</b> "+USER.n+" ("+USER.p+")<br>"+
    "<b>Address:</b> "+USER.a+"<br>"+
    "<b>Payment:</b> Cash On Delivery (COD)</div>"+
    "<button class='btn' onclick=\"confirmFinalOrder('"+tid+"',"+i+",'"+c+"','"+s+"')\">Confirm Order & Send on WhatsApp</button>"+
    "<button onclick='showHome()' style='width:100%;background:none;border:none;color:#666;margin-top:8px;font-size:12px'>Cancel</button></div>";
  document.getElementById("main").innerHTML=h;
}
function confirmFinalOrder(tid,idx,c,s){
  var it=DATA[idx];
  ORDERS.unshift({id:tid,item:it.n,p:it.p,sel:c+", "+s,st:"Order Confirmed",dt:new Date().toLocaleDateString()});
  localStorage.setItem("em_o7",JSON.stringify(ORDERS));
  sync();
  var msg="ORDER CONFIRMED - EXPRESS MART\nTracking ID: "+tid+"\nCustomer: "+USER.n+"\nMobile: "+USER.p+"\nAddress: "+USER.a+"\nProduct: "+it.n+" (Rs."+it.p+")\n"+c+" | "+s+"\nPayment: COD";
  alert("Badhai ho! Aapka Order Confirm ho gaya.\nTracking ID: "+tid);
  showMyOrders();
  setTimeout(function(){window.location.href="https://whatsapp.com"+encodeURIComponent(msg);},600);
}
function showMyOrders(){
  var h="<div class='box'><div style='display:flex;justify-content:space-between;align-items:center'><h3>My Orders ("+ORDERS.length+")</h3><button class='btn-red' onclick='logoutUser()'>Logout</button></div>";
  if(!ORDERS.length)h+="<p style='font-size:13px;color:#666;margin-top:10px'>Abhi koi order nahi hai.</p>";
  for(var i=0;i<ORDERS.length;i++){
    var o=ORDERS[i];
    h+="<div style='border:1px solid #e2e8f0;border-radius:6px;padding:10px;margin-top:8px;font-size:13px'>"+
      "<b>Tracking ID: <span style='color:#2874f0'>"+o.id+"</span></b><br>"+
      o.item+" - <b>Rs."+o.p+"</b><br>"+
      "<span style='color:#16a34a;font-weight:bold'>Status: "+o.st+"</span> ("+o.dt+")</div>";
  }
  document.getElementById("main").innerHTML=h+"</div>";
}
function askPin(){
  document.getElementById("main").innerHTML="<div class='box'><h3>Admin Panel</h3><input type='password' id='pinIn' placeholder='PIN'><button class='btn btn-blue' onclick=\"if(document.getElementById('pinIn').value==='9278189704')showAdmin();else alert('Wrong PIN')\">Open</button></div>";
}
function pickImg(el){
  TMP_IMGS=[];var files=el.files;if(!files.length)return;
  var pBox=document.getElementById("prvBox");pBox.innerHTML="";
  for(var k=0;k<Math.min(files.length,5);k++){
    (function(f){
      var r=new FileReader();r.onload=function(e){var im=new Image();im.onload=function(){var cv=document.createElement("canvas");cv.width=800;cv.height=800;cv.getContext("2d").drawImage(im,0,0,800,800);var d=cv.toDataURL("image/jpeg",0.8);TMP_IMGS.push(d);pBox.innerHTML+="<img src='"+d+"' style='width:55px;height:55px;object-fit:cover;border-radius:5px;margin-right:5px'>";};im.src=e.target.result;};r.readAsDataURL(f);
    })(files[k]);
  }
}
function showAdmin(){
  TMP_IMGS=[];
function sendOtp(){
  var n=document.getElementById("uName").value.trim(),p=document.getElementById("uPhone").value.trim(),a=document.getElementById("uAddr").value.trim();
  if(!n||!a||p.length!==10||isNaN(p))return alert("Sahi Name, 10-digit Mobile aur Address dalein");
  OTP=Math.floor(100000+Math.random()*900000).toString();
  document.getElementById("s1").style.display="none";
  document.getElementById("s2").style.display="block";
  var b=document.getElementById("otpShow");if(b){b.style.display="block";b.innerText="Aapka OTP: "+OTP;}
}
  
