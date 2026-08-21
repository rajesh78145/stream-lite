import { useCallback, useEffect, useRef, useState } from "react";

const ICE_SERVERS = {
  iceServers: [
    {
      urls: "stun:stun.l.google.com:19302",
    },
  ],
};

export const useWatchPartyWebRTC = ({ socket, participants, roomId }) => {
  const localStreamRef = useRef(null);
  const peersRef = useRef(new Map());
  const screenStreamRef = useRef(null);
  const screenSharersRef = useRef(new Map());

  const [localStream, setLocalStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState({});
  const [screenStream, setScreenStream] = useState(null);
  const [remoteScreenStreams, setRemoteScreenStreams] = useState({});

  const createPeerConnection = useCallback(
    (remoteSocketId) => {
      if (!socket) {
        return null;
      }

      const existingPeer = peersRef.current.get(remoteSocketId);

      if (existingPeer) {
        return existingPeer;
      }

      const peer = new RTCPeerConnection(ICE_SERVERS);
      peer.addTransceiver("audio", {
        direction: "sendrecv",
      });

      peer.addTransceiver("video", {
        direction: "sendrecv",
      });

      const stream = localStreamRef.current;

      if (stream) {
        stream.getTracks().forEach((track) => {
          track.contentHint = "detail";
          peer.addTrack(track, stream);
        });
      }

      const currentScreenStream = screenStreamRef.current;

      if (currentScreenStream) {
        currentScreenStream.getTracks().forEach((track) => {
          peer.addTrack(track, currentScreenStream);
        });
      }

      peer.onicecandidate = (event) => {
        if (!event.candidate) {
          return;
        }

        socket.emit("watch-party:ice-candidate", {
          targetSocketId: remoteSocketId,
          candidate: event.candidate,
        });
      };

      peer.ontrack = (event) => {
        const [remoteStream] = event.streams;

        if (!remoteStream) {
          return;
        }

        const expectedScreenStreamId =
          screenSharersRef.current.get(remoteSocketId);

        if (
          expectedScreenStreamId &&
          remoteStream.id === expectedScreenStreamId
        ) {
          setRemoteScreenStreams((current) => ({
            ...current,
            [remoteSocketId]: remoteStream,
          }));

          return;
        }

        setRemoteStreams((current) => ({
          ...current,
          [remoteSocketId]: remoteStream,
        }));
      };
      peer.onconnectionstatechange = () => {
        const state = peer.connectionState;

        if (
          state === "failed" ||
          state === "closed" ||
          state === "disconnected"
        ) {
          peer.close();
          peersRef.current.delete(remoteSocketId);

          setRemoteStreams((current) => {
            const next = { ...current };
            delete next[remoteSocketId];
            return next;
          });
        }
      };

      peersRef.current.set(remoteSocketId, peer);

      return peer;
    },
    [socket],
  );

  const enableMediaTrack = useCallback(
    async (kind) => {
      let stream = localStreamRef.current;

      const existingTrack = stream
        ?.getTracks()
        .find((track) => track.kind === kind && track.readyState === "live");

      if (existingTrack) {
        existingTrack.enabled = true;
        return existingTrack;
      }

      const newStream = await navigator.mediaDevices.getUserMedia({
        audio: kind === "audio",
        video: kind === "video",
      });

      const newTrack = newStream
        .getTracks()
        .find((track) => track.kind === kind);

      if (!newTrack) {
        newStream.getTracks().forEach((track) => track.stop());
        throw new Error(`Unable to create ${kind} track.`);
      }

      if (!stream) {
        stream = new MediaStream();
        localStreamRef.current = stream;
      }

      // Remove the old ended track of the same kind.
      stream
        .getTracks()
        .filter((track) => track.kind === kind)
        .forEach((track) => stream.removeTrack(track));

      stream.addTrack(newTrack);
      setLocalStream(stream);

      // IMPORTANT:
      // Put the new microphone/camera track into every existing peer.
      for (const [remoteSocketId, peer] of peersRef.current.entries()) {
        const sender = peer
          .getSenders()
          .find((item) => item.track?.kind === kind);

        if (sender) {
          await sender.replaceTrack(newTrack);
        } else {
          peer.addTrack(newTrack, stream);

          const offer = await peer.createOffer();
          await peer.setLocalDescription(offer);

          socket?.emit("watch-party:offer", {
            targetSocketId: remoteSocketId,
            offer,
            type: "media",
          });
        }
      }

      return newTrack;
    },
    [socket],
  );

  const disableMediaTrack = useCallback((kind) => {
    const stream = localStreamRef.current;

    if (!stream) {
      return;
    }

    const track = stream.getTracks().find((item) => item.kind === kind);

    if (!track) {
      return;
    }

    // Do NOT stop the track.
    // Disable it so the existing WebRTC sender remains valid.
    track.enabled = false;
  }, []);

  const stopScreenShare = useCallback(() => {
    const stream = screenStreamRef.current;

    if (!stream) {
      return;
    }

    stream.getTracks().forEach((track) => {
      track.stop();
    });

    screenStreamRef.current = null;
    setScreenStream(null);

    socket?.emit("watch-party:screen-stop", {
      roomId,
    });
  }, [socket, roomId]);

  const startScreenShare = useCallback(async () => {
    if (!roomId || !socket) {
      return null;
    }

    if (screenStreamRef.current) {
      return screenStreamRef.current;
    }

    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: false,
    });

    const screenTrack = stream.getVideoTracks()[0];

    if (!screenTrack) {
      stream.getTracks().forEach((track) => track.stop());
      throw new Error("Screen share video track is unavailable.");
    }

    screenTrack.contentHint = "motion";

    screenStreamRef.current = stream;
    setScreenStream(stream);

    screenTrack.onended = stopScreenShare;

    socket.emit("watch-party:screen-start", {
      roomId,
      streamId: stream.id,
    });

    for (const [remoteSocketId, peer] of peersRef.current.entries()) {
      peer.addTrack(screenTrack, stream);

      const offer = await peer.createOffer();

      await peer.setLocalDescription(offer);

      socket.emit("watch-party:offer", {
        targetSocketId: remoteSocketId,
        offer,
        type: "screen",
      });
    }

    return stream;
  }, [roomId, socket, stopScreenShare]);

  const createOffer = useCallback(
    async (remoteSocketId) => {
      const peer = createPeerConnection(remoteSocketId);

      if (!peer) {
        return;
      }

      const offer = await peer.createOffer();

      await peer.setLocalDescription(offer);

      socket.emit("watch-party:offer", {
        targetSocketId: remoteSocketId,
        offer,
      });
    },
    [createPeerConnection, socket],
  );

  useEffect(() => {
    if (!socket) {
      return;
    }

    const handleExistingParticipants = async ({
      participants: existingParticipants,
    }) => {
      try {
        for (const participant of existingParticipants || []) {
          await createOffer(participant.socketId);
        }
      } catch (error) {
        console.error("Unable to start camera/microphone:", error);
      }
    };

    const handleUserJoined = async ({ socketId }) => {
      try {
        // Existing participant creates the offer.
        await createOffer(socketId);
      } catch (error) {
        console.error("Unable to connect new participant:", error);
      }
    };

    const handleOffer = async ({ fromSocketId, offer, type }) => {
      try {
        const peer = createPeerConnection(fromSocketId);

        if (!peer) {
          return;
        }

        await peer.setRemoteDescription(new RTCSessionDescription(offer));

        const answer = await peer.createAnswer();

        await peer.setLocalDescription(answer);

        socket.emit("watch-party:answer", {
          targetSocketId: fromSocketId,
          answer,
          type,
        });
      } catch (error) {
        console.error("WebRTC offer error:", error);
      }
    };

    const handleAnswer = async ({ fromSocketId, answer, type }) => {
      try {
        const peer = peersRef.current.get(fromSocketId);

        if (!peer) {
          return;
        }

        await peer.setRemoteDescription(new RTCSessionDescription(answer));

        if (type === "screen") {
          // Screen negotiation completed.
        }
      } catch (error) {
        console.error("WebRTC answer error:", error);
      }
    };

    const handleIceCandidate = async ({ fromSocketId, candidate }) => {
      try {
        const peer = peersRef.current.get(fromSocketId);

        if (!peer || !candidate) {
          return;
        }

        await peer.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (error) {
        console.error("WebRTC ICE candidate error:", error);
      }
    };

    const handleUserLeft = ({ socketId }) => {
      const peer = peersRef.current.get(socketId);

      if (peer) {
        peer.close();
        peersRef.current.delete(socketId);
      }

      screenSharersRef.current.delete(socketId);

      setRemoteStreams((current) => {
        const next = { ...current };
        delete next[socketId];
        return next;
      });

      setRemoteScreenStreams((current) => {
        const next = { ...current };
        delete next[socketId];
        return next;
      });
    };

    const handleScreenStart = ({ socketId, streamId }) => {
      if (!socketId || !streamId) {
        return;
      }

      screenSharersRef.current.set(socketId, streamId);
    };

    const handleScreenStop = ({ socketId }) => {
      if (!socketId) {
        return;
      }

      screenSharersRef.current.delete(socketId);

      setRemoteScreenStreams((current) => {
        const next = { ...current };
        delete next[socketId];
        return next;
      });
    };

    socket.on("watch-party:existing-participants", handleExistingParticipants);

    socket.on("watch-party:user-joined", handleUserJoined);

    socket.on("watch-party:offer", handleOffer);

    socket.on("watch-party:answer", handleAnswer);

    socket.on("watch-party:ice-candidate", handleIceCandidate);

    socket.on("watch-party:user-left", handleUserLeft);

    socket.on("watch-party:screen-start", handleScreenStart);
    socket.on("watch-party:screen-stop", handleScreenStop);

    return () => {
      socket.off(
        "watch-party:existing-participants",
        handleExistingParticipants,
      );

      socket.off("watch-party:user-joined", handleUserJoined);

      socket.off("watch-party:offer", handleOffer);

      socket.off("watch-party:answer", handleAnswer);

      socket.off("watch-party:ice-candidate", handleIceCandidate);

      socket.off("watch-party:user-left", handleUserLeft);

      socket.off("watch-party:screen-start", handleScreenStart);
      socket.off("watch-party:screen-stop", handleScreenStop);
    };
  }, [socket, createPeerConnection, createOffer]);

  useEffect(() => {
    const knownIds = new Set(
      participants.map((participant) => participant.socketId),
    );

    for (const [socketId, peer] of peersRef.current) {
      if (!knownIds.has(socketId)) {
        peer.close();
        peersRef.current.delete(socketId);

        setRemoteStreams((current) => {
          const next = { ...current };
          delete next[socketId];
          return next;
        });
      }
    }
  }, [participants]);

  useEffect(() => {
    const peers = peersRef.current;

    return () => {
      for (const peer of peers.values()) {
        peer.close();
      }

      peers.clear();

      const stream = localStreamRef.current;

      if (stream) {
        stream.getTracks().forEach((track) => {
          track.stop();
        });
      }

      localStreamRef.current = null;
    };
  }, [roomId]);

  return {
    localStream,
    remoteStreams,

    screenStream,
    remoteScreenStreams,
    enableMediaTrack,
    disableMediaTrack,

    startScreenShare,
    stopScreenShare,
  };
};
