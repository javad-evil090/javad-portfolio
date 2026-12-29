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
  const box = document.getElementById("projects");
  const empty = document.getElementById("empty");
  // IDs beginning with a number must be accessed with getElementById,
  // not a CSS selector such as #3d-renders.
  const renderBlock = document.getElementById("3d-renders");
  const videoBlock = document.getElementById("videos");

  // Each filter shows only its own section. "all" shows everything.
  const showProjects = filter === "all" || filter === "Game" || filter === "Code";
  const showRenders = filter === "all" || filter === "3D Art";
  const showVideos = filter === "all" || filter === "Videos";

  if (box) box.hidden = !showProjects;
  if (empty) empty.hidden = true;
  if (renderBlock) renderBlock.hidden = !showRenders;
  if (videoBlock) videoBlock.hidden = !showVideos;

  if (!showProjects || !box) return;

  const data = items.filter((p) =>
    p.published !== false &&
    (filter === "all" || p.category === filter)
  );

  if (!data.length) {
    if (empty) empty.hidden = filter !== "Code";
    box.innerHTML = "";
    return;
  }

  if (empty) empty.hidden = true;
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


// 3D Renders gallery: automatically lists supported image files in the public GitHub folder.
const GALLERY_API = "https://api.github.com/repos/javad-evil090/javad-portfolio/contents/assets/3d-renders?ref=main";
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
      galleryStatus.hidden = true;
      return;
    }
    galleryStatus.textContent = `${images.length} 3D renders`;
    galleryStatus.hidden = false;
    gallery.innerHTML = images.map((file, index) => {
      const safeName = file.name.replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
      const src = file.download_url;
      return `<button class="render-card" type="button" data-render-index="${index}" aria-label="نمایش ${safeName}"><img src="${src}" alt="${safeName}" loading="lazy"><span>${safeName}</span></button>`;
    }).join("");
    gallery.querySelectorAll(".render-card").forEach((card, index) => {
      card.addEventListener("click", () => openRender(images[index].download_url, images[index].name));
    });
  } catch (error) {
    galleryStatus.hidden = true;
    console.warn("3D renders gallery load failed:", error);
  }
}
loadBlenderRenders();


// Video showcase: automatically lists MP4 and WebM files from the public GitHub folder.
const VIDEO_API = "https://api.github.com/repos/javad-evil090/javad-portfolio/contents/assets/videos?ref=main";
const videoGallery = document.getElementById("videoGallery");
const videoStatus = document.getElementById("videoStatus");
const videoLightbox = document.getElementById("videoLightbox");
const lightboxVideo = document.getElementById("lightboxVideo");
const videoCaption = document.getElementById("videoCaption");
const videoExtensions = /\.(mp4|webm|ogv)$/i;

function openPortfolioVideo(src, name) {
  lightboxVideo.src = src;
  videoCaption.textContent = name;
  videoLightbox.hidden = false;
  document.body.style.overflow = "hidden";
  lightboxVideo.play().catch(() => {});
}
function closePortfolioVideo() {
  lightboxVideo.pause();
  lightboxVideo.removeAttribute("src");
  lightboxVideo.load();
  videoLightbox.hidden = true;
  document.body.style.overflow = "";
}
document.getElementById("videoClose")?.addEventListener("click", closePortfolioVideo);
videoLightbox?.addEventListener("click", (event) => {
  if (event.target === videoLightbox) closePortfolioVideo();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && videoLightbox && !videoLightbox.hidden) closePortfolioVideo();
});

async function loadPortfolioVideos() {
  if (!videoGallery || !videoStatus) return;
  try {
    const response = await fetch(VIDEO_API, { headers: { "Accept": "application/vnd.github+json" } });
    if (!response.ok) throw new Error("GitHub videos folder unavailable");
    const files = await response.json();
    const videos = files
      .filter((file) => file.type === "file" && videoExtensions.test(file.name))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    if (!videos.length) {
      videoStatus.hidden = true;
      return;
    }
    videoStatus.textContent = `${videos.length} videos`;
    videoStatus.hidden = false;
    videoGallery.innerHTML = videos.map((file, index) => {
      const safeName = esc(file.name);
      return `<button class="video-card" type="button" data-video-index="${index}" aria-label="پخش ${safeName}">
        <span class="video-thumb"><span class="video-play">▶</span><span class="video-format">${file.name.split(".").pop().toUpperCase()}</span></span>
        <span class="video-name">${safeName}</span>
      </button>`;
    }).join("");
    videoGallery.querySelectorAll(".video-card").forEach((card, index) => {
      card.addEventListener("click", () => openPortfolioVideo(videos[index].download_url, videos[index].name));
    });
  } catch (error) {
    videoStatus.hidden = true;
    console.warn("Video showcase could not be loaded:", error);
  }
}
loadPortfolioVideos();
