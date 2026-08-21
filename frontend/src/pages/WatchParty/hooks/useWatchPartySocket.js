import { useCallback, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.replace("/api", "")
  : "http://localhost:5000";

export const useWatchPartySocket = (roomId, user) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [participants, setParticipants] = useState([]);
  const [joinedRoom, setJoinedRoom] = useState(null);
  const [roomClosed, setRoomClosed] = useState(false);
  const [roomClosedReason, setRoomClosedReason] = useState("");

  const [hostSocketId, setHostSocketId] = useState(null);
  const [hostUserId, setHostUserId] = useState(null);

  const [roomVideo, setRoomVideo] = useState(null);
  const [roomPlaying, setRoomPlaying] = useState(false);
  const [roomCurrentTime, setRoomCurrentTime] = useState(0);
  const [roomUpdatedAt, setRoomUpdatedAt] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);

  const socketRef = useRef(null);
  const isHost = Boolean(socket?.id && socket.id === hostSocketId);

  const joinRoom = useCallback(
    (socket) => {
      if (!roomId || !socket.connected) {
        return;
      }

      const fullName = user?.user_metadata?.full_name?.trim();

      const partyUser = {
        id: user?.id || null,
        name:
          fullName?.split(/\s+/)[0] || user?.email?.split("@")[0] || "Guest",
      };

      console.log("Watch Party: emitting join", {
        socketId: socket.id,
        roomId,
        user: partyUser,
      });

      socket.emit("watch-party:join", {
        roomId,
        user: partyUser,
      });
      
    },
    [roomId, user?.id, user?.user_metadata?.full_name, user?.email],
  );

  
  useEffect(() => {
    const socketInstance = io(SOCKET_URL, {
      transports: ["polling", "websocket"],
    });

    socketRef.current = socketInstance;

    const handleConnect = () => {
      console.log("Watch Party socket connected:", socketInstance.id);

      setSocket(socketInstance);
      setConnected(true);

      joinRoom(socketInstance);
    };

    const handleDisconnect = (reason) => {
      console.log("Watch Party socket disconnected:", reason);

      setConnected(false);
      setJoinedRoom(null);
      setParticipants([]);
      setHostSocketId(null);
      setHostUserId(null);
      setRoomVideo(null);
      setRoomPlaying(false);
      setRoomCurrentTime(0);
      setRoomUpdatedAt(null);
      setChatMessages([]);
    };

    const handleConnectError = (error) => {
      console.error("Watch Party socket error:", error);
    };

    const handleJoined = ({
      roomId: joinedRoomId,
      participants: roomParticipants,
      hostSocketId: joinedHostSocketId,
      hostUserId: joinedHostUserId,
      video,
      playing,
      currentTime,
      updatedAt,
      chatMessages: joinedChatMessages,
    }) => {
      console.log("Watch Party joined:", {
        roomId: joinedRoomId,
        participants: roomParticipants,
        hostSocketId: joinedHostSocketId,
        hostUserId: joinedHostUserId,
        video,
        playing,
        currentTime,
      });
      

      setJoinedRoom(joinedRoomId);
      setParticipants(roomParticipants || []);

      setHostSocketId(joinedHostSocketId || null);
      setHostUserId(joinedHostUserId || null);

      setRoomVideo(video || null);
      setRoomPlaying(Boolean(playing));
      setRoomCurrentTime(Number(currentTime) || 0);
      setRoomUpdatedAt(updatedAt || null);
      setChatMessages(joinedChatMessages || []);
    };

    const handleParticipants = ({
      participants: nextParticipants,
      hostSocketId: nextHostSocketId,
      hostUserId: nextHostUserId,
    }) => {
      setParticipants(nextParticipants || []);

      setHostSocketId(nextHostSocketId || null);
      setHostUserId(nextHostUserId || null);
    };

    const handleVideoSelected = ({
      video,
      playing,
      currentTime,
      updatedAt,
    }) => {
      setRoomVideo(video || null);
      setRoomPlaying(Boolean(playing));
      setRoomCurrentTime(Number(currentTime) || 0);
      setRoomUpdatedAt(updatedAt || null);
    };

    const handlePlay = ({ currentTime, updatedAt }) => {
      setRoomPlaying(true);
      setRoomCurrentTime(Number(currentTime) || 0);
      setRoomUpdatedAt(updatedAt || null);
    };

    const handlePause = ({ currentTime, updatedAt }) => {
      setRoomPlaying(false);
      setRoomCurrentTime(Number(currentTime) || 0);
      setRoomUpdatedAt(updatedAt || null);
    };

    const handleSeek = ({ currentTime, playing, updatedAt }) => {
      setRoomCurrentTime(Number(currentTime) || 0);

      if (typeof playing === "boolean") {
        setRoomPlaying(playing);
      }

      setRoomUpdatedAt(updatedAt || null);
    };

    const handleStateSync = ({ video, playing, currentTime, updatedAt }) => {
      setRoomVideo(video || null);
      setRoomPlaying(Boolean(playing));
      setRoomCurrentTime(Number(currentTime) || 0);
      setRoomUpdatedAt(updatedAt || null);
    };

    const handleChatMessage = (message) => {
      setChatMessages((current) => {
        if (current.some((item) => item.id === message.id)) {
          return current;
        }

        return [...current.slice(-99), message];
      });
    };

    const handleRoomClosed = ({ reason }) => {
      setRoomClosed(true);
      setRoomClosedReason(reason || "The Watch Party has been closed.");

      setJoinedRoom(null);
      setParticipants([]);
      setHostSocketId(null);
      setHostUserId(null);
      setRoomVideo(null);
      setRoomPlaying(false);
      setRoomCurrentTime(0);
      setRoomUpdatedAt(null);
      setChatMessages([]);
    };

    socketInstance.on("watch-party:closed", handleRoomClosed);
    socketInstance.on("connect", handleConnect);
    socketInstance.on("disconnect", handleDisconnect);
    socketInstance.on("connect_error", handleConnectError);

    socketInstance.on("watch-party:joined", handleJoined);

    socketInstance.on("watch-party:participants", handleParticipants);

    socketInstance.on("watch-party:video-selected", handleVideoSelected);

    socketInstance.on("watch-party:play", handlePlay);
    socketInstance.on("watch-party:pause", handlePause);
    socketInstance.on("watch-party:seek", handleSeek);
    socketInstance.on("watch-party:state-sync", handleStateSync);
    socketInstance.on("watch-party:chat-message", handleChatMessage);
    return () => {
      socketInstance.off("watch-party:chat-message", handleChatMessage);
      socketInstance.disconnect();
      socketRef.current = null;
    };
  }, [joinRoom]);

  const leaveRoom = useCallback(
    (onComplete) => {
      const socketInstance = socketRef.current;

      const finish = () => {
        setJoinedRoom(null);
        setParticipants([]);
        setConnected(false);

        setHostSocketId(null);
        setHostUserId(null);
        setRoomVideo(null);
        setRoomPlaying(false);
        setRoomCurrentTime(0);
        setRoomUpdatedAt(null);

        onComplete?.();
      };

      if (!socketInstance?.connected || !roomId) {
        finish();
        return;
      }

      socketInstance.emit("watch-party:leave", { roomId }, () => {
        finish();
      });
    },
    [roomId],
  );

  const playRoom = useCallback(
    (currentTime) => {
      const socketInstance = socketRef.current;

      if (!socketInstance?.connected || !roomId || !isHost) {
        return;
      }

      socketInstance.emit("watch-party:play", {
        roomId,
        currentTime,
      });
    },
    [roomId, isHost],
  );

  const pauseRoom = useCallback(
    (currentTime) => {
      const socketInstance = socketRef.current;

      if (!socketInstance?.connected || !roomId || !isHost) {
        return;
      }

      socketInstance.emit("watch-party:pause", {
        roomId,
        currentTime,
      });
    },
    [roomId, isHost],
  );

  const seekRoom = useCallback(
    (currentTime) => {
      const socketInstance = socketRef.current;

      if (!socketInstance?.connected || !roomId || !isHost) {
        return;
      }

      socketInstance.emit("watch-party:seek", {
        roomId,
        currentTime,
      });
    },
    [roomId, isHost],
  );

  const sendChatMessage = useCallback(
    (text) => {
      const socketInstance = socketRef.current;
      const messageText = String(text || "").trim();

      if (!socketInstance?.connected || !roomId || !messageText) {
        return false;
      }

      socketInstance.emit("watch-party:chat-send", {
        roomId,
        text: messageText.slice(0, 500),
      });

      return true;
    },
    [roomId],
  );

  return {
    socket,
    connected,
    participants,
    joinedRoom,

    hostSocketId,
    hostUserId,
    isHost,

    roomVideo,
    roomPlaying,
    roomCurrentTime,
    roomUpdatedAt,
    chatMessages,

    roomClosed,
    roomClosedReason,

    playRoom,
    pauseRoom,
    seekRoom,
    sendChatMessage,

    leaveRoom,
  };
};
