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
      const group = link.closest("details");
      if (group) group.open = true;
    }
  });
}

function fillPageHeader(box) {
  box.querySelector("#ph-title").textContent = box.dataset.title || "";
  box.querySelector("#ph-subtitle").textContent = box.dataset.subtitle || "";

  const crumbs = (box.dataset.breadcrumb || "").split(",");
  const crumbList = box.querySelector("#ph-breadcrumb");
  crumbs.forEach(function (name, index) {
    name = name.trim();
    if (!name) return;
    const item = document.createElement("li");
    item.className = "breadcrumb-item";
    if (index === crumbs.length - 1) {
      item.classList.add("active");
      item.textContent = name;
    } else if (name === "Home") {
      const link = document.createElement("a");
      link.href = APP_ROOT + "dashboard.html";
      link.textContent = name;
      item.appendChild(link);
    } else {
      item.textContent = name;
    }
    crumbList.appendChild(item);
  });

  if (box.dataset.actionText) {
    const button = box.querySelector("#ph-action");
    button.textContent = box.dataset.actionText;
    button.classList.remove("d-none");
  }
}

// Fills every stat card on the page with its label, number and icon
async function fillStatCards() {
  const cards = document.querySelectorAll("[data-stat-card]");
  if (!cards.length) return;

  try {
    const response = await fetch(APP_ROOT + "components/stat-card.html");
    if (!response.ok) {
      throw new Error("Could not find components/stat-card.html");
    }
    const template = await response.text();

    cards.forEach(function (card) {
      card.innerHTML = template;
      card.querySelector(".sc-label").textContent = card.dataset.label || "";
      card.querySelector(".sc-value").textContent = card.dataset.value || "";

      const icon = card.querySelector(".sc-icon");
      if (card.dataset.icon) {
        icon.classList.add(card.dataset.icon);
      } else {
        icon.remove();
      }

      const trend = card.querySelector(".sc-trend");
      if (card.dataset.trend) {
        trend.textContent = card.dataset.trend;
      } else {
        trend.remove();
      }
    });
  } catch (error) {
    console.error(error);
  }
}

async function startApp() {
  await loadComponent("sidebar-area", "components/sidebar.html");
  await loadComponent("topbar-area", "components/topbar.html");

  const headerBox = document.getElementById("page-header-area");
  if (headerBox) {
    await loadComponent("page-header-area", "components/page-header.html");
    fillPageHeader(headerBox);
  }

  await fillStatCards();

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