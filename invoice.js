// Mobile-Friendly Print Sticker Label & Working QR/Barcode (invoice.js)

(function() {
  // Purane broken image icons ko asli QR aur Barcode se badalna
  function fixLabelImages() {
    const main = document.getElementById("main");
    if (!main) return;
    const text = main.innerText || "";
    const match = text.match(/EM-\d+/);
    if (!match) return;
    const tid = match[0];

    const imgs = main.querySelectorAll("img");
    if (imgs.length >= 2) {
      // Pehli image: Vertical Barcode
      imgs[0].src = `https://metafloor.com{tid}&rotate=L&scale=2`;
      imgs[0].style.objectFit = "contain";
      // Dusri image: Square QR Code
      imgs[1].src = `https://qrserver.com{tid}`;
      imgs[1].style.objectFit = "contain";
    }
  }

  // Print Sticker Label button ko 100% working banana
  document.addEventListener("click", function(e) {
    const btn = e.target.closest("button");
    if (!btn) return;
    if (btn.innerText.includes("Print Sticker Label")) {
      e.preventDefault();
      e.stopImmediatePropagation();
      printOnlySticker();
    }
  }, true);

  function printOnlySticker() {
    const main = document.getElementById("main");
    if (!main) return;
    // Sticker wale box ko nikalna
    const stickerBox = main.querySelector("div");
    if (!stickerBox) {
      window.print();
      return;
    }

    // Print ke liye sirf sticker dikhane wala style lagana
    let printStyle = document.getElementById("em-print-style");
    if (!printStyle) {
      printStyle = document.createElement("style");
      printStyle.id = "em-print-style";
      printStyle.innerHTML = `
        @media print {
          body * { visibility: hidden !important; }
          #em-sticker-target, #em-sticker-target * { visibility: visible !important; }
          #em-sticker-target {
            position: fixed !important;
            left: 10px !important;
            top: 10px !important;
            width: 95% !important;
            max-width: 400px !important;
            background: #fff !important;
          }
        }
      `;
      document.head.appendChild(printStyle);
    }

    stickerBox.id = "em-sticker-target";
    setTimeout(() => {
      window.print();
    }, 200);
  }

  // Har bar screen badalne par QR/Barcode check karna
  setInterval(fixLabelImages, 800);
})();
