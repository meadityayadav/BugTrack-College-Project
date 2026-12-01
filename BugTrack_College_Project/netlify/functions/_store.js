const { getStore } = require("@netlify/blobs");

const USERS = [
  { email: "admin@bugtrack.demo", password: "Admin123!", name: "Demo Admin", role: "admin" },
  { email: "user@bugtrack.demo", password: "User123!", name: "Demo User", role: "user" },
  { email: "dev@bugtrack.demo", password: "Dev123!", name: "Demo Developer", role: "developer" }
];

function store() {
  return getStore({ name: "bugtrack-data", consistency: "strong" });
}
async function allBugs() {
  const s = store();
  let bugs = await s.get("bugs", { type: "json" });
  if (!Array.isArray(bugs)) {
    const now = new Date().toISOString();
    bugs = [
      { id: "BUG-1001", title: "Login button not responding", description: "Clicking the login button does not submit the form in the sample test scenario.", module: "Login page", priority: "High", status: "Open", reporterEmail: "user@bugtrack.demo", reporterName: "Demo User", assigneeEmail: "", assigneeName: "", automatic: false, comments: [], createdAt: now, updatedAt: now },
      { id: "BUG-1002", title: "Dashboard alignment issue", description: "The dashboard cards are not aligned properly on a smaller screen.", module: "Dashboard", priority: "Medium", status: "In Progress", reporterEmail: "user@bugtrack.demo", reporterName: "Demo User", assigneeEmail: "dev@bugtrack.demo", assigneeName: "Demo Developer", automatic: false, comments: [{author:"Demo Developer",text:"Investigating the responsive layout.",createdAt:now}], createdAt: now, updatedAt: now }
    ];
    await s.setJSON("bugs", bugs);
  }
  return bugs;
}
async function saveBugs(bugs) { await store().setJSON("bugs", bugs); }
module.exports = { USERS, allBugs, saveBugs };