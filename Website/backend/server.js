const express = require("express");
const cors = require("cors");
const { Client } = require("ssh2");

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["POST"],
  })
);

app.use(express.json());

// Helper to exec command over SSH
function execCommand(conn, command) {
  return new Promise((resolve, reject) => {
    conn.exec(command, (err, stream) => {
      if (err) return reject(err);

      let stdout = "";
      let stderr = "";

      stream
        .on("close", (code, signal) => {
          resolve({ code, signal, stdout, stderr });
        })
        .on("data", (data) => {
          stdout += data.toString();
          console.log("STDOUT: " + data);
        })
        .stderr.on("data", (data) => {
          stderr += data.toString();
          console.error("STDERR: " + data);
        });
    });
  });
}

app.post("/api/login", async (req, res) => {
  const { name, password } = req.body;

  if (!name || !password) {
    return res.status(400).json({ message: "Name and password required" });
  }

  // Simple password check - replace with your auth logic!
  if (password !== "password") {
    return res.status(401).json({ message: "Incorrect password" });
  }

  const conn = new Client();

  conn
    .on("ready", async () => {
      console.log("SSH connected");

      try {
        const { code } = await execCommand(
          conn,
          "pgrep rws || nohup rws > /dev/null 2>&1 &"
        );

        console.log(`Command exited with code ${code}`);

        conn.end();

        return res.json({
          message: "Login successful, WebRTC streamer is running",
          streamUrl: "http://raspberrypi.local:8889",
        });
      } catch (err) {
        console.error("Failed to exec command:", err);
        conn.end();
        return res.status(500).json({ message: "Failed to start WebRTC stream" });
      }
    })
    .on("error", (err) => {
      console.error("SSH connection failed:", err.message);
      return res.status(500).json({ message: "SSH connection failed" });
    })
    .connect({
      host: "raspberrypi.local", // Or IP address if .local doesn't work
      port: 22,
      username: "pi",
      password: password,
    });
});

app.get("/", (req, res) => {
  res.send("Server is running");
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
