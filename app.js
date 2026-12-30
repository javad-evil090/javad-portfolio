const $ = (s) => document.querySelector(s);
let lang = localStorage.getItem("javad-language") || "fa";
let filter = "all";
let items = [];

// Add your free GoatCounter site code here once during setup.
// Example: if your stats URL is https://javad.goatcounter.com, use "javad".
const GOATCOUNTER_CODE = "javad0-0";
const GITHUB_REPO = "javad-evil090/javad-portfolio";
const goatCounterReady = /^[a-z0-9-]+$/i.test(GOATCOUNTER_CODE) && GOATCOUNTER_CODE !== "YOUR_GOATCOUNTER_CODE";
let releaseAssetsPromise = null;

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

function slugify(value = "project") {
  const slug = String(value).toLowerCase().normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return slug || "project";
}

function initGoatCounter() {
  if (!goatCounterReady) return;
  window.goatcounter = { no_onload: true };
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://gc.zgo.at/count.js";
  script.dataset.goatcounter = `https://${GOATCOUNTER_CODE}.goatcounter.com/count`;
  document.head.appendChild(script);
  script.addEventListener("load", () => {
    // One pageview per visit to the portfolio; section/game views are tracked separately.
    window.goatcounter?.count?.({ path: "/" });
  });
}
initGoatCounter();

function trackView(path) {
  if (!goatCounterReady || !window.goatcounter?.count) return;
  window.goatcounter.count({ path });
}

async function fetchViewCount(path) {
  if (!goatCounterReady) return null;
  try {
    const url = `https://${GOATCOUNTER_CODE}.goatcounter.com/counter/${encodeURIComponent(path)}.json`;
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) return null;
    const data = await response.json();
    return data.count ?? null;
  } catch (_) { return null; }
}

function observeViewCounter(element, path, track = true) {
  if (!element || !goatCounterReady) {
    if (element) element.hidden = true;
    return;
  }
  const number = element.querySelector(".stat-number");
  fetchViewCount(path).then((count) => { if (count !== null && number) number.textContent = count; });
  if (!("IntersectionObserver" in window)) {
    if (track) trackView(path);
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      if (track) trackView(path);
      observer.disconnect();
      // Refresh once after the event is sent; GoatCounter may update asynchronously.
      setTimeout(() => fetchViewCount(path).then((count) => { if (count !== null && number) number.textContent = count; }), 1800);
    }
  }, { threshold: 0.15 });
  observer.observe(element);
}

function observeGameCard(card, path) {
  if (!goatCounterReady) return;
  const stat = card.querySelector(".game-view-stat");
  if (!stat) return;
  observeViewCounter(stat, path, true);
}

function loadVideoViewCount(stat, path) {
  if (!goatCounterReady || !stat) {
    if (stat) stat.hidden = true;
    return;
  }
  fetchViewCount(path).then((count) => {
    const number = stat.querySelector(".stat-number");
    if (count !== null && number) number.textContent = count;
  });
}

async function getReleaseAssets() {
  if (!releaseAssetsPromise) {
    releaseAssetsPromise = fetch(`https://api.github.com/repos/${GITHUB_REPO}/releases?per_page=100`, {
      headers: { Accept: "application/vnd.github+json" }, cache: "no-store"
    }).then(async (response) => {
      if (!response.ok) throw new Error("GitHub release statistics unavailable");
      const releases = await response.json();
      const map = new Map();
      releases.forEach((release) => (release.assets || []).forEach((asset) => {
        map.set(asset.browser_download_url, asset.download_count);
        map.set(asset.name, asset.download_count);
      }));
      return map;
    }).catch((error) => { console.warn("Download counts unavailable:", error); return new Map(); });
  }
  return releaseAssetsPromise;
}

async function loadDownloadCounts(container) {
  if (!container) return;
  const counters = [...container.querySelectorAll("[data-download-url]")];
  if (!counters.length) return;
  const assets = await getReleaseAssets();
  counters.forEach((element) => {
    const url = element.dataset.downloadUrl;
    const fileName = decodeURIComponent((url || "").split("/").pop() || "");
    const count = assets.has(url) ? assets.get(url) : assets.get(fileName);
    const number = element.querySelector(".download-count-number");
    if (number && Number.isFinite(count)) number.textContent = Number(count).toLocaleString();
    else if (number) number.textContent = "—";
  });
}

function render() {
  const box = document.getElementById("projects");
  const empty = document.getElementById("empty");
  const renderBlock = document.getElementById("3d-renders");
  const videoBlock = document.getElementById("videos");
  const showProjects = filter === "all" || filter === "Game" || filter === "Code";
  const showRenders = filter === "all" || filter === "3D Art";
  const showVideos = filter === "all" || filter === "Videos";
  if (box) box.hidden = !showProjects;
  if (empty) empty.hidden = true;
  if (renderBlock) renderBlock.hidden = !showRenders;
  if (videoBlock) videoBlock.hidden = !showVideos;
  if (!showProjects || !box) return;

  const data = items.filter((p) => p.published !== false && (filter === "all" || p.category === filter));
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
    const links = (p.downloads || []).map((f) => {
      const downloadUrl = esc(f.url || "");
      const countMarkup = p.category === "Game"
        ? `<span class="download-count" data-download-url="${downloadUrl}"><span aria-hidden="true">↓</span><span class="download-count-number">…</span><span>دانلود</span></span>` : "";
      return `<div class="download-item"><a class="download" href="${downloadUrl}" target="_blank" rel="noopener noreferrer">↓ ${esc(f.label || (lang === "fa" ? "دانلود" : "DOWNLOAD"))}</a>${countMarkup}</div>`;
    }).join("");
    const isGame = p.category === "Game";
    const viewPath = `/game/${slugify(p.slug || p.title || p.titleFa)}`;
    const stats = isGame ? `<div class="project-stats"><span class="live-stat game-view-stat" data-view-path="${esc(viewPath)}"><span class="eye-icon" aria-hidden="true">◉</span><span class="stat-number">—</span><span class="stat-label">بازدید</span></span></div>` : "";
    return `<article class="project" ${isGame ? `data-game-view="${esc(viewPath)}"` : ""}><div class="visual">${image}<small>${esc(p.category || "PROJECT")} ${esc(p.version || "")}</small></div>
      <div class="pinfo"><div><label>${esc(p.tags || "")}</label><h3>${esc(lang === "fa" && p.titleFa ? p.titleFa : p.title || "Untitled")}</h3></div><b>↗</b></div>
      <p>${esc(lang === "fa" && p.descFa ? p.descFa : p.desc || "")}</p><div class="project-downloads">${links}</div>${stats}</article>`;
  }).join("");
  box.querySelectorAll("[data-game-view]").forEach((card) => observeGameCard(card, card.dataset.gameView));
  loadDownloadCounts(box);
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

// 3D Renders gallery: lists every supported image uploaded to the public GitHub folder.
const GALLERY_API = `https://api.github.com/repos/${GITHUB_REPO}/contents/assets/3d-renders?ref=main`;
const gallery = document.getElementById("blenderGallery");
const galleryStatus = document.getElementById("renderStatus");
const lightbox = document.getElementById("renderLightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxCaption = document.getElementById("lightboxCaption");
const imageExtensions = /\.(jpe?g|png|webp|gif|avif)$/i;
function openRender(src, name) { lightboxImage.src = src; lightboxImage.alt = name; lightboxCaption.textContent = name; lightbox.hidden = false; document.body.style.overflow = "hidden"; }
function closeRender() { lightbox.hidden = true; lightboxImage.removeAttribute("src"); document.body.style.overflow = ""; }
document.getElementById("renderClose")?.addEventListener("click", closeRender);
lightbox?.addEventListener("click", (event) => { if (event.target === lightbox) closeRender(); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape" && lightbox && !lightbox.hidden) closeRender(); });

async function loadBlenderRenders() {
  if (!gallery || !galleryStatus) return;
  try {
    const response = await fetch(GALLERY_API, { headers: { Accept: "application/vnd.github+json" } });
    if (!response.ok) throw new Error("GitHub folder unavailable");
    const files = await response.json();
    const images = files.filter((file) => file.type === "file" && imageExtensions.test(file.name)).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    if (!images.length) { galleryStatus.hidden = true; return; }
    galleryStatus.textContent = `${images.length} 3D renders`;
    galleryStatus.hidden = false;
    gallery.innerHTML = images.map((file, index) => {
      const safeName = esc(file.name);
      return `<button class="render-card" type="button" data-render-index="${index}" aria-label="نمایش ${safeName}"><img src="${file.download_url}" alt="${safeName}" loading="lazy"><span>${safeName}</span></button>`;
    }).join("");
    gallery.querySelectorAll(".render-card").forEach((card, index) => card.addEventListener("click", () => openRender(images[index].download_url, images[index].name)));
  } catch (error) { galleryStatus.hidden = true; console.warn("3D renders gallery load failed:", error); }
}
loadBlenderRenders();

// Video showcase: every new MP4/WebM upload is listed automatically; each video gets its own view counter.
const VIDEO_API = `https://api.github.com/repos/${GITHUB_REPO}/contents/assets/videos?ref=main`;
const videoGallery = document.getElementById("videoGallery");
const videoStatus = document.getElementById("videoStatus");
const videoLightbox = document.getElementById("videoLightbox");
const lightboxVideo = document.getElementById("lightboxVideo");
const videoCaption = document.getElementById("videoCaption");
const videoExtensions = /\.(mp4|webm|ogv)$/i;
function openPortfolioVideo(src, name) { lightboxVideo.src = src; videoCaption.textContent = name; videoLightbox.hidden = false; document.body.style.overflow = "hidden"; lightboxVideo.play().catch(() => {}); }
function closePortfolioVideo() { lightboxVideo.pause(); lightboxVideo.removeAttribute("src"); lightboxVideo.load(); videoLightbox.hidden = true; document.body.style.overflow = ""; }
document.getElementById("videoClose")?.addEventListener("click", closePortfolioVideo);
videoLightbox?.addEventListener("click", (event) => { if (event.target === videoLightbox) closePortfolioVideo(); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape" && videoLightbox && !videoLightbox.hidden) closePortfolioVideo(); });

async function loadPortfolioVideos() {
  if (!videoGallery || !videoStatus) return;
  try {
    const response = await fetch(VIDEO_API, { headers: { Accept: "application/vnd.github+json" } });
    if (!response.ok) throw new Error("GitHub videos folder unavailable");
    const files = await response.json();
    const videos = files.filter((file) => file.type === "file" && videoExtensions.test(file.name)).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    if (!videos.length) { videoStatus.hidden = true; return; }
    videoStatus.textContent = `${videos.length} videos`;
    videoStatus.hidden = false;
    videoGallery.innerHTML = videos.map((file, index) => {
      const safeName = esc(file.name);
      const viewPath = `/video/${slugify(file.name)}`;
      return `<article class="video-card" data-video-view="${esc(viewPath)}">
        <button class="video-open" type="button" data-video-index="${index}" aria-label="پخش ${safeName}">
          <span class="video-thumb">
            <video class="video-preview" src="${esc(file.download_url)}" muted playsinline preload="metadata" aria-hidden="true"></video>
            <span class="video-play">▶</span><span class="video-format">${esc(file.name.split(".").pop().toUpperCase())}</span>
          </span>
        </button>
        <div class="video-meta"><span class="video-name">${safeName}</span>
          <span class="video-description">ویدئوی نمونه‌کار JAVAD؛ شامل نمایش بخشی از پروژه و فرایند خلاقانه آن.</span>
          <span class="live-stat video-view-stat" data-view-path="${esc(viewPath)}"><span class="eye-icon" aria-hidden="true">◉</span><span class="stat-number">—</span><span class="stat-label">بازدید ویدئو</span></span>
        </div></article>`;
    }).join("");
    // Keep every gallery video stopped. Seek to a representative frame so visitors
    // can see what each video contains; playback happens only in the large lightbox.
    // This also applies automatically to every new MP4/WebM/OGV uploaded to assets/videos.
    const previewVideos = videoGallery.querySelectorAll(".video-preview");
    previewVideos.forEach((preview) => {
      const showStillFrame = () => {
        if (preview.dataset.previewFrameReady === "true") return;
        preview.dataset.previewFrameReady = "true";
        if (Number.isFinite(preview.duration) && preview.duration > 0) {
          try { preview.currentTime = Math.min(1, preview.duration * 0.12); }
          catch (_) { preview.pause(); }
        } else {
          preview.pause();
        }
      };
      preview.addEventListener("loadedmetadata", showStillFrame, { once: true });
      preview.addEventListener("seeked", () => preview.pause());
      preview.addEventListener("loadeddata", () => {
        if (preview.currentTime === 0) preview.pause();
      }, { once: true });
      if (preview.readyState >= 1) showStillFrame();
    });

    videoGallery.querySelectorAll(".video-open").forEach((button, index) => button.addEventListener("click", () => {
      const card = button.closest(".video-card");
      const path = card?.dataset.videoView;
      const stat = card?.querySelector(".video-view-stat");
      openPortfolioVideo(videos[index].download_url, videos[index].name);
      if (path && goatCounterReady) {
        trackView(path);
        setTimeout(() => fetchViewCount(path).then((count) => {
          const number = stat?.querySelector(".stat-number");
          if (count !== null && number) number.textContent = count;
        }), 1800);
      }
    }));
    videoGallery.querySelectorAll(".video-view-stat").forEach((stat) => {
      const card = stat.closest(".video-card");
      loadVideoViewCount(stat, card?.dataset.videoView);
    });
  } catch (error) { videoStatus.hidden = true; console.warn("Video showcase could not be loaded:", error); }
}
loadPortfolioVideos();

// One aggregate view count for the entire 3D renders gallery — never one counter per image.
const renderViewStat = document.querySelector(".section-view-stat");
if (renderViewStat) observeViewCounter(renderViewStat, "/3d-renders", true);

// One aggregate counter for the entire video section (not one counter per video file).
const videoSectionViewStat = document.querySelector(".video-section-view-stat");
if (videoSectionViewStat) observeViewCounter(videoSectionViewStat, "/videos", true);

// Public total counter in the footer: GoatCounter's special TOTAL path includes all site pages.
// Public counter responses may be cached by GoatCounter for up to four hours.
const totalViewStat = document.querySelector("[data-total-views]");
if (totalViewStat && goatCounterReady) {
  fetchViewCount("TOTAL").then((count) => {
    const number = totalViewStat.querySelector(".stat-number");
    if (count !== null && number) number.textContent = count;
  });
} else if (totalViewStat) totalViewStat.hidden = true;
