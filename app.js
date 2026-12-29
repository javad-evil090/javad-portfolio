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
  // No placeholder cards: keep the portfolio clean until real projects are published.
  return "";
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


// Blender gallery: automatically lists supported image files in the public GitHub folder.
const GALLERY_API = "https://api.github.com/repos/javad-evil090/javad-portfolio/contents/assets/blender-renders?ref=main";
const gallery = document.getElementById("blenderGallery");
const galleryStatus = document.getElementById("renderStatus");
const lightbox = document.getElementById("renderLightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxCaption = document.getElementById("lightboxCaption");
const imageExtensions = /\.(jpe?g|png|webp|gif|avif)$/i;

function openRender(src, name) {
  lightboxImage.src = src;
  lightboxImage.alt = name;
  lightboxCaption.textContent = name;
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
}
function closeRender() {
  lightbox.hidden = true;
  lightboxImage.removeAttribute("src");
  document.body.style.overflow = "";
}
document.getElementById("renderClose")?.addEventListener("click", closeRender);
lightbox?.addEventListener("click", (event) => { if (event.target === lightbox) closeRender(); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape" && lightbox && !lightbox.hidden) closeRender(); });

async function loadBlenderRenders() {
  if (!gallery || !galleryStatus) return;
  try {
    const response = await fetch(GALLERY_API, { headers: { "Accept": "application/vnd.github+json" } });
    if (!response.ok) throw new Error("GitHub folder unavailable");
    const files = await response.json();
    const images = files.filter((file) => file.type === "file" && imageExtensions.test(file.name))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    if (!images.length) {
      galleryStatus.textContent = "هنوز رندری اضافه نشده؛ عکس‌ها را داخل پوشه assets/blender-renders آپلود کن.";
      return;
    }
    galleryStatus.textContent = `${images.length} رندر Blender`;
    gallery.innerHTML = images.map((file, index) => {
      const safeName = file.name.replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
      const src = file.download_url;
      return `<button class="render-card" type="button" data-render-index="${index}" aria-label="نمایش ${safeName}"><img src="${src}" alt="${safeName}" loading="lazy"><span>${safeName}</span></button>`;
    }).join("");
    gallery.querySelectorAll(".render-card").forEach((card, index) => {
      card.addEventListener("click", () => openRender(images[index].download_url, images[index].name));
    });
  } catch (error) {
    galleryStatus.textContent = "گالری بارگذاری نشد. پوشه assets/blender-renders را در مخزن بررسی کن.";
    console.warn("Blender gallery load failed:", error);
  }
}
loadBlenderRenders();
