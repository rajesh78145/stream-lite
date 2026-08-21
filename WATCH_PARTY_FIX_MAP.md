# Stream-Lite Watch Party emergency fix map

Applied fixes, in priority order:

1. Playback stability
   - Host playback starts locally first, then broadcasts play/pause.
   - Watch Party player remains separate from normal Video Detail playback.
   - Browse selection keeps the player remount key.
   - Participants continue following syncPlaying/syncCurrentTime.

2. Camera and microphone state
   - Removed automatic getUserMedia when someone joins a room.
   - Camera and mic start only from their controls.
   - UI state follows actual MediaStream track state.

3. WebRTC behavior
   - Peers can connect before local media is enabled.
   - Enabling media adds/replaces tracks on existing peers.
   - Screen sharing remains supported.

4. Browse video selection
   - Host can select videos repeatedly.
   - Host immediately uses the selected video.
   - Player remounts when video ID/URL changes.
   - Selecting a shared video clears local-file playback.

5. Local File
   - Host-only local video file picker.
   - Plays via browser object URL.
   - Does not upload to DB/storage.
   - Intentionally local to the host device.

6. Watch Party Chat
   - Added Socket.IO room chat.
   - Latest 100 messages kept in room memory.
   - Recent chat history sent to newly joined users.
   - Chat available in the right-side panel.

7. Layout/orientation
   - Removed CSS that forced the side panel open.
   - Panel width is controlled by React state.
   - Side-panel open/close is instant.
   - Portrait phones use the same landscape-style room canvas.
   - Fullscreen targets the entire Watch Party canvas.

Files changed:
- frontend/src/pages/WatchParty/WatchPartyRoom.jsx
- frontend/src/pages/WatchParty/WatchPartyRoom.css
- frontend/src/pages/WatchParty/hooks/useWatchPartySocket.js
- frontend/src/pages/WatchParty/hooks/useWatchPartyWebRTC.js
- backend/src/socket/watchPartySocket.js

No database migration is required.

Important:
- Local File is host-device-only.
- Chat is in-memory and resets when the backend process/room is destroyed.
