const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const PORT = 3000;
const USERS_FILE = path.join(__dirname, "users.json");

function ensureUsersFile() {
  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, JSON.stringify([], null, 2), "utf8");
  }
}

function readUsers() {
  ensureUsersFile();
  const raw = fs.readFileSync(USERS_FILE, "utf8").trim();
  if (!raw) return [];
  return JSON.parse(raw);
}

function writeUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), "utf8");
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(payload));
}

function parseRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });
    req.on("end", () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const { method, url } = req;
  const cleanUrl = url.split("?")[0];

  try {
    if (method === "POST" && cleanUrl === "/user") {
      const { name, age, email } = await parseRequestBody(req);
      const users = readUsers();

      const emailExists = users.some(
        (u) => u.email.toLowerCase() === String(email).toLowerCase()
      );
      if (emailExists) {
        return sendJson(res, 409, { message: "Email already exists." });
      }

      const nextId =
        users.length > 0
          ? Math.max(...users.map((u) => Number(u.id) || 0)) + 1
          : 1;

      const newUser = {
        id: nextId,
        name,
        age,
        email,
      };

      users.push(newUser);
      writeUsers(users);

      return sendJson(res, 201, { message: "User added successfully." });
    }

    if (method === "GET" && cleanUrl === "/user") {
      const users = readUsers();
      return sendJson(res, 200, users);
    }

    const userIdMatch = cleanUrl.match(/^\/user\/(\d+)$/);
    if (userIdMatch) {
      const userId = Number(userIdMatch[1]);
      const users = readUsers();
      const userIndex = users.findIndex((u) => Number(u.id) === userId);

      if (method === "PATCH") {
        if (userIndex === -1) {
          return sendJson(res, 404, { message: "User ID not found." });
        }

        const updates = await parseRequestBody(req);
        if (updates.email) {
          const duplicateEmail = users.some(
            (u, idx) =>
              idx !== userIndex &&
              u.email.toLowerCase() === String(updates.email).toLowerCase()
          );
          if (duplicateEmail) {
            return sendJson(res, 409, { message: "Email already exists." });
          }
          users[userIndex].email = updates.email;
        }

        if (updates.name !== undefined) {
          users[userIndex].name = updates.name;
        }

        if (updates.age !== undefined) {
          users[userIndex].age = updates.age;
        }

        writeUsers(users);
        return sendJson(res, 200, {
          message: "User age updated successfully.",
        });
      }

      if (method === "DELETE") {
        if (userIndex === -1) {
          return sendJson(res, 404, { message: "User ID not found." });
        }

        users.splice(userIndex, 1);
        writeUsers(users);
        return sendJson(res, 200, { message: "User deleted successfully." });
      }

      if (method === "GET") {
        if (userIndex === -1) {
          return sendJson(res, 404, { message: "User not found." });
        }

        return sendJson(res, 200, users[userIndex]);
      }
    }

    return sendJson(res, 404, { message: "Route not found." });
  } catch (err) {
    return sendJson(res, 400, { message: "Invalid request or JSON body." });
  }
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});