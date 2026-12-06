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
var CUR="All",TMP_IMGS=[],OTP="",PIDX=null;

function sync(){var u=document.getElementById("userArea");if(u)u.innerText=USER?USER.n.split(" ")[0]:"Login";}
function closeLogin(){var m=document.getElementById("emAuthBox");if(m)m.style.display="none";var old=document.getElementById("loginModal");if(old)old.style.display="none";}
function openLogin(){
  if(USER){if(confirm("Logout "+USER.n+"?")){USER=null;localStorage.removeItem("em_u7");sync();}return;}
  var m=document.getElementById("emAuthBox");
  if(!m){
    m=document.createElement("div");m.id="emAuthBox";
    m.style.cssText="position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:9999;display:flex;align-items:center;justify-content:center;padding:15px";
    document.body.appendChild(m);
  }
  m.innerHTML="<div style='background:#fff;width:100%;max-width:350px;padding:20px;border-radius:10px;text-align:center'><h3 style='color:#2874f0;margin-bottom:8px'>Express Mart Login</h3><div id='emS1'><input id='emN' placeholder='Full Name'><input id='emP' type='tel' maxlength='10' placeholder='10-Digit Mobile'><textarea id='emA' rows='2' placeholder='Delivery Address + Pincode'></textarea><button class='btn btn-blue' onclick='sendOtp()'>Send OTP</button></div><div id='emS2' style='display:none'><div id='emOtpTxt' style='background:#e0f2fe;color:#0369a1;padding:8px;border-radius:6px;font-weight:bold;margin:8px 0'></div><input id='emOtpIn' type='number' placeholder='Enter 6-Digit OTP'><button class='btn' onclick='verifyOtp()'>Verify & Login</button></div><button onclick='closeLogin()' style='background:none;border:none;color:#888;font-size:12px;margin-top:10px'>Close</button></div>";
  m.style.display="flex";
}
function sendOtp(){
  var n=document.getElementById("emN").value.trim(),p=document.getElementById("emP").value.trim(),a=document.getElementById("emA").value.trim();
  if(!n||!a||p.length!==10||isNaN(p))return alert("Sahi Name, 10-digit Mobile aur Address dalein");
  OTP=Math.floor(100000+Math.random()*900000).toString();
  document.getElementById("emS1").style.display="none";
  document.getElementById("emS2").style.display="block";
  document.getElementById("emOtpTxt").innerText="Aapka OTP: "+OTP;
}
function verifyOtp(){
  if(document.getElementById("emOtpIn").value.trim()!==OTP)return alert("Galat OTP!");
  USER={n:document.getElementById("emN").value.trim(),p:document.getElementById("emP").value.trim(),a:document.getElementById("emA").value.trim()};
  localStorage.setItem("em_u7",JSON.stringify(USER));sync();closeLogin();
  if(PIDX!==null){var x=PIDX;PIDX=null;buy(x);}
}
setInterval(function(){document.querySelectorAll(".nav button").forEach(function(b){if(b.innerText.indexOf("Print Label")!==-1)b.style.display="none";});},300);
