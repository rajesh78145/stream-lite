import { useEffect, useState } from "react";
import { FiX } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const PlayerAd = ({ onClose }) => {
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (countdown <= 0) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setCountdown((current) => Math.max(current - 1, 0));
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [countdown]);

  const canClose = countdown === 0;

  return (
    <div
      className="
        absolute
        inset-0
        z-50
        flex
        items-center
        justify-center
        bg-black/95
        px-6
        py-8
      "
    >
      <div className="w-full max-w-lg text-center text-white">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">
          Stream-Lite
        </p>

        <h2 className="mt-4 text-2xl font-semibold sm:text-3xl">
          Upgrade to Premium
        </h2>

        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-white/60 sm:text-base">
          Enjoy Stream-Lite without advertisements and keep watching without
          interruptions.
        </p>

        <button
          type="button"
          onClick={() => navigate("/plans")}
          className="
            mt-6
            rounded-xl
            bg-[#155EE4]
            px-6
            py-3
            text-sm
            font-semibold
            text-white
            transition
            hover:bg-[#0f4fc7]
            active:scale-[0.98]
          "
        >
          Upgrade to Premium
        </button>

        <div className="mt-8">
          {canClose ? (
            <button
              type="button"
              onClick={onClose}
              className="
                inline-flex
                items-center
                gap-2
                rounded-xl
                border
                border-white/15
                bg-white/5
                px-4
                py-2.5
                text-sm
                font-medium
                text-white/80
                transition
                hover:bg-white/10
                hover:text-white
              "
            >
              <FiX size={16} />
              Close ad
            </button>
          ) : (
            <div className="text-sm text-white/40">
              You can close this ad in{" "}
              <span className="font-semibold text-white/70">{countdown}</span>s
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PlayerAd;
