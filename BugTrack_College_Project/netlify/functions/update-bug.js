const { allBugs, saveBugs, USERS } = require("./_store");
const json = (statusCode, data) => ({ statusCode, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });

exports.handler = async (event) => {
  if (event.httpMethod !== "PATCH") return json(405, { error: "Method not allowed" });
  try {
    const id = event.queryStringParameters?.id;
    if (!id) return json(400, { error: "Bug ID is required" });
    const body = JSON.parse(event.body || "{}");
    const bugs = await allBugs();
    const bug = bugs.find(b => b.id === id);
    if (!bug) return json(404, { error: "Bug not found" });
    if (["Open","In Progress","Resolved"].includes(body.status)) bug.status = body.status;
    if (["Low","Medium","High","Critical"].includes(body.priority)) bug.priority = body.priority;
    if (Object.prototype.hasOwnProperty.call(body, "assigneeEmail")) {
      const dev = USERS.find(u => u.email === body.assigneeEmail && u.role === "developer");
      bug.assigneeEmail = dev ? dev.email : "";
      bug.assigneeName = dev ? dev.name : "";
    }
    if (body.comment && String(body.comment).trim()) {
      bug.comments = bug.comments || [];
      bug.comments.push({ author: "Project team", text: String(body.comment).slice(0, 1000), createdAt: new Date().toISOString() });
    }
    bug.updatedAt = new Date().toISOString();
    await saveBugs(bugs);
    return json(200, { bug });
  } catch (e) { return json(500, { error: e.message || "Server error" }); }
};