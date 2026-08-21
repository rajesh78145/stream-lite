const rooms = new Map();

export const registerWatchPartySocket = (io) => {
  io.on("connection", (socket) => {
    console.log("Watch Party socket connected:", socket.id);

    socket.on("watch-party:join", ({ roomId, user }) => {
      console.log("WATCH PARTY JOIN EVENT:", {
        socketId: socket.id,
        roomId,
        user,
      });

      if (!roomId) {
        console.log("Watch Party join rejected: missing roomId");
        return;
      }

      socket.join(roomId);

      if (!rooms.has(roomId)) {
        rooms.set(roomId, {
          hostSocketId: socket.id,
          hostUserId: user?.id || null,
          participants: new Map(),
          video: null,
          playing: false,
          currentTime: 0,
          updatedAt: Date.now(),
          chatMessages: [],
        });
      }

      const room = rooms.get(roomId);
      // A returning host keeps ownership after refreshing/reconnecting.
      if (room.hostUserId && user?.id === room.hostUserId) {
        room.hostSocketId = socket.id;
      }

      room.participants.set(socket.id, {
        socketId: socket.id,
        userId: user?.id || null,
        name: user?.name || "Guest",
        isHost: user?.id === room.hostUserId,
      });

      const participants = Array.from(room.participants.values());

      socket.emit("watch-party:existing-participants", {
        participants: participants.filter(
          (participant) => participant.socketId !== socket.id,
        ),
      });

      io.to(roomId).emit("watch-party:participants", {
        participants,
        hostSocketId: room.hostSocketId,
        hostUserId: room.hostUserId,
      });

      socket.emit("watch-party:joined", {
        roomId,
        participants,
        hostSocketId: room.hostSocketId,
        hostUserId: room.hostUserId,
        video: room.video,
        playing: room.playing,
        currentTime: room.currentTime,
        updatedAt: room.updatedAt,
        chatMessages: room.chatMessages.slice(-100),
      });

      const syncCurrentTime = room.playing
        ? room.currentTime + (Date.now() - room.updatedAt) / 1000
        : room.currentTime;

      io.to(roomId).emit("watch-party:state-sync", {
        video: room.video,
        playing: room.playing,
        currentTime: syncCurrentTime,
        updatedAt: Date.now(),
      });

      // Tell existing users that a new participant joined.
      socket.to(roomId).emit("watch-party:user-joined", {
        socketId: socket.id,
        user: {
          id: user?.id || null,
          name: user?.name || "Guest",
        },
      });

      console.log("WATCH PARTY PARTICIPANTS:", participants);

      console.log(`Socket ${socket.id} joined Watch Party ${roomId}`);
    });

    /*
     * HOST VIDEO SELECTION
     */
    socket.on("watch-party:video-select", ({ roomId, video }) => {
      if (!roomId || !video) {
        return;
      }

      const room = rooms.get(roomId);

      if (!room) {
        socket.emit("watch-party:error", {
          message: "Watch Party room not found.",
        });
        return;
      }

      // Only the current host can change the shared video.
      if (socket.id !== room.hostSocketId) {
        socket.emit("watch-party:error", {
          message: "Only the host can change the video.",
        });
        return;
      }

      room.video = video;
      room.playing = false;
      room.currentTime = 0;
      room.updatedAt = Date.now();

      io.to(roomId).emit("watch-party:video-selected", {
        video: room.video,
        playing: room.playing,
        currentTime: room.currentTime,
        updatedAt: room.updatedAt,
      });

      console.log(
        `Host ${socket.id} selected video in Watch Party ${roomId}:`,
        video.title,
      );
    });

    /*
     * HOST PLAYBACK CONTROL
     */

    socket.on("watch-party:play", ({ roomId, currentTime }) => {
      const room = rooms.get(roomId);

      if (!room || socket.id !== room.hostSocketId) {
        return;
      }

      room.playing = true;
      room.currentTime = Number(currentTime) || 0;
      room.updatedAt = Date.now();

      io.to(roomId).emit("watch-party:play", {
        currentTime: room.currentTime,
        updatedAt: room.updatedAt,
      });
    });

    socket.on("watch-party:pause", ({ roomId, currentTime }) => {
      const room = rooms.get(roomId);

      if (!room || socket.id !== room.hostSocketId) {
        return;
      }

      room.playing = false;
      room.currentTime = Number(currentTime) || 0;
      room.updatedAt = Date.now();

      io.to(roomId).emit("watch-party:pause", {
        currentTime: room.currentTime,
        updatedAt: room.updatedAt,
      });
    });

    socket.on("watch-party:seek", ({ roomId, currentTime }) => {
      const room = rooms.get(roomId);

      if (!room || socket.id !== room.hostSocketId) {
        return;
      }

      room.currentTime = Number(currentTime) || 0;
      room.updatedAt = Date.now();

      io.to(roomId).emit("watch-party:seek", {
        currentTime: room.currentTime,
        playing: room.playing,
        updatedAt: room.updatedAt,
      });
    });

    /*
     * WebRTC OFFER
     */
    socket.on(
      "watch-party:offer",
      ({ targetSocketId, offer, type = "media" }) => {
        if (!targetSocketId || !offer) {
          return;
        }

        io.to(targetSocketId).emit("watch-party:offer", {
          fromSocketId: socket.id,
          offer,
          type,
        });
      },
    );

    /*
     * WebRTC ANSWER
     */
    socket.on("watch-party:answer", ({ targetSocketId, answer }) => {
      if (!targetSocketId || !answer) {
        return;
      }

      io.to(targetSocketId).emit("watch-party:answer", {
        fromSocketId: socket.id,
        answer,
      });
    });

    socket.on("watch-party:chat-send", ({ roomId, text }) => {
      if (!roomId || typeof text !== "string") {
        return;
      }

      const messageText = text.trim();

      if (!messageText || messageText.length > 500) {
        return;
      }

      const room = rooms.get(roomId);
      const participant = room?.participants.get(socket.id);

      if (!room || !participant) {
        return;
      }

      const message = {
        id: `${Date.now()}-${socket.id}`,
        socketId: socket.id,
        userId: participant.userId,
        name: participant.name,
        text: messageText,
        createdAt: Date.now(),
      };

      room.chatMessages.push(message);

      if (room.chatMessages.length > 100) {
        room.chatMessages.splice(0, room.chatMessages.length - 100);
      }

      io.to(roomId).emit("watch-party:chat-message", message);
    });

    socket.on("watch-party:screen-start", ({ roomId, streamId }) => {
      if (!roomId || !streamId) {
        return;
      }

      socket.to(roomId).emit("watch-party:screen-start", {
        socketId: socket.id,
        streamId,
      });
    });

    socket.on("watch-party:screen-stop", ({ roomId }) => {
      if (!roomId) {
        return;
      }

      socket.to(roomId).emit("watch-party:screen-stop", {
        socketId: socket.id,
      });
    });

    /*
     * WebRTC ICE CANDIDATE
     */
    socket.on("watch-party:ice-candidate", ({ targetSocketId, candidate }) => {
      if (!targetSocketId || !candidate) {
        return;
      }

      io.to(targetSocketId).emit("watch-party:ice-candidate", {
        fromSocketId: socket.id,
        candidate,
      });
    });

    socket.on("watch-party:leave", ({ roomId }, callback) => {
      leaveRoom(socket, roomId, io, true);

      if (typeof callback === "function") {
        callback({ success: true });
      }
    });

    socket.on("disconnect", () => {
      disconnectParticipant(socket, io);

      console.log("Watch Party socket disconnected:", socket.id);
    });
  });
};

const leaveRoom = (socket, roomId, io, intentional = false) => {
  if (!roomId || !rooms.has(roomId)) {
    return;
  }

  const room = rooms.get(roomId);
  const participant = room.participants.get(socket.id);

  if (!participant) {
    return;
  }

  /*
   * Host intentionally left:
   * close the entire Watch Party.
   */
  if (intentional && socket.id === room.hostSocketId) {
    io.to(roomId).emit("watch-party:closed", {
      reason: "The host ended the Watch Party.",
    });

    rooms.delete(roomId);
    socket.leave(roomId);

    console.log(`Watch Party ${roomId} closed by host.`);
    return;
  }

  /*
   * Normal participant leave.
   */
  room.participants.delete(socket.id);
  socket.leave(roomId);

  io.to(roomId).emit("watch-party:user-left", {
    socketId: socket.id,
  });

  const participants = Array.from(room.participants.values());

  io.to(roomId).emit("watch-party:participants", {
    participants,
    hostSocketId: room.hostSocketId,
    hostUserId: room.hostUserId,
  });

  /*
   * Do NOT change host on normal leave/disconnect.
   * The host account owns the room.
   */
};

const disconnectParticipant = (socket, io) => {
  for (const [roomId, room] of rooms.entries()) {
    if (!room.participants.has(socket.id)) {
      continue;
    }

    room.participants.delete(socket.id);

    /*
     * Important:
     * A socket disconnect is NOT treated as leaving the room.
     * This allows the host to refresh without losing:
     * - host ownership
     * - selected video
     * - playback state
     */
    io.to(roomId).emit("watch-party:user-left", {
      socketId: socket.id,
    });

    const participants = Array.from(room.participants.values());

    io.to(roomId).emit("watch-party:participants", {
      participants,
      hostSocketId: room.hostSocketId,
      hostUserId: room.hostUserId,
    });

    console.log(`Socket ${socket.id} disconnected from Watch Party ${roomId}`);
  }
};
