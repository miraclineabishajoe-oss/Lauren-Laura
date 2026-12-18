// Loads one component file into an empty box on the page
async function loadComponent(boxId, filePath) {
  const box = document.getElementById(boxId);
  if (!box) return;

  try {
    const response = await fetch(filePath);
    if (!response.ok) {
      throw new Error("Could not find " + filePath);
    }
    box.innerHTML = await response.text();
  } catch (error) {
    console.error(error);
    box.innerHTML = '<div class="alert alert-danger m-3">Could not load ' + filePath + "</div>";
  }
}

async function startApp() {
  await loadComponent("sidebar-area", "components/sidebar.html");
  await loadComponent("topbar-area", "components/topbar.html");

  // Menu button for small screens
  const menuButton = document.getElementById("menu-button");
  if (menuButton) {
    menuButton.addEventListener("click", function () {
      document.body.classList.toggle("sidebar-open");
    });
  }

  // Highlight the menu link of the page you are on
  const currentPage = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".sidebar a").forEach(function (link) {
    if (link.getAttribute("href") === currentPage) {
      link.classList.add("active");
    }
  });
}

startApp();