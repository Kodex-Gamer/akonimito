const htmlCode = document.getElementById("htmlCode");
const cssCode = document.getElementById("cssCode");
const jsCode = document.getElementById("jsCode");
const previewFrame = document.getElementById("previewFrame");
const toast = document.getElementById("toast");

const templates = [
  {
    html: `<main>\n  <h1>Salam, dünya!</h1>\n  <p>Aşağıdakı düyməyə kliklə.</p>\n  <button id="hello">Salam de</button>\n</main>`,
    css: `* { box-sizing: border-box; }\nbody {\n  min-height: 100vh;\n  margin: 0;\n  display: grid;\n  place-items: center;\n  background: #f4f1e8;\n  color: #17171c;\n  font-family: Arial, sans-serif;\n  text-align: center;\n}\nbutton {\n  border: 3px solid #17171c;\n  border-radius: 8px;\n  padding: 12px 18px;\n  background: #ffd84d;\n  font-weight: bold;\n  cursor: pointer;\n}`,
    js: `document.getElementById("hello").addEventListener("click", () => {\n  document.querySelector("h1").textContent = "Salam, Akonimito!";\n});`
  }
];

function encodeShareData(data) {
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  let binary = "";
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeShareData(value) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - base64.length % 4) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

function buildDocument() {
  return `<!doctype html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>${cssCode.value}</style>
</head>
<body>
${htmlCode.value}
<script>${jsCode.value}<\/script>
</body>
</html>`;
}

function runCode() {
  previewFrame.srcdoc = buildDocument();
  localStorage.setItem("akonimito-code", JSON.stringify({
    html: htmlCode.value,
    css: cssCode.value,
    js: jsCode.value
  }));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2400);
}

function insertTemplate() {
  const template = templates[0];
  htmlCode.value = template.html;
  cssCode.value = template.css;
  jsCode.value = template.js;
  runCode();
  showToast("Şablon yükləndi");
}

function loadCode() {
  const hashMatch = location.hash.match(/^#code=(.+)$/);
  if (hashMatch) {
    try {
      const shared = decodeShareData(hashMatch[1]);
      htmlCode.value = shared.html || "";
      cssCode.value = shared.css || "";
      jsCode.value = shared.js || "";
      runCode();
      showToast("Paylaşılmış kod yükləndi");
      return;
    } catch {
      showToast("Paylaşım linki oxunmadı");
    }
  }

  const saved = localStorage.getItem("akonimito-code");
  if (saved) {
    try {
      const data = JSON.parse(saved);
      htmlCode.value = data.html || "";
      cssCode.value = data.css || "";
      jsCode.value = data.js || "";
    } catch {
      insertTemplate();
    }
  } else {
    insertTemplate();
  }
  runCode();
}

async function shareCode() {
  runCode();
  const payload = encodeShareData({
    html: htmlCode.value,
    css: cssCode.value,
    js: jsCode.value
  });
  history.replaceState(null, "", `${location.pathname}#code=${payload}`);
  const shareUrl = `${location.origin}${location.pathname}#code=${payload}`;

  try {
    await navigator.clipboard.writeText(shareUrl);
    showToast("Paylaşım linki kopyalandı");
  } catch {
    showToast("Link yaradıldı: ünvan çubuğundan kopyala");
  }
}

document.getElementById("runButton").addEventListener("click", () => {
  runCode();
  showToast("Kod icra edildi");
});
document.getElementById("templateButton").addEventListener("click", insertTemplate);
document.getElementById("shareButton").addEventListener("click", shareCode);

[htmlCode, cssCode, jsCode].forEach((editor) => {
  editor.addEventListener("keydown", (event) => {
    if (event.key === "Tab") {
      event.preventDefault();
      const start = editor.selectionStart;
      const end = editor.selectionEnd;
      editor.setRangeText("  ", start, end, "end");
    }
  });
  editor.addEventListener("input", () => {
    window.clearTimeout(editor.saveTimer);
    editor.saveTimer = window.setTimeout(runCode, 700);
  });
});

window.addEventListener("hashchange", loadCode);
loadCode();
