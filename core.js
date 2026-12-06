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

function sync(){document.getElementById("userArea").innerText=USER?USER.n.split(" ")[0]:"Login";}
function openLogin(){
  if(USER){if(confirm("Logout "+USER.n+"?")){USER=null;localStorage.removeItem("em_u7");sync();}return;}
  document.getElementById("loginModal").style.display="flex";
}
function closeLogin(){document.getElementById("loginModal").style.display="none";}
function resetLogin(){document.getElementById("s1").style.display="block";document.getElementById("s2").style.display="none";}
function sendOtp(){
  var n=document.getElementById("uName").value.trim(),p=document.getElementById("uPhone").value.trim(),a=document.getElementById("uAddr").value.trim();
  if(!n||!a||p.length!==10)return alert("Sahi Name, 10-digit Mobile aur Address dalein");
  OTP=Math.floor(100000+Math.random()*900000).toString();
  document.getElementById("s1").style.display="none";document.getElementById("s2").style.display="block";
  var b=document.getElementById("otpShow");b.style.display="block";b.innerText="OTP: "+OTP;
}
function verifyOtp(){
  if(document.getElementById("otpIn").value.trim()!==OTP)return alert("Galat OTP");
  USER={n:document.getElementById("uName").value.trim(),p:document.getElementById("uPhone").value.trim(),a:document.getElementById("uAddr").value.trim()};
  localStorage.setItem("em_u7",JSON.stringify(USER));sync();closeLogin();
  if(PIDX!==null){var x=PIDX;PIDX=null;buy(x);}
}
function setZoom(s){
  ZSCALE=s;var m=document.getElementById("zMain");
  if(m){m.style.width=(s*100)+"%";m.style.maxWidth="none";m.style.maxHeight="none";}
}
function zoomImg(idx){
  ZSCALE=1;var it=DATA[idx],arr=it.imgs||[it.img||DEF];
  var z=document.getElementById("zBox");
  if(!z){
    z=document.createElement("div");z.id="zBox";
    z.style.cssText="position:fixed;inset:0;background:#000;z-index:9999;display:flex;flex-direction:column;justify-content:space-between;padding:12px";
    document.body.appendChild(z);
  }
  var th=arr.map(function(u){return"<img src='"+u+"' onclick=\"setZoom(1);document.getElementById('zMain').src='"+u+"'\" style='width:50px;height:50px;object-fit:cover;border-radius:6px;border:2px solid #fff;margin:0 4px'>"}).join("");
  z.innerHTML="<div style='display:flex;justify-content:space-between;align-items:center'><div style='display:flex;gap:8px'><button onclick='setZoom(ZSCALE===1?2.2:1)' style='background:#2874f0;color:#fff;border:none;padding:7px 12px;border-radius:6px;font-weight:bold'>Zoom + / -</button></div><button onclick=\"document.getElementById('zBox').style.display='none'\" style='background:#ef4444;color:#fff;border:none;padding:7px 14px;border-radius:6px;font-weight:bold'>Close X</button></div><div style='flex:1;overflow:auto;display:flex;align-items:center;justify-content:center;margin:8px 0'><img id='zMain' src='"+arr[0]+"' onclick='setZoom(ZSCALE===1?2.2:1)' style='width:100%;height:auto;border-radius:6px;transition:width 0.2s'></div><div style='text-align:center'><div style='color:#fff;font-size:13px;font-weight:bold;margin-bottom:8px'>"+it.n+" - Rs."+it.p+" (Tap photo to Zoom)</div><div style='display:flex;justify-content:center;overflow-x:auto'>"+th+"</div></div>";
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
  ORDERS.unshift({id:tid,item:it.n,p:it.p,st:"Order Placed"});
  localStorage.setItem("em_o7",JSON.stringify(ORDERS));
  var msg="TRACKING ID: "+tid+"\nCustomer: "+USER.n+"\nMobile: "+USER.p+"\nAddress: "+USER.a+"\nProduct: "+it.n+" (Rs."+it.p+")\n"+c+" | "+s;
  window.location.href="https://whatsapp.com"+encodeURIComponent(msg);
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
  var h="<div class='box'><h3>Add Product (Select up to 5 Photos)</h3><input type='file' accept='image/*' multiple onchange='pickImg(this)'><div id='prvBox' style='display:flex;margin-top:6px'></div><input id='pn' placeholder='Name'><select id='pc'>"+CATS.slice(1).map(function(x){return"<option>"+x+"</option>";}).join("")+"</select><input id='pp' type='number' placeholder='Price'><input id='pcol' placeholder='Colors'><input id='psiz' placeholder='Sizes'><button class='btn' onclick='addProd()'>Publish</button></div><div class='box'><h3>Products ("+DATA.length+")</h3>";
  for(var i=0;i<DATA.length;i++)h+="<div style='display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #eee'><span>"+DATA[i].n+"</span><button class='btn-red' onclick='DATA.splice("+i+",1);localStorage.setItem(\"em_d7\",JSON.stringify(DATA));showAdmin()'>Del</button></div>";
  document.getElementById("main").innerHTML=h+"</div>";
}
function addProd(){
  var n=document.getElementById("pn").value,p=document.getElementById("pp").value;
  if(!n||!p)return alert("Name & Price dalein");
  DATA.unshift({n:n,c:document.getElementById("pc").value,p:p,col:document.getElementById("pcol").value||"Standard",siz:document.getElementById("psiz").value||"Free Size",imgs:TMP_IMGS.length?TMP_IMGS:[DEF]});
  localStorage.setItem("em_d7",JSON.stringify(DATA));alert("Added!");showHome();
}
sync();showHome();
