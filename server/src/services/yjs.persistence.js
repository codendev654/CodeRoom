
import * as Y from "yjs";
import Room from "../models/room.models.js";

export const loadYjsDocument = async (roomId) => {
  const room = await Room.findOne({ roomId });

  const ydoc = new Y.Doc();

  if (room?.document) {
    Y.applyUpdate(
      ydoc,
      new Uint8Array(room.document)
    );
  }

  return ydoc;
};

export const saveYjsDocument = async (roomId, ydoc) => {
  const document = Buffer.from(
    Y.encodeStateAsUpdate(ydoc)
  );

  return Room.findOneAndUpdate(
    { roomId },
    {
      $set: { document }
    },
    {
      upsert: true,
      returnDocument: "after",
      setDefaultsOnInsert: true
    }
  );
};
