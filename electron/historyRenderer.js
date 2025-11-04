// electron/historyRenderer.js
window.addEventListener('DOMContentLoaded', async () => {
  const tbody = document.getElementById('history-body');
  const rows = await window.electronAPI.getHistory();

  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="3">No history yet.</td></tr>';
    return;
  }

  rows.forEach((r) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="${r.type}">${r.type.toUpperCase()}</td>
      <td>${r.data}</td>
      <td>${new Date(r.timestamp).toLocaleString()}</td>
    `;
    tbody.appendChild(tr);
  });
});
