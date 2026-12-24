
import WebSocket, { WebSocketServer } from "ws";
import * as Y from "yjs";

import * as syncProtocol from "y-protocols/sync";
import {
  Awareness,
  applyAwarenessUpdate,
  encodeAwarenessUpdate,
  removeAwarenessStates,
} from "y-protocols/awareness";

import * as encoding from "lib0/encoding";
import * as decoding from "lib0/decoding";

import {
  loadYjsDocument,
  saveYjsDocument,
} from "../services/yjs.persistence.js";

const MESSAGE_SYNC = 0;
const MESSAGE_AWARENESS = 1;

const SAVE_DELAY = 1000;
const SNAPSHOT_INTERVAL = 5000;

const rooms = new Map();
const roomPromises = new Map();

// Queue MongoDB saves to prevent overlapping writes.
async function queueRoomSave(room) {
  const previousSave = room.saveQueue;

  let releaseQueue;

  room.saveQueue = new Promise((resolve) => {
    releaseQueue = resolve;
  });

  await previousSave;

  try {
    if (!room.dirty) return;

    const currentVersion = room.version;

    await saveYjsDocument(room.roomId, room.doc);

    if (room.version === currentVersion) {
      room.dirty = false;
    }
  } finally {
    releaseQueue();
  }
}

// Debounced document persistence.
function scheduleRoomSave(room) {
  if (room.saveTimer) {
    clearTimeout(room.saveTimer);
  }

  room.saveTimer = setTimeout(async () => {
    room.saveTimer = null;

    try {
      await queueRoomSave(room);
    } catch (error) {
      console.error(
        `Debounced save failed (${room.roomId}):`,
        error
      );
    }
  }, SAVE_DELAY);
}

// Load or create a room.
async function getRoom(roomId) {
  if (rooms.has(roomId)) {
    return rooms.get(roomId);
  }

  if (roomPromises.has(roomId)) {
    return roomPromises.get(roomId);
  }

  const roomPromise = (async () => {
    const doc = await loadYjsDocument(roomId);
    const awareness = new Awareness(doc);

    const room = {
      roomId,
      doc,
      awareness,
      connections: new Set(),
      saveTimer: null,
      saveQueue: Promise.resolve(),
      saveInterval: null,
      dirty: false,
      version: 0,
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

      room.dirty = true;
      room.version++;

      scheduleRoomSave(room);
    });

    // Broadcast awareness updates.
    awareness.on(
      "update",
      ({ added, updated, removed }, origin) => {
        const changedClients = [
          ...added,
          ...updated,
          ...removed,
        ];

        if (changedClients.length === 0) return;

        const encoder = encoding.createEncoder();

        encoding.writeVarUint(
          encoder,
          MESSAGE_AWARENESS
        );

        encoding.writeVarUint8Array(
          encoder,
          encodeAwarenessUpdate(
            awareness,
            changedClients
          )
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
      }
    );

    // Periodic background snapshots.
    room.saveInterval = setInterval(async () => {
      if (!room.dirty) return;

      try {
        await queueRoomSave(room);
      } catch (error) {
        console.error(
          `Periodic save failed (${roomId}):`,
          error
        );
      }
    }, SNAPSHOT_INTERVAL);

    rooms.set(roomId, room);

    return room;
  })();

  roomPromises.set(roomId, roomPromise);

  try {
    return await roomPromise;
  } finally {
    if (roomPromises.get(roomId) === roomPromise) {
      roomPromises.delete(roomId);
    }
  }
}

// Extract awareness client IDs.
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

// Initialize WebSocket server.
export function initializeWebSocketServer(httpServer) {
  const wss = new WebSocketServer({
    server: httpServer,
  });

  wss.on("connection", (ws, request) => {
    const url = new URL(request.url, "http://localhost");
    const roomId = decodeURIComponent(url.pathname.slice(1));

    if (!roomId) {
      ws.close(1008, "Room ID is required");
      return;
    }

    ws.on("error", (error) => {
      console.error("WebSocket error:", error);
    });

    let room = null;
    let isClosed = false;

    // Store messages received before the room is ready.
    const pendingMessages = [];

    ws.awarenessClientIds = new Set();

    // Handle incoming Yjs messages.
    const handleMessage = (message) => {
      // Do not lose messages while MongoDB loads.
      if (!room) {
        pendingMessages.push(message);
        return;
      }

      try {
        const data = Array.isArray(message)
          ? Buffer.concat(message)
          : message;

        const decoder = decoding.createDecoder(
          new Uint8Array(data)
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

          if (
            encoding.length(encoder) > 1 &&
            ws.readyState === WebSocket.OPEN
          ) {
            ws.send(encoding.toUint8Array(encoder));
          }
        } else if (messageType === MESSAGE_AWARENESS) {
          const update = decoding.readVarUint8Array(decoder);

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
    };

    // IMPORTANT: Register before awaiting MongoDB.
    ws.on("message", handleMessage);

    // Register disconnection handling immediately.
    ws.on("close", async () => {
      isClosed = true;

      if (!room) return;

      room.connections.delete(ws);

      removeAwarenessStates(
        room.awareness,
        Array.from(ws.awarenessClientIds),
        ws
      );

      if (room.connections.size === 0) {
        if (room.saveTimer) {
          clearTimeout(room.saveTimer);
          room.saveTimer = null;
        }

        try {
          await queueRoomSave(room);

          if (
            room.connections.size === 0 &&
            rooms.get(roomId) === room &&
            !roomPromises.has(roomId)
          ) {
            clearInterval(room.saveInterval);

            room.awareness.destroy();
            room.doc.destroy();

            rooms.delete(roomId);
          }
        } catch (error) {
          console.error(
            `Final room save failed (${roomId}):`,
            error
          );
        }
      }

      console.log(`Yjs disconnected: ${roomId}`);
    });

    // Initialize room asynchronously.
    const initializeConnection = async () => {
      try {
        const loadedRoom = await getRoom(roomId);

        if (
          isClosed ||
          ws.readyState !== WebSocket.OPEN
        ) {
          return;
        }

        room = loadedRoom;
        room.connections.add(ws);

        console.log(`Yjs connected: ${roomId}`);

        // Send initial document synchronization.
        const syncEncoder = encoding.createEncoder();

        encoding.writeVarUint(
          syncEncoder,
          MESSAGE_SYNC
        );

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

        // Process messages received during room loading.
        const messages = pendingMessages.splice(0);

        for (const message of messages) {
          handleMessage(message);
        }
      } catch (error) {
        console.error(
          `Room initialization failed (${roomId}):`,
          error
        );

        if (ws.readyState === WebSocket.OPEN) {
          ws.close(1011, "Room initialization failed");
        }
      }
    };

    initializeConnection();
  });

  console.log("Yjs WebSocket server initialized.");

  return wss;
}
