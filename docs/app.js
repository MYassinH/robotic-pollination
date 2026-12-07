"use strict";

const modes = {
  manual: {
    kicker: "Operator-directed movement.",
    title: "Every approach decision stays with the operator.",
    description: "Keyboard commands translate and rotate the tool. The operator chooses its approach direction and depth without automatic flower-normal alignment or hemisphere entry.",
    features: ["No flower-relative automatic preparation.", "No Touch X hemisphere or force rendering.", "General joint, collision, and stopping safeguards remain."],
    diagram: "A conceptual operator-directed path approaches the flower without an active hemisphere constraint. The illustrated path is not a measured Manual run."
  },
  assisted: {
    kicker: "Prepare automatically. Translate together.",
    title: "An aligned start, then human control.",
    description: "One stylus activation starts collision-checked preparation and normal alignment. The robot then enters the hemisphere and centres the stylus before handing translation to the operator.",
    features: ["Entry is inside the dome, before the flower plane.", "The tool keeps pointing along the inward normal.", "Motion guards and bounded force cues remain active."],
    diagram: "The tip moves along the flower normal to an entry point inside a hemisphere. Operator translation then remains within the constrained workspace."
  },
  autonomous: {
    kicker: "A planned arm-approach sequence.",
    title: "From stand-off to the flower centre.",
    description: "After an explicit start, the arm plans stand-off positioning, tip-held normal alignment, and a straight final approach. This is a separate workflow from Assisted handover.",
    features: ["Collision-checked planning with a locked target.", "The planned endpoint is the flower centre.", "The base does not autonomously navigate between plants."],
    diagram: "A conceptual straight approach follows the inward flower normal from the stand-off to the flower centre."
  }
};

const tabs = Array.from(document.querySelectorAll("[data-mode]"));
function selectMode(name, focus = false) {
  const mode = modes[name];
  if (!mode) return;
  tabs.forEach(tab => {
    const active = tab.dataset.mode === name;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    if (active && focus) tab.focus();
  });
  document.querySelector("#mode-panel").setAttribute("aria-labelledby", `tab-${name}`);
  document.querySelector("#mode-kicker").textContent = mode.kicker;
  document.querySelector("#mode-title").textContent = mode.title;
  document.querySelector("#mode-description").textContent = mode.description;
  document.querySelector("#mode-features").replaceChildren(...mode.features.map(text => {
    const li = document.createElement("li"); li.textContent = text; return li;
  }));
  document.querySelector(".workspace-figure").dataset.activeMode = name;
  document.querySelector("#workspace-title").textContent = `${name[0].toUpperCase() + name.slice(1)} flower-approach schematic`;
  document.querySelector("#workspace-desc").textContent = mode.diagram;
}
tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => selectMode(tab.dataset.mode));
  tab.addEventListener("keydown", event => {
    let next;
    if (event.key === "ArrowRight") next = (i + 1) % tabs.length;
    if (event.key === "ArrowLeft") next = (i + tabs.length - 1) % tabs.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = tabs.length - 1;
    if (next !== undefined) { event.preventDefault(); selectMode(tabs[next].dataset.mode, true); }
  });
});

const menu = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#navigation");
function closeMenu() { menu.setAttribute("aria-expanded", "false"); navigation.dataset.open = "false"; }
menu.addEventListener("click", () => {
  const open = menu.getAttribute("aria-expanded") !== "true";
  menu.setAttribute("aria-expanded", String(open)); navigation.dataset.open = String(open);
});
navigation.addEventListener("click", event => { if (event.target.closest("a")) closeMenu(); });
document.addEventListener("keydown", event => { if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") { closeMenu(); menu.focus(); } });

let paperUrl = "assets/project-paper.pdf";
function safeUrl(value) {
  if (typeof value !== "string" || !value.trim()) return null;
  try { const parsed = new URL(value, location.href); return ["http:", "https:"].includes(parsed.protocol) ? parsed : null; } catch { return null; }
}
function youtubeId(url) {
  const host = url.hostname.replace(/^www\./, "");
  let id = null;
  if (host === "youtu.be") id = url.pathname.slice(1).split("/")[0];
  if (host === "youtube.com" || host === "m.youtube.com") id = url.searchParams.get("v") || url.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1];
  return /^[a-zA-Z0-9_-]{11}$/.test(id || "") ? id : null;
}
function showVideo(value) {
  const url = safeUrl(value);
  if (!url) return;
  const id = youtubeId(url);
  let player;
  if (id) {
    player = document.createElement("iframe");
    player.src = `https://www.youtube-nocookie.com/embed/${id}`;
    player.title = "Project video demonstration";
    player.loading = "lazy";
    player.allow = "accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen";
    player.allowFullscreen = true;
    player.referrerPolicy = "strict-origin-when-cross-origin";
  } else if (/\.(mp4|webm)$/i.test(url.pathname)) {
    player = document.createElement("video");
    player.controls = true; player.preload = "metadata"; player.playsInline = true;
    player.poster = "assets/robot.png";
    player.src = url.href;
    player.setAttribute("aria-label", "Project video demonstration");
    const fallback = document.createElement("a"); fallback.href = url.href; fallback.textContent = "Download the demonstration video"; player.append(fallback);
  } else return;
  document.querySelector("#video-container").replaceChildren(player);
  const status = document.querySelector("#video-status"); status.textContent = "Project demonstration"; status.classList.remove("pending-label");
}

document.querySelector(".paper-preview").addEventListener("toggle", event => {
  if (!event.target.open || document.querySelector("#paper-embed iframe")) return;
  const frame = document.createElement("iframe"); frame.src = `${paperUrl}#view=FitH`;
  frame.title = "Project paper PDF preview";
  frame.loading = "lazy";
  document.querySelector("#paper-embed").append(frame);
});

fetch("project.json", { cache: "no-cache" }).then(response => {
  if (!response.ok) throw new Error("Project configuration unavailable");
  return response.json();
}).then(config => {
  const course = typeof config.courseName === "string" ? config.courseName.trim() : "";
  if (course) {
    const target = document.querySelector("#course-name"); target.textContent = [config.courseCode, course].filter(Boolean).join(" · "); target.classList.remove("placeholder-text");
  }
  if (Array.isArray(config.instructors) && config.instructors.some(name => typeof name === "string" && name.trim())) {
    const target = document.querySelector("#instructor-names"); target.textContent = config.instructors.filter(name => typeof name === "string" && name.trim()).join(", "); target.classList.remove("placeholder-text");
  }
  if (Array.isArray(config.members) && config.members.length) {
    const members = config.members.filter(member => typeof member.name === "string" && member.name.trim());
    if (members.length) document.querySelector("#team-list").replaceChildren(...members.map(member => {
      const row = document.createElement("div"); row.className = "team-member";
      const initials = document.createElement("span"); initials.className = "initials"; initials.setAttribute("aria-hidden", "true"); initials.textContent = member.initials || member.name.split(/\s+/).slice(0,2).map(part => part[0]).join("");
      const copy = document.createElement("div"); const name = document.createElement("h3"); name.textContent = member.name; copy.append(name);
      if (typeof member.role === "string" && member.role.trim()) { const role = document.createElement("p"); role.textContent = member.role.trim(); copy.append(role); }
      row.append(initials,copy); return row;
    }));
  }
  const paper = safeUrl(config.paperUrl);
  if (paper) {
    paperUrl = paper.href;
    document.querySelectorAll("[data-paper-link], [data-paper-download]").forEach(link => link.href = paper.href);
  }
  if (Number.isInteger(config.paperPages) && config.paperPages > 0) document.querySelector("#paper-pages").textContent = `${config.paperPages} pages`;
  const github = safeUrl(config.githubUrl);
  if (github && github.hostname === "github.com") document.querySelectorAll("[data-github-link]").forEach(link => link.href = github.href);
  if (config.repositoryPrivate === false) document.querySelector("#repository-note").hidden = true;
  showVideo(config.videoUrl);
}).catch(() => { document.querySelector("#site-status").textContent = "Showing the default project information."; });
