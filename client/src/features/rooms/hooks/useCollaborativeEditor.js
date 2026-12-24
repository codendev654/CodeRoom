
import { useEffect, useState } from "react";
import * as Y from "yjs";
import { WebsocketProvider } from "y-websocket";
import { MonacoBinding } from "y-monaco";

const userColors = [
  "#e06c75",
  "#61afef",
  "#98c379",
  "#c678dd",
  "#e5c07b",
  "#56b6c2"
];

export function useCollaborativeEditor({
  editor,
  roomId,
  language,
  initialCode
}) {
  const [code, setCode] = useState(initialCode);

  const [connectionStatus, setConnectionStatus] =
    useState("disconnected");

  const [isSynced, setIsSynced] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [remotePointers, setRemotePointers] = useState([]);

  const [localUser] = useState(() => ({
    name: `User-${Math.floor(1000 + Math.random() * 9000)}`,
    color:
      userColors[Math.floor(Math.random() * userColors.length)],
    avatar: null
  }));

  useEffect(() => {
    if (!editor || !roomId) return;

    const model = editor.getModel();
    const editorNode = editor.getDomNode();

    const pointerContainer =
      editorNode?.closest(".editor-container") || editorNode;

    if (!model || !editorNode || !pointerContainer) return;

    // Create Yjs document.
    const ydoc = new Y.Doc();

    // Keep editor read-only until initial synchronization.
    editor.updateOptions({ readOnly: true });

    // Connect WebSocket provider.
    const provider = new WebsocketProvider(
      "ws://localhost:4000",
      roomId,
      ydoc
    );

    // Shared text.
    const yText = ydoc.getText(`code-${language}`);

    // Publish local user.
    provider.awareness.setLocalStateField(
      "user",
      localUser
    );

    // Monaco binding is created after synchronization.
    let binding = null;

    // Track code changes.
    const handleTextChange = () => {
      setCode(yText.toString());
    };

    yText.observe(handleTextChange);

    // Connection status.
    const handleStatus = ({ status }) => {
      setConnectionStatus(status);
    };

    provider.on("status", handleStatus);

    // Initial synchronization.
    const handleSync = (synced) => {
      setIsSynced(synced);

      if (!synced) {
        editor.updateOptions({ readOnly: true });
        return;
      }

      // Insert starter code only if the shared document is empty.
      if (yText.length === 0 && initialCode) {
        ydoc.transact(() => {
          if (yText.length === 0) {
            yText.insert(0, initialCode);
          }
        });
      }

      // Create binding only once, after initial sync.
      if (!binding) {
        binding = new MonacoBinding(
          yText,
          model,
          new Set([editor]),
          provider.awareness
        );
      }

      setCode(yText.toString());

      editor.updateOptions({ readOnly: false });

      console.log("Yjs synchronized:", {
        roomId,
        language,
        length: yText.length
      });
    };

    provider.on("sync", handleSync);

    // Online users and remote pointers.
    const handleAwarenessChange = () => {
      const states = Array.from(
        provider.awareness.getStates().entries()
      );

      const users = states
        .filter(([, state]) => state.user)
        .map(([clientId, state]) => ({
          clientId,
          name: state.user.name || "Anonymous",
          color: state.user.color || "#6366f1",
          avatar: state.user.avatar || null,
          isCurrentUser: clientId === ydoc.clientID
        }));

      const pointers = states
        .filter(([clientId, state]) => (
          clientId !== ydoc.clientID &&
          state.user &&
          state.pointer?.visible
        ))
        .map(([clientId, state]) => ({
          clientId,
          name: state.user.name || "Anonymous",
          color: state.user.color || "#6366f1",
          x: state.pointer.x,
          y: state.pointer.y
        }));

      setOnlineUsers(users);
      setRemotePointers(pointers);
    };

    provider.awareness.on(
      "change",
      handleAwarenessChange
    );

    handleAwarenessChange();

    // Mouse pointer tracking.
    let pendingPointer = null;
    let animationFrame = null;

    const handlePointerMove = (event) => {
      const rect = pointerContainer.getBoundingClientRect();

      if (!rect.width || !rect.height) return;

      pendingPointer = {
        x: Math.max(
          0,
          Math.min(1, (event.clientX - rect.left) / rect.width)
        ),
        y: Math.max(
          0,
          Math.min(1, (event.clientY - rect.top) / rect.height)
        )
      };

      if (animationFrame !== null) return;

      animationFrame = requestAnimationFrame(() => {
        if (pendingPointer) {
          provider.awareness.setLocalStateField(
            "pointer",
            {
              ...pendingPointer,
              visible: true
            }
          );
        }

        animationFrame = null;
      });
    };

    const handlePointerLeave = () => {
      if (animationFrame !== null) {
        cancelAnimationFrame(animationFrame);
        animationFrame = null;
      }

      pendingPointer = null;

      provider.awareness.setLocalStateField(
        "pointer",
        {
          visible: false
        }
      );
    };

    pointerContainer.addEventListener(
      "mousemove",
      handlePointerMove
    );

    pointerContainer.addEventListener(
      "mouseleave",
      handlePointerLeave
    );

    // Initial state.
    setConnectionStatus("connecting");
    setIsSynced(false);

    return () => {
      pointerContainer.removeEventListener(
        "mousemove",
        handlePointerMove
      );

      pointerContainer.removeEventListener(
        "mouseleave",
        handlePointerLeave
      );

      if (animationFrame !== null) {
        cancelAnimationFrame(animationFrame);
      }

      provider.awareness.off(
        "change",
        handleAwarenessChange
      );

      provider.off("status", handleStatus);
      provider.off("sync", handleSync);

      yText.unobserve(handleTextChange);

      binding?.destroy();

      provider.destroy();
      ydoc.destroy();

      // Restore editor state during cleanup.
      editor.updateOptions({ readOnly: false });

      setOnlineUsers([]);
      setRemotePointers([]);
      setIsSynced(false);
      setConnectionStatus("disconnected");
    };
  }, [editor, roomId, language, initialCode, localUser]);

  return {
    code,
    connectionStatus,
    isSynced,
    localUser,
    onlineUsers,
    remotePointers
  };
}
