const API = "/api";
const $ = (id) => document.getElementById(id);
let currentUser = null;
let bugs = [];
let toastTimer;

async function api(path, options = {}) {
  const res = await fetch(`${API}/${path}`, {
    headers: { "Content-Type": "application/json", ...(currentUser ? { "x-demo-user": currentUser.email } : {}), ...(options.headers || {}) },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data;
}
function toast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2600);
}
function dateLabel(value) {
  try { return new Date(value).toLocaleDateString(undefined, { day: "2-digit", month: "short" }); }
  catch { return "—"; }
}
function esc(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
}
function statusClass(s) { return s.toLowerCase().replace(/\s+/g, "-"); }
function priorityClass(p) { return p.toLowerCase(); }

async function checkConnection() {
  try {
    await api("health");
    $("connection").classList.add("online");
    $("connection").innerHTML = "<i></i> System online";
  } catch {
    $("connection").innerHTML = "<i></i> API unavailable";
  }
}
async function login(email, password) {
  const result = await api("login", { method: "POST", body: JSON.stringify({ email, password }) });
  currentUser = result.user;
  $("loginView").classList.add("hidden");
  $("appView").classList.remove("hidden");
  $("logoutBtn").classList.remove("hidden");
  $("rolePill").textContent = currentUser.role.toUpperCase();
  $("welcomeText").textContent = `Welcome, ${currentUser.name}. Here is your issue workspace.`;
  $("pageTitle").textContent = currentUser.role === "user" ? "My workspace" : currentUser.role === "admin" ? "Admin dashboard" : "Developer workspace";
  $("newBugBtn").classList.toggle("hidden", currentUser.role === "developer");
  $("listTitle").textContent = currentUser.role === "user" ? "My bug reports" : currentUser.role === "developer" ? "Assigned issues" : "All bug reports";
  await refresh();
}
async function refresh() {
  const data = await api("bugs");
  bugs = data.bugs || [];
  renderStats();
  renderRows();
}
function visibleBugs() {
  if (currentUser.role === "user") return bugs.filter(b => b.reporterEmail === currentUser.email);
  if (currentUser.role === "developer") return bugs.filter(b => b.assigneeEmail === currentUser.email);
  return bugs;
}
function renderStats() {
  const list = visibleBugs();
  const counts = [
    ["Total reports", list.length, "All tracked issues", "#eeedff"],
    ["Open", list.filter(b => b.status === "Open").length, "Awaiting work", "#f0f2f6"],
    ["In progress", list.filter(b => b.status === "In Progress").length, "Being investigated", "#edf2ff"],
    ["Resolved", list.filter(b => b.status === "Resolved").length, "Successfully fixed", "#eaf8f2"]
  ];
  $("stats").innerHTML = counts.map(([label, value, note, tint]) => `<div class="stat-card" style="--tint:${tint}"><div class="stat-label">${label.toUpperCase()}</div><div class="stat-value">${value}</div><div class="stat-note">${note}</div></div>`).join("");
}
function renderRows() {
  const q = $("searchInput").value.toLowerCase();
  const status = $("statusFilter").value;
  const list = visibleBugs().filter(b => (!status || b.status === status) && (!q || `${b.title} ${b.description} ${b.id}`.toLowerCase().includes(q)));
  $("bugRows").innerHTML = list.map(b => `<tr>
    <td><span class="issue-name">${esc(b.title)}</span><span class="issue-id">${esc(b.id)} · ${esc(b.module || "General")}</span></td>
    <td><span class="priority priority-${priorityClass(b.priority)}">${esc(b.priority)}</span></td>
    <td><span class="status status-${statusClass(b.status)}">${esc(b.status)}</span></td>
    <td>${esc(b.assigneeName || "Unassigned")}</td><td>${dateLabel(b.updatedAt)}</td>
    <td><button class="link-btn" data-open="${esc(b.id)}">View →</button></td>
  </tr>`).join("");
  $("emptyState").classList.toggle("hidden", list.length !== 0);
}
function openModal(id) { $(id).classList.remove("hidden"); }
function closeModals() { $("bugModal").classList.add("hidden"); $("detailModal").classList.add("hidden"); }
async function submitBug(event, automatic = false, payload = null) {
  event?.preventDefault();
  const body = payload || {
    title: $("bugTitle").value.trim(),
    description: $("bugDescription").value.trim(),
    priority: $("bugPriority").value,
    module: $("bugModule").value.trim() || "General",
    automatic
  };
  try {
    await api("bugs", { method: "POST", body: JSON.stringify(body) });
    closeModals();
    $("bugForm").reset();
    await refresh();
    toast(automatic ? "Automatic error report created" : "Bug report submitted successfully");
  } catch (e) { $("bugFormError").textContent = e.message; }
}
async function openDetails(id) {
  const b = bugs.find(x => x.id === id);
  if (!b) return;
  $("detailTitle").textContent = b.title;
  const canManage = currentUser.role === "admin" || currentUser.role === "developer";
  const canAssign = currentUser.role === "admin";
  const comments = (b.comments || []).map(c => `<div class="comment"><b>${esc(c.author)}</b> · ${dateLabel(c.createdAt)}<br>${esc(c.text)}</div>`).join("") || '<p class="muted">No comments yet.</p>';
  const developers = [{email:"dev@bugtrack.demo",name:"Demo Developer"}];
  $("detailContent").innerHTML = `
    <div class="detail-meta"><div><span>BUG ID</span><b>${esc(b.id)}</b></div><div><span>PRIORITY</span><b>${esc(b.priority)}</b></div><div><span>STATUS</span><b>${esc(b.status)}</b></div><div><span>REPORTED BY</span><b>${esc(b.reporterName)}</b></div><div><span>ASSIGNED TO</span><b>${esc(b.assigneeName || "Unassigned")}</b></div><div><span>CREATED</span><b>${dateLabel(b.createdAt)}</b></div></div>
    <p class="detail-description">${esc(b.description)}</p>
    ${b.automatic ? '<p class="muted">⚡ Automatically captured JavaScript error</p>' : ""}
    <div class="detail-section"><h3>Activity & comments</h3>${comments}</div>
    ${canManage ? `<div class="detail-section"><h3>Update issue</h3><div class="detail-controls">
      <label>Status<select id="editStatus"><option ${b.status==="Open"?"selected":""}>Open</option><option ${b.status==="In Progress"?"selected":""}>In Progress</option><option ${b.status==="Resolved"?"selected":""}>Resolved</option></select></label>
      <label>Priority<select id="editPriority"><option ${b.priority==="Low"?"selected":""}>Low</option><option ${b.priority==="Medium"?"selected":""}>Medium</option><option ${b.priority==="High"?"selected":""}>High</option><option ${b.priority==="Critical"?"selected":""}>Critical</option></select></label>
      ${canAssign ? `<label class="wide">Assign developer<select id="editAssignee"><option value="">Unassigned</option>${developers.map(d=>`<option value="${d.email}" ${b.assigneeEmail===d.email?"selected":""}>${d.name}</option>`).join("")}</select></label>` : ""}
      <label class="wide">Add comment<textarea id="editComment" rows="2" placeholder="Add an update or resolution note…"></textarea></label>
    </div><div class="modal-actions"><button class="btn btn-primary" id="saveIssue">Save changes</button></div></div>` : ""}
  `;
  openModal("detailModal");
  if (canManage) $("saveIssue").addEventListener("click", async () => {
    const patch = { status: $("editStatus").value, priority: $("editPriority").value, comment: $("editComment").value.trim() };
    if (canAssign) patch.assigneeEmail = $("editAssignee").value;
    try {
      await api(`update-bug?id=${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(patch) });
      $("detailModal").classList.add("hidden");
      await refresh();
      toast("Issue updated");
    } catch(e) { toast(e.message); }
  });
}
$("loginForm").addEventListener("submit", async e => {
  e.preventDefault(); $("loginError").textContent = "";
  try { await login($("email").value.trim(), $("password").value); }
  catch(err) { $("loginError").textContent = err.message; }
});
document.querySelectorAll(".demo-account").forEach(btn => btn.addEventListener("click", () => {
  $("email").value = btn.dataset.email; $("password").value = btn.dataset.password;
  $("loginForm").requestSubmit();
}));
$("logoutBtn").addEventListener("click", () => {
  currentUser = null; bugs = [];
  $("appView").classList.add("hidden"); $("loginView").classList.remove("hidden"); $("logoutBtn").classList.add("hidden");
  $("password").value = ""; $("loginError").textContent = "";
});
$("newBugBtn").addEventListener("click", () => openModal("bugModal"));
$("quickReport").addEventListener("click", () => currentUser.role === "developer" ? toast("Developer accounts cannot submit reports") : openModal("bugModal"));
$("bugForm").addEventListener("submit", e => submitBug(e));
$("searchInput").addEventListener("input", renderRows);
$("statusFilter").addEventListener("change", renderRows);
$("bugRows").addEventListener("click", e => { const btn = e.target.closest("[data-open]"); if (btn) openDetails(btn.dataset.open); });
document.querySelectorAll("[data-close]").forEach(el => el.addEventListener("click", closeModals));
$("demoErrorBtn").addEventListener("click", () => {
  // Deliberately create a controlled test error and route it through the same capture flow.
  try { throw new Error("Demo test error: sample application action failed."); }
  catch (error) { window.dispatchEvent(new CustomEvent("bugtrack:caught-error", { detail: error })); }
});
window.addEventListener("error", event => {
  const err = event.error || new Error(event.message || "Unknown JavaScript error");
  if (!currentUser) return;
  const key = `bugtrack-last-error-${err.message}`;
  if (sessionStorage.getItem(key)) return;
  sessionStorage.setItem(key, "1");
  submitBug(null, true, { title: `Automatic error: ${String(err.message).slice(0,65)}`, description: `Captured JavaScript error\\nMessage: ${err.message}\\nFile: ${event.filename || "Unknown"}\\nLine: ${event.lineno || "Unknown"}`, priority: "High", module: "Automatic monitoring", automatic: true });
});
window.addEventListener("bugtrack:caught-error", event => {
  const err = event.detail;
  submitBug(null, true, { title: `Automatic error: ${String(err.message).slice(0,65)}`, description: `Captured JavaScript error\\nMessage: ${err.message}\\nSource: BugTrack demo error test`, priority: "High", module: "Automatic monitoring", automatic: true });
});
checkConnection();
