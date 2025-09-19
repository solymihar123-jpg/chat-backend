import { WebSocketServer } from "ws";

const PORT = process.env.PORT || 8080;

const wss = new WebSocketServer({ port: PORT });

console.log(`🚀 WebSocket server running on ws://localhost:${PORT}`);
wss.on("connection", (ws) => {
console.log("New client connected");

ws.on("message", (msg) => {
  let data;
  try {
    data = JSON.parse(msg.toString());
  } catch {
    console.error("❌ Bad JSON:", msg.toString());
    return;
  }

  // ✅ Handle edit
  if (data.type === "edit" && data.id && data.text !== undefined) {
    console.log("✏️ Edit request:", data);
    wss.clients.forEach((client) => {
      if (client.readyState === 1) {
        client.send(
          JSON.stringify({
            type: "edit",
            id: data.id,
            text: data.text,
            editedAt: data.editedAt ?? Date.now(), // 👈 forward timestamp
          })
        );
      }
    });
    return;
  }

  // ✅ Handle delete
  if (data.type === "delete" && data.id) {
    console.log("🗑 Delete request:", data);
    wss.clients.forEach((client) => {
      if (client.readyState === 1) {
        client.send(
          JSON.stringify({
            type: "delete",
            id: data.id,
            clearReactions: true, // 👈 optional hint
          })
        );
      }
    });
    return;
  }


  // ✅ Handle delivery receipt
  if (data.type === "delivered" && data.id) {
    console.log("📩 Delivered receipt:", data);
    wss.clients.forEach((client) => {
      if (client.readyState === 1) {
        client.send(
          JSON.stringify({
            type: "delivered",
            id: data.id,
          })
        );
      }
    });
    return;
  }

  // ✅ Handle seen receipt
  if (data.type === "seen" && data.id) {
    console.log("👀 Seen receipt:", data);
    wss.clients.forEach((client) => {
      if (client.readyState === 1) {
        client.send(
          JSON.stringify({
            type: "seen",
            id: data.id,
          })
        );
      }
    });
    return;
  }

  // ✅ Reaction event
  if (data.type === "reaction" && data.id && data.emoji && data.userId) {
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(JSON.stringify({
        type: "reaction",
        id: data.id,
        emoji: data.emoji,
        userId: data.userId,
      }));
    }
  });
  return;
}


  // ✅ Otherwise, broadcast as normal chat message
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(JSON.stringify(data));
    }
  });
});

  ws.on("close", () => {
    console.log("Client disconnected");
  });
});

console.log("🚀 WebSocket server running on wss://solymihar.onrender.com");
