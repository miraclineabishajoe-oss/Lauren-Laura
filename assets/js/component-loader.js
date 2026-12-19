const APP_ROOT = new URL("../../", document.currentScript.src).href;

async function loadComponent(boxId, filePath) {
  const box = document.getElementById(boxId);
  if (!box) return;

  try {
    const response = await fetch(APP_ROOT + filePath);
    if (!response.ok) {
      throw new Error("Could not find " + filePath);
    }
    box.innerHTML = await response.text();
  } catch (error) {
    console.error(error);
    box.innerHTML = '<div class="alert alert-danger m-3">Could not load ' + filePath + "</div>";
  }
}

function fixSidebarLinks() {
  document.querySelectorAll(".sidebar a[data-href]").forEach(function (link) {
    link.href = new URL(link.dataset.href, APP_ROOT).href;
  });
}

function highlightCurrentLink() {
  document.querySelectorAll(".sidebar a[data-href]").forEach(function (link) {
    if (link.pathname === window.location.pathname) {
      link.classList.add("active");
    }
  });
}

async function startApp() {
  await loadComponent("sidebar-area", "components/sidebar.html");
  await loadComponent("topbar-area", "components/topbar.html");

  fixSidebarLinks();
  highlightCurrentLink();

  const menuButton = document.getElementById("menu-button");
  if (menuButton) {
    menuButton.addEventListener("click", function () {
      document.body.classList.toggle("sidebar-open");
    });
  }
}

startApp();