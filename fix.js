function goWa(){
  var txt = document.querySelector(".box p").innerText;
  var url = "whatsapp://send?phone=919278189704&text=" + encodeURIComponent(txt);
  window.location.href = url;
}
