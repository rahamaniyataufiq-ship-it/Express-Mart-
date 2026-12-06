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
function openLogin(){if(USER){if(confirm("Logout "+USER.n+"?")){USER=null;localStorage.removeItem("em_u7");sync();}return;}document.getElementById("loginModal").style.display="flex";}
function closeLogin(){document.getElementById("loginModal").style.display="none";}
function resetLogin(){document.getElementById("s1").style.display="block";document.getElementById("s2").style.display="none";}
function sendOtp(){
  var n=document.getElementById("uName").value.trim(),p=document.getElementById("uPhone").value.trim(),a=document.getElementById("uAddr").value.trim();
  if(!n||!a||p.length!==10||isNaN(p))return alert("Sahi Name, 10-digit Mobile aur Address dalein");
  OTP=Math.floor(100000+Math.random()*900000).toString();
  document.getElementById("s1").style.display="none";
  document.getElementById("s2").style.display="block";
  var b=document.getElementById("otpShow");if(b){b.style.display="block";b.innerText="Aapka OTP: "+OTP;}
}
function verifyOtp(){
  if(document.getElementById("otpIn").value.trim()!==OTP)return alert("Galat OTP!");
  USER={n:document.getElementById("uName").value.trim(),p:document.getElementById("uPhone").value.trim(),a:document.getElementById("uAddr").value.trim()};
  localStorage.setItem("em_u7",JSON.stringify(USER));sync();closeLogin();
  if(PIDX!==null){var x=PIDX;PIDX=null;buy(x);}
}
document.addEventListener("click",function(e){if(e.target&&e.target.innerText==="Send OTP")sendOtp();if(e.target&&e.target.innerText==="Verify & Continue")verifyOtp();});
