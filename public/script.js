// ===== Settings =====
// CHANGE THIS to match your directory-listing API.
// It receives the folder path ("" for root, or e.g. "test/photos").
const listUrl = (path) => `/api/files/${encodePath(path)}`;

const FILE_BASE = "/api/files";    // express.static route for opening files
const FOLDER_BASE = ""; // browser URL used for folders

// File extension -> icon in /assets
const ICONS = {
  img: ["png", "jpg", "jpeg", "gif", "webp", "svg", "bmp"],
  mp3: ["mp3", "wav", "ogg", "m4a", "flac"],
  video: ["mp4", "mkv", "webm", "mov", "avi"],
  ppt: ["ppt", "pptx"],
  txt: ["txt", "md"],
};

// ===== Page elements =====
const breadcrumbs = document.getElementById("breadcrumbs");
const statusText = document.getElementById("status");
const folderSection = document.getElementById("folderSection");
const fileSection = document.getElementById("fileSection");
const folderGrid = document.getElementById("folders");
const fileGrid = document.getElementById("files");

// ===== Path helpers =====

// Encode each part separately, so spaces, # and ? are safe but "/" stays
function encodePath(path) {
  return path.split("/").filter(Boolean).map(encodeURIComponent).join("/");
}

// joinPath("test", "a.txt") -> "test/a.txt"
function joinPath(folder, name) {
  return folder ? `${folder}/${name}` : name;
}

// Read the current folder from the address bar: /folder/a/b -> "a/b"
function getCurrentPath() {
  const url = window.location.pathname;
  console.log(url);
  // if (!url.startsWith(FOLDER_BASE + "/")) return ""; // root
  // return url
  //   .slice(FOLDER_BASE.length)
  //   .split("/")
  //   .filter(Boolean)
  //   .map(decodeURIComponent)
  //   .join("/");
  return url
}

// Build the browser URL for a folder
function folderUrl(path) {
  return path ? `${FOLDER_BASE}/${encodePath(path)}` : "/";
}

// ===== Navigation =====

// Change the URL without reloading the page, then show that folder
function openFolder(path) {
  history.pushState(null, "", folderUrl(path));
  loadFolder();
}

// Make a link that opens a folder inside the app
function createFolderLink(path) {
  const link = document.createElement("a");
  link.href = folderUrl(path);
  link.addEventListener("click", (event) => {
    // Let Ctrl/Cmd/Shift click open a new tab or window as usual
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    openFolder(path);
  });
  return link;
}

// Back and forward buttons change the URL, so reload that folder
window.addEventListener("popstate", loadFolder);

// ===== Rendering =====

function getIcon(item) {
  if (item.type === "dir") return "/assets/folder.png";
  console.log(item);
  const extension = item.name.split(".").pop().toLowerCase();
  const type = Object.keys(ICONS).find((key) => ICONS[key].includes(extension));
  // Unknown file types use the text icon
  return `/assets/${type || "txt"}-icon.png`;
}

// Create one folder or file tile
function createItem(item, currentPath) {
  const itemPath = joinPath(currentPath, item.name);
  let link;

  if (item.type === "dir") {
    link = createFolderLink(itemPath);
  } else {
    // A normal link: the browser sends a GET and express.static responds
    link = document.createElement("a");
    link.href = `${FILE_BASE}/${encodePath(itemPath)}`;
  }

  link.className = "item";
  link.title = item.name; // full name on hover
  console.log(item);
  const icon = document.createElement("img");
  icon.src = getIcon(item);
  icon.alt = "";

  const name = document.createElement("span");
  name.textContent = item.name; // textContent prevents HTML injection

  link.append(icon, name);
  return link;
}

function renderBreadcrumbs(path) {
  const parts = path.split("/").filter(Boolean);

  // "My Drive" is always first, followed by one crumb per folder
  const crumbs = ["My Drive", ...parts].map((label, index) => {
    const link = createFolderLink(parts.slice(0, index).join("/"));
    link.textContent = label;
    if (index === parts.length) link.setAttribute("aria-current", "page");
    return link;
  });

  breadcrumbs.replaceChildren(...crumbs);
  document.title = parts.at(-1) || "My Drive";
}

function renderItems(items, path) {
  // Sort alphabetically, then split into folders and files
  console.log(items, 'items from render items');
  const sorted = [...items] //.sort((a, b) => a.name.localeCompare(b.name));
  const folders = sorted.filter((item) => item.type === "dir");
  const files = sorted.filter((item) => item.type !== "dir");
  console.log(files);
  folderGrid.replaceChildren(...folders.map((item) => createItem(item, path)));
  fileGrid.replaceChildren(...files.map((item) => createItem(item, path)));

  folderSection.hidden = folders.length === 0;
  fileSection.hidden = files.length === 0;
  statusText.textContent = items.length ? "" : "This folder is empty.";
}

// ===== Data loading =====

// Counts requests, so a slow old response can't overwrite a newer folder
let latestRequest = 0;

async function loadFolder() {
  const requestId = ++latestRequest;
  const path = getCurrentPath();

  renderBreadcrumbs(path);
  folderSection.hidden = true;
  fileSection.hidden = true;
  statusText.textContent = "Loading…";

  try {
    const response = await fetch(listUrl(path));
    // fetch does not throw on 404, so check the status ourselves
    if (!response.ok) throw new Error(response.status);
    const items = await response.json();

    if (requestId !== latestRequest) return; // user already moved on
    console.log(path);
    renderItems(items, path);
  } catch (error) {
    if (requestId !== latestRequest) return;
    console.error(error);
    statusText.textContent =
      error.message === "404"
        ? "Folder not found. Use the path above to go back."
        : "Couldn't load this folder. Check the server and refresh.";
  }
}

// Show the folder in the URL when the page first opens
loadFolder();
