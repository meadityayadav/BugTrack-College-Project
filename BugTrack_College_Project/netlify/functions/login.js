const { USERS } = require("./_store");
exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return { statusCode: 405, body: "Method not allowed" };
  try {
    const { email, password } = JSON.parse(event.body || "{}");
    const user = USERS.find(u => u.email.toLowerCase() === String(email).toLowerCase() && u.password === password);
    if (!user) return { statusCode: 401, body: JSON.stringify({ error: "Invalid email or password" }) };
    const { password: _secret, ...safeUser } = user;
    return { statusCode: 200, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ user: safeUser }) };
  } catch { return { statusCode: 400, body: JSON.stringify({ error: "Invalid request" }) }; }
};