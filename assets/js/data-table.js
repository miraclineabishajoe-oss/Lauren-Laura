const DT_ROOT = new URL("../../", document.currentScript.src).href;

function badgeColor(text) {
  const t = String(text).toLowerCase();
  if (t.includes("complete") || t.includes("active") || t.includes("approved")) return "success";
  if (t.includes("pending")) return "warning";
  if (t.includes("fail") || t.includes("reject") || t.includes("expired")) return "danger";
  if (t.includes("process")) return "info";
  return "secondary";
}

async function renderDataTable(boxId, columns, rows) {
  const box = document.getElementById(boxId);
  if (!box) return;

  box.innerHTML = '<div class="text-center text-muted p-4">Loading...</div>';

  try {
    const response = await fetch(DT_ROOT + "components/data-table.html");
    if (!response.ok) throw new Error("Could not find data-table.html");
    box.innerHTML = await response.text();
  } catch (error) {
    console.error(error);
    box.innerHTML = '<div class="alert alert-danger">Could not load the table.</div>';
    return;
  }

  const head = box.querySelector(".dt-head");
  columns.forEach(function (col) {
    const th = document.createElement("th");
    th.textContent = col.label;
    head.appendChild(th);
  });

  if (!rows.length) {
    box.querySelector(".dt-empty").classList.remove("d-none");
    return;
  }

  const body = box.querySelector(".dt-body");
  rows.forEach(function (row) {
    const tr = document.createElement("tr");
    columns.forEach(function (col) {
      const td = document.createElement("td");
      if (col.badge) {
        const span = document.createElement("span");
        span.className = "badge bg-" + badgeColor(row[col.key]);
        span.textContent = row[col.key];
        td.appendChild(span);
      } else {
        td.textContent = row[col.key];
      }
      tr.appendChild(td);
    });
    body.appendChild(tr);
  });
}