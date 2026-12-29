const $ = (s) => document.querySelector(s);
let lang = localStorage.getItem("javad-language") || "fa";
let filter = "all";
let items = [];

function setLang(value) {
  lang = value;
  localStorage.setItem("javad-language", value);
  document.documentElement.lang = value;
  document.documentElement.dir = value === "fa" ? "rtl" : "ltr";
  $("#lang").textContent = value === "fa" ? "EN" : "FA";
  document.querySelectorAll("[data-en]").forEach((el) => {
    const content = el.dataset[value];
    if (content !== undefined) el.innerHTML = content;
  });
}

$("#lang").onclick = () => setLang(lang === "fa" ? "en" : "fa");
$("#menu").onclick = () => $("#nav").classList.toggle("open");
document.querySelectorAll("#nav a").forEach((a) => a.onclick = () => $("#nav").classList.remove("open"));
$("#year").textContent = new Date().getFullYear();

function esc(value = "") {
  return String(value).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function sampleCards() {
  return `<article class="project sample"><div class="visual sample1"><small>FEATURED / 001</small><strong>CREATE<span>.</span></strong><em>YOUR NEXT WORLD STARTS HERE</em></div><div class="pinfo"><div><label>YOUR NEXT RELEASE</label><h3>پروژه بعدی تو</h3></div><b>↗</b></div><p>اولین بازی یا نمونه‌کارت را با افزودن اطلاعات در فایل projects.json منتشر کن.</p></article>
  <article class="project sample"><div class="visual sample2"><small>STUDY / 002</small><div class="sphere"></div><em>FORM · LIGHT · MOTION</em></div><div class="pinfo"><div><label>3D / CGI</label><h3>Visual Experiments</h3></div><b>↗</b></div><p>مدل‌سازی، رندر و تجربه‌های بصری.</p></article>
  <article class="project sample"><div class="visual sample3"><small>DEV / 003</small><code>if (idea) {<br>&nbsp; build();<br>&nbsp; iterate();<br>}</code><em>IDEA → PROTOTYPE → PLAY</em></div><div class="pinfo"><div><label>DEVELOPMENT</label><h3>Code & Systems</h3></div><b>↗</b></div><p>سیستم‌های گیم‌پلی، ابزارها و آزمایش‌ها.</p></article>`;
}

function render() {
  const data = items.filter((p) => p.published !== false && (filter === "all" || p.category === filter));
  const box = $("#projects");
  if (!data.length) {
    $("#empty").hidden = true;
    box.innerHTML = sampleCards();
    return;
  }
  $("#empty").hidden = false;
  box.innerHTML = data.map((p) => {
    const image = p.image
      ? `<img class="live-img" src="${esc(p.image)}" alt="${esc(p.title || "JAVAD project")}" loading="lazy">`
      : `<div class="live-placeholder">${esc(p.category || "PROJECT")}</div>`;
    const links = (p.downloads || []).map((f) =>
      `<a class="download" href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">↓ ${esc(f.label || (lang === "fa" ? "دانلود" : "DOWNLOAD"))}</a>`
    ).join("");
    return `<article class="project"><div class="visual">${image}<small>${esc(p.category || "PROJECT")} ${esc(p.version || "")}</small></div>
      <div class="pinfo"><div><label>${esc(p.tags || "")}</label><h3>${esc(lang === "fa" && p.titleFa ? p.titleFa : p.title || "Untitled")}</h3></div><b>↗</b></div>
      <p>${esc(lang === "fa" && p.descFa ? p.descFa : p.desc || "")}</p><div class="project-downloads">${links}</div></article>`;
  }).join("");
}

document.querySelector(".filters").onclick = (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  document.querySelectorAll(".filters button").forEach((el) => el.classList.remove("active"));
  button.classList.add("active");
  filter = button.dataset.filter;
  render();
};

async function start() {
  setLang(lang);
  try {
    const response = await fetch("projects.json", { cache: "no-store" });
    if (!response.ok) throw new Error("projects.json not found");
    const manifest = await response.json();
    items = Array.isArray(manifest) ? manifest : (manifest.projects || []);
  } catch (error) {
    console.warn("JAVAD project list could not be loaded:", error);
    items = [];
  }
  render();
}
start();
