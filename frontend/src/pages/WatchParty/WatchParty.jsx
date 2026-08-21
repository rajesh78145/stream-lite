import { useState } from "react";
import { FiArrowRight, FiLink, FiUsers, FiVideo } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

import AppShell from "../../components/layout/AppShell";

const WatchParty = () => {
  const navigate = useNavigate();
  const [roomCode, setRoomCode] = useState("");

  const generateRoomCode = () =>
    Math.random().toString(36).slice(2, 8).toUpperCase();

  const handleCreateParty = () => {
    navigate(`/watch-party/${generateRoomCode()}`);
  };

  const handleJoinParty = () => {
    const code = roomCode.trim().toUpperCase();

    if (code.length !== 6) {
      return;
    }

    navigate(`/watch-party/${code}`);
  };

  return (
    <AppShell>
      <main className="w-full min-w-0 overflow-x-hidden">
        <div className="mx-auto w-full max-w-6xl px-4 pb-24 sm:px-6 sm:pb-10 lg:px-8">
          {/* HERO */}
          <section
            className="
              flex
              flex-col
              items-center
              justify-center
              px-2
              pb-8
              pt-8
              text-center
              sm:pb-10
              sm:pt-12
            "
          >
            <div
              className="
                flex
                h-12
                w-12
                items-center
                justify-center
                rounded-xl
                bg-[#155EE4]/10
                text-[#155EE4]
                sm:h-14
                sm:w-14
              "
            >
              <FiUsers size={22} />
            </div>

            <p
              className="
                mt-4
                text-[10px]
                font-semibold
                uppercase
                tracking-[0.22em]
                text-[#155EE4]
                sm:text-[11px]
              "
            >
              WATCH PARTY
            </p>

            <h1
              className="
                mt-2
                text-3xl
                font-bold
                tracking-tight
                theme-text
                sm:text-5xl
              "
            >
              Watch together.
            </h1>

            <p
              className="
                mt-2
                max-w-lg
                text-sm
                leading-6
                theme-text-secondary
                sm:mt-3
                sm:text-base
              "
            >
              Create a room, invite your friends, and watch together in one
              place.
            </p>
          </section>

          {/* ACTIONS */}
          <section>
            <div className="grid gap-4 lg:grid-cols-2">
              {/* CREATE */}
              <section
                className="
                  rounded-xl
                  border
                  theme-border
                  theme-surface
                  p-4
                  sm:rounded-3xl
                  sm:p-6
                "
              >
                <div className="flex items-center justify-between">
                  <div
                    className="
                      flex
                      h-10
                      w-10
                      items-center
                      justify-center
                      rounded-xl
                      bg-[#155EE4]/10
                      text-[#155EE4]
                    "
                  >
                    <FiVideo size={18} />
                  </div>

                  <FiArrowRight size={18} className="text-[#155EE4]/45" />
                </div>

                <h2 className="mt-4 text-lg font-semibold theme-text sm:text-xl">
                  Create Watch Party
                </h2>

                <p className="mt-1.5 max-w-md text-sm leading-6 theme-text-secondary">
                  Start a new room and share the room code with your friends.
                </p>

                <button
                  type="button"
                  onClick={handleCreateParty}
                  className="
                    mt-4
                    inline-flex
                    items-center
                    gap-2
                    rounded-xl
                    bg-[#155EE4]
                    px-4
                    py-2.5
                    text-sm
                    font-semibold
                    text-white
                    transition
                    hover:bg-[#0f4fc7]
                    active:scale-[0.98]
                  "
                >
                  Create room
                  <FiArrowRight size={15} />
                </button>
              </section>

              {/* JOIN */}
              <section
                className="
                  rounded-xl
                  border
                  theme-border
                  theme-surface
                  p-4
                  sm:rounded-3xl
                  sm:p-6
                "
              >
                <div className="flex items-center justify-between">
                  <div
                    className="
                      flex
                      h-10
                      w-10
                      items-center
                      justify-center
                      rounded-xl
                      bg-[#155EE4]/10
                      text-[#155EE4]
                    "
                  >
                    <FiLink size={18} />
                  </div>
                </div>

                <h2 className="mt-4 text-lg font-semibold theme-text sm:text-xl">
                  Join Watch Party
                </h2>

                <p className="mt-1.5 max-w-md text-sm leading-6 theme-text-secondary">
                  Enter the 6-character code shared by your friend.
                </p>

                <div className="mt-4 grid gap-2 sm:flex">
                  <input
                    value={roomCode}
                    onChange={(event) => {
                      setRoomCode(
                        event.target.value
                          .replace(/[^a-zA-Z0-9]/g, "")
                          .slice(0, 6)
                          .toUpperCase(),
                      );
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        handleJoinParty();
                      }
                    }}
                    placeholder="ABC123"
                    maxLength={6}
                    className="
                                min-w-0
                                w-full
                                rounded-xl
                                border
                                theme-border
                                theme-input
                                px-3
                                py-2.5
                                text-center
                                text-sm
                                font-semibold
                                tracking-[0.16em]
                                theme-text
                                outline-none
                                transition
                                focus:border-[#155EE4]
                                sm:flex-1
                                sm:px-4
                                sm:py-3
                              "
                  />

                  <button
                    type="button"
                    onClick={handleJoinParty}
                    disabled={roomCode.length !== 6}
                    className="
                                w-full
                                rounded-xl
                                bg-[#155EE4]
                                px-4
                                py-2.5
                                text-sm
                                font-semibold
                                text-white
                                transition
                                hover:bg-[#0f4fc7]
                                disabled:cursor-not-allowed
                                disabled:opacity-40
                                sm:w-auto
                                sm:px-5
                                sm:py-3
                              "
                  >
                    Join
                  </button>
                </div>

                <p className="mt-2.5 text-[11px] theme-text-muted">
                  Room codes are 6 characters.
                </p>
              </section>
            </div>
          </section>
        </div>
      </main>
    </AppShell>
  );
};

export default WatchParty;
