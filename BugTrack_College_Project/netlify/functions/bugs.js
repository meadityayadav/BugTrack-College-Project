const { allBugs, saveBugs } = require("./_store");
const USERS = require("./_store").USERS;
const json = (statusCode, data) => ({ statusCode, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });

exports.handler = async (event) => {
  try {
    if (event.httpMethod === "GET") return json(200, { bugs: await allBugs() });
    if (event.httpMethod === "POST") {
      const body = JSON.parse(event.body || "{}");
      if (!body.title || !body.description) return json(400, { error: "Title and description are required" });
      const requestedEmail = event.headers["x-demo-user"] || "user@bugtrack.demo";
      const reporter = USERS.find(u => u.email === requestedEmail && u.role !== "developer") || USERS[1];
      const bugs = await allBugs();
      const next = Math.max(1000, ...bugs.map(b => Number(String(b.id).replace(/\D/g, "")) || 1000)) + 1;
      const now = new Date().toISOString();
      const bug = {
        id: `BUG-${next}`, title: String(body.title).slice(0, 90), description: String(body.description).slice(0, 3000),
        module: String(body.module || "General").slice(0, 80),
        priority: ["Low","Medium","High","Critical"].includes(body.priority) ? body.priority : "Medium",
        status: "Open", reporterEmail: reporter.email, reporterName: reporter.name,
        assigneeEmail: "", assigneeName: "", automatic: !!body.automatic, comments: [], createdAt: now, updatedAt: now
      };
      bugs.unshift(bug); await saveBugs(bugs); return json(201, { bug });
    }
    return json(405, { error: "Method not allowed" });
  } catch (e) { return json(500, { error: e.message || "Server error" }); }
};