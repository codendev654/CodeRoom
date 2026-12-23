
import WebSocket, { WebSocketServer } from "ws";
import * as Y from "yjs";

import * as syncProtocol from "y-protocols/sync";
import {
  Awareness,
  applyAwarenessUpdate,
  encodeAwarenessUpdate,
  removeAwarenessStates
} from "y-protocols/awareness";

import * as encoding from "lib0/encoding";
import * as decoding from "lib0/decoding";

const MESSAGE_SYNC = 0;
const MESSAGE_AWARENESS = 1;

const rooms = new Map();

function getRoom(roomId) {
  if (rooms.has(roomId)) {
    return rooms.get(roomId);
  }

  const doc = new Y.Doc();
  const awareness = new Awareness(doc);

  const room = {
    doc,
    awareness,
    connections: new Set()
  };

  // Broadcast Yjs document updates.
  doc.on("update", (update, origin) => {
    const encoder = encoding.createEncoder();

    encoding.writeVarUint(encoder, MESSAGE_SYNC);
    syncProtocol.writeUpdate(encoder, update);

    const message = encoding.toUint8Array(encoder);

    room.connections.forEach((client) => {
      if (
        client !== origin &&
        client.readyState === WebSocket.OPEN
      ) {
        client.send(message);
      }
    });
  });

  // Broadcast user presence and cursor updates.
  awareness.on("update", ({ added, updated, removed }, origin) => {
    const changedClients = [
      ...added,
      ...updated,
      ...removed
    ];

    if (changedClients.length === 0) return;

    const encoder = encoding.createEncoder();

    encoding.writeVarUint(encoder, MESSAGE_AWARENESS);

    encoding.writeVarUint8Array(
      encoder,
      encodeAwarenessUpdate(awareness, changedClients)
    );

    const message = encoding.toUint8Array(encoder);

    room.connections.forEach((client) => {
      if (
        client !== origin &&
        client.readyState === WebSocket.OPEN
      ) {
        client.send(message);
      }
    });
  });

  rooms.set(roomId, room);

  return room;
}

function getAwarenessClientIds(update) {
  const decoder = decoding.createDecoder(update);
  const count = decoding.readVarUint(decoder);

  const clientIds = [];

  for (let i = 0; i < count; i++) {
    const clientId = decoding.readVarUint(decoder);

    decoding.readVarUint(decoder);
    decoding.readVarString(decoder);

    clientIds.push(clientId);
  }

  return clientIds;
}

export function initializeWebSocketServer(httpServer) {
  const wss = new WebSocketServer({
    server: httpServer
  });

  wss.on("connection", (ws, request) => {
    const url = new URL(
      request.url,
      "http://localhost"
    );

    const roomId = decodeURIComponent(
      url.pathname.slice(1)
    );

    if (!roomId) {
      ws.close(1008, "Room ID is required");
      return;
    }

    const room = getRoom(roomId);

    room.connections.add(ws);

    ws.awarenessClientIds = new Set();

    console.log(`Yjs connected: ${roomId}`);

    // Initial document synchronization.
    const syncEncoder = encoding.createEncoder();

    encoding.writeVarUint(syncEncoder, MESSAGE_SYNC);

    syncProtocol.writeSyncStep1(
      syncEncoder,
      room.doc
    );

    ws.send(encoding.toUint8Array(syncEncoder));

    // Send existing users to the new connection.
    const existingClients = Array.from(
      room.awareness.getStates().keys()
    );

    if (existingClients.length > 0) {
      const awarenessEncoder = encoding.createEncoder();

      encoding.writeVarUint(
        awarenessEncoder,
        MESSAGE_AWARENESS
      );

      encoding.writeVarUint8Array(
        awarenessEncoder,
        encodeAwarenessUpdate(
          room.awareness,
          existingClients
        )
      );

      ws.send(
        encoding.toUint8Array(awarenessEncoder)
      );
    }

    ws.on("message", (message) => {
      try {
        const decoder = decoding.createDecoder(
          new Uint8Array(message)
        );

        const messageType = decoding.readVarUint(decoder);

        if (messageType === MESSAGE_SYNC) {
          const encoder = encoding.createEncoder();

          encoding.writeVarUint(
            encoder,
            MESSAGE_SYNC
          );

          syncProtocol.readSyncMessage(
            decoder,
            encoder,
            room.doc,
            ws
          );

          if (encoding.length(encoder) > 1) {
            ws.send(encoding.toUint8Array(encoder));
          }
        }

        else if (messageType === MESSAGE_AWARENESS) {
          const update = decoding.readVarUint8Array(
            decoder
          );

          const clientIds = getAwarenessClientIds(update);

          clientIds.forEach((id) => {
            ws.awarenessClientIds.add(id);
          });

          applyAwarenessUpdate(
            room.awareness,
            update,
            ws
          );
        }

      } catch (error) {
        console.error("Yjs message error:", error);
      }
    });

    ws.on("close", () => {
      room.connections.delete(ws);

      removeAwarenessStates(
        room.awareness,
        Array.from(ws.awarenessClientIds),
        ws
      );

      // Remove empty rooms.
      if (room.connections.size === 0) {
        room.awareness.destroy();
        room.doc.destroy();
        rooms.delete(roomId);
      }

      console.log(`Yjs disconnected: ${roomId}`);
    });

    ws.on("error", (error) => {
      console.error("WebSocket error:", error);
    });
  });

  console.log("Yjs WebSocket server initialized.");

  return wss;
}
