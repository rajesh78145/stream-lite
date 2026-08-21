import { FiDownload } from "react-icons/fi";
import { PiCrownBold } from "react-icons/pi";

const CurrentPlanCard = ({
  planName,
  plan,
  planColor,
  downloadsToday,
  downloadLimit,
  downloadsRemaining,
  downloadProgress,
}) => {
  return (
    <section
      className="mt-5 overflow-hidden rounded-2xl border theme-surface"
      style={{
        borderColor: planColor,
      }}
    >
      <div
        className="p-5 sm:p-6"
        style={{
          background: `${planColor}10`,
        }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] theme-text-secondary">
              Current plan
            </p>

            <div className="mt-2 flex items-center gap-2">
              <PiCrownBold size={22} style={{ color: planColor }} />

              <h2 className="text-2xl font-bold" style={{ color: planColor }}>
                {planName}
              </h2>
            </div>

            <p className="mt-1 text-sm theme-text-secondary">
              {planName === "Free"
                ? "Free plan"
                : `₹${Number(plan?.price || 0)} / month`}
            </p>
          </div>

          <div
            className="rounded-full px-3 py-1 text-xs font-semibold"
            style={{
              background: `${planColor}18`,
              color: planColor,
            }}
          >
            Active
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        <div className="flex items-center gap-2 text-sm theme-text-secondary">
          <FiDownload size={16} />
          Downloads today
        </div>

        <div className="mt-3 flex items-end justify-between gap-3">
          <p className="text-2xl font-bold">
            {downloadsToday}
            <span className="text-base font-medium theme-text-muted">
              {" "}
              / {downloadLimit}
            </span>
          </p>

          <span className="text-xs font-medium theme-text-secondary">
            {downloadsRemaining} remaining
          </span>
        </div>

        <div className="mt-3 h-2 overflow-hidden rounded-full theme-input">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${downloadProgress}%`,
              backgroundColor: planColor,
            }}
          />
        </div>

        <p className="mt-2 text-xs theme-text-muted">
          Your download limit resets daily.
        </p>
      </div>
    </section>
  );
};

export default CurrentPlanCard;
