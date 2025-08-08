// script.js
const apiBase = "http://localhost:3000/api";

function buildQuery() {
  const q = document.getElementById("searchQ").value.trim();
  const game = document.getElementById("gameSelect").value;
  const region = document.getElementById("regionSelect").value;
  const status = document.getElementById("statusSelect").value;
  const team = document.getElementById("teamInput").value.trim();
  const maxPrize = document.getElementById("maxPrize").value.trim();

  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (game) params.set("game", game);
  if (region) params.set("region", region);
  if (status) params.set("status", status);
  if (team) params.set("team", team);
  if (maxPrize) params.set("maxPrize", maxPrize);

  const url = apiBase + (params.toString() ? "?" + params.toString() : "");
  return url;
}

function renderTable(items) {
  const tbody = document.getElementById("tableBody");
  tbody.innerHTML = "";
  if (!items || items.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="p-3 text-center">No results found</td></tr>`;
    return;
  }
  items.forEach(it => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="border p-2">${it.id}</td>
      <td class="border p-2">${it.title}</td>
      <td class="border p-2">${it.game}</td>
      <td class="border p-2">${it.region}</td>
      <td class="border p-2">${it.prize}</td>
      <td class="border p-2">${it.date}</td>
      <td class="border p-2">${it.status}</td>
      <td class="border p-2">${it.teams && it.teams.length ? it.teams.join(", ") : "-"}</td>
    `;
    tbody.appendChild(tr);
  });
}

function setMessage(txt) {
  document.getElementById("message").textContent = txt;
}

function fetchAndRender() {
  const url = buildQuery();
  setMessage("Fetching... yes, again.");
  fetch(url)
    .then(res => {
      if (!res.ok) throw new Error("Network response not ok");
      return res.json();
    })
    .then(data => {
      renderTable(data);
      setMessage(`Showing ${data.length} result(s).`);
    })
    .catch(err => {
      renderTable([]);
      setMessage("Error fetching data: " + err.message);
    });
}

document.getElementById("searchBtn").addEventListener("click", fetchAndRender);
document.getElementById("resetBtn").addEventListener("click", () => {
  document.getElementById("searchQ").value = "";
  document.getElementById("gameSelect").value = "";
  document.getElementById("regionSelect").value = "";
  document.getElementById("statusSelect").value = "";
  document.getElementById("teamInput").value = "";
  document.getElementById("maxPrize").value = "";
  fetchAndRender();
});

// initial load
window.addEventListener("load", fetchAndRender);
