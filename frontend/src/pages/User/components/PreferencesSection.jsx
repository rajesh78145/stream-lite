import { useState } from "react";
import {
  FiChevronDown,
  FiChevronRight,
  FiGlobe,
  FiMapPin,
  FiMoon,
  FiSettings,
} from "react-icons/fi";

const PreferencesSection = ({
  language,
  translationLanguages,
  saving,
  onLanguageChange,
  theme,
  onThemeChange,
  showLocation,
  onShowLocationChange,
}) => {
  const [open, setOpen] = useState(false);
  const [openSetting, setOpenSetting] = useState(null);
  const [languagePickerOpen, setLanguagePickerOpen] = useState(false);

  const toggleSetting = (setting) => {
    setOpenSetting((current) => {
      const next = current === setting ? null : setting;

      if (setting !== "language") {
        setLanguagePickerOpen(false);
      }

      return next;
    });
  };

  return (
    <section className="profile-preferences-card mt-5 overflow-hidden rounded-2xl">
      {/* Main Preferences header */}
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="
        focus:outline-none
        focus-visible:outline-none
          flex
          w-full
          items-center
          justify-between
          gap-3
          p-5
          text-left
          transition-colors
          duration-200
        hover:bg-black/3
        dark:hover:bg-white/2.5
          sm:p-6
        "
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#155EE4]/[0.07] text-[#155EE4]">
            <FiSettings size={18} />
          </div>

          <div className="min-w-0">
            <h2 className="text-base font-semibold">Preferences</h2>

            <p className="mt-1 truncate text-sm theme-text-secondary">
              Language, location, and theme settings.
            </p>
          </div>
        </div>

        <FiChevronRight
          size={20}
          className="profile-chevron shrink-0 theme-text-secondary"
          data-open={open}
        />
      </button>

      {/* Main accordion */}
      <div className="profile-accordion-content" data-open={open}>
        <div className="profile-accordion-inner">
          <div className="pt-1">
            {/* LANGUAGE */}
            <div>
              <button
                type="button"
                onClick={() => toggleSetting("language")}
                className="
      profile-focus-reset
      profile-setting-row
      flex
      w-full
      items-center
      gap-3
      p-5
      text-left
      sm:p-6
    "
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#155EE4]/[0.07] text-[#155EE4]">
                  <FiGlobe size={17} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold">Language</h3>

                  <p className="mt-1 text-xs theme-text-secondary">
                    {translationLanguages.find((item) => item.code === language)
                      ?.name || "English"}
                  </p>
                </div>

                <FiChevronDown
                  size={18}
                  className="profile-chevron-down shrink-0 theme-text-secondary"
                  data-open={openSetting === "language"}
                />
              </button>

              <div
                className="profile-setting-content"
                data-open={openSetting === "language"}
              >
                <div className="profile-setting-inner">
                  <div className="px-5 pb-5 sm:px-6 sm:pb-6">
                    {/* Selected language */}
                    <button
                      type="button"
                      onClick={() =>
                        setLanguagePickerOpen((current) => !current)
                      }
                      disabled={saving}
                      className="
          profile-focus-reset
          profile-setting-row
          flex
          w-full
          items-center
          gap-3
          rounded-xl
          border
          theme-border
          theme-input
          px-3
          py-3
          text-left
          transition
          duration-200
          disabled:cursor-not-allowed
          disabled:opacity-60
        "
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">
                          {translationLanguages.find(
                            (item) => item.code === language,
                          )?.name || "English"}
                        </p>

                        <p className="mt-0.5 text-xs theme-text-muted">
                          Choose language
                        </p>
                      </div>

                      <FiChevronDown
                        size={17}
                        className="profile-chevron-down shrink-0 theme-text-secondary"
                        data-open={languagePickerOpen}
                      />
                    </button>

                    {/* Language list */}
                    <div
                      className="profile-language-list"
                      data-open={languagePickerOpen}
                    >
                      <div className="profile-language-list-inner">
                        <div className="mt-2 overflow-hidden rounded-xl border theme-border theme-input">
                          <div className="max-h-60 overflow-y-auto">
                            {translationLanguages.map((item) => {
                              const selected = item.code === language;

                              return (
                                <button
                                  key={item.code}
                                  type="button"
                                  disabled={saving}
                                  onClick={() => {
                                    onLanguageChange({
                                      target: {
                                        value: item.code,
                                      },
                                    });

                                    setLanguagePickerOpen(false);
                                  }}
                                  className={`
                      profile-focus-reset
                      profile-language-option
                      flex
                      w-full
                      items-center
                      justify-between
                      px-3
                      py-2.5
                      text-left
                      text-sm
                      transition
                      disabled:cursor-not-allowed
                      disabled:opacity-60
                      ${
                        selected
                          ? "bg-[#155EE4]/10 font-medium text-[#155EE4]"
                          : "theme-text"
                      }
                    `}
                                >
                                  <span>{item.name}</span>

                                  {selected && (
                                    <span className="text-xs text-[#155EE4]">
                                      ✓
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>

                    {saving && (
                      <p className="mt-2 text-xs theme-text-muted">Saving...</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* LOCATION */}
            <div>
              <button
                type="button"
                onClick={() => toggleSetting("location")}
                className="
                focus:outline-none
                focus-visible:outline-none
                  flex
                  w-full
                  items-center
                  gap-3
                  p-5
                  text-left
                  transition-colors
                  duration-200
              hover:bg-black/3
dark:hover:bg-white/2.5
                  sm:p-6
                "
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#155EE4]/[0.07] text-[#155EE4]">
                  <FiMapPin size={17} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold">Location</h3>

                  <p className="mt-1 text-xs theme-text-secondary">
                    {showLocation
                      ? "Location is visible on comments."
                      : "Location is hidden on comments."}
                  </p>
                </div>

                <FiChevronDown
                  size={18}
                  className="profile-chevron-down shrink-0 theme-text-secondary"
                  data-open={openSetting === "location"}
                />
              </button>

              <div
                className="profile-setting-content"
                data-open={openSetting === "location"}
              >
                <div className="profile-setting-inner">
                  <div className="flex items-center justify-between gap-4 px-5 pb-5 sm:px-6 sm:pb-6">
                    <div className="min-w-0">
                      <p className="text-sm font-medium">
                        Show location in comments
                      </p>

                      <p className="mt-1 text-xs theme-text-secondary">
                        Your city and state can be shown beside your comment.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={onShowLocationChange}
                      aria-pressed={showLocation}
                      aria-label="Toggle comment location visibility"
                      className={`
    profile-focus-reset
    profile-toggle
    relative
    h-6
    w-11
    shrink-0
    rounded-full
    ${showLocation ? "profile-toggle-on" : "profile-toggle-off"}
  `}
                    >
                      <span
                        className={`
      profile-toggle-dot
      absolute
      left-1
      top-1/2
      h-4
      w-4
      -translate-y-1/2
      rounded-full
      bg-white
      ${showLocation ? "profile-toggle-dot-on" : "profile-toggle-dot-off"}
    `}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* THEME */}
            <div>
              <button
                type="button"
                onClick={() => toggleSetting("theme")}
                className="
                focus:outline-none
                focus-visible:outline-none
                  flex
                  w-full
                  items-center
                  gap-3
                  p-5
                  text-left
                  transition-colors
                  duration-200
                 hover:bg-black/3
                dark:hover:bg-white/2.5
                  sm:p-6
                "
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#155EE4]/[0.07] text-[#155EE4]">
                  <FiMoon size={17} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold">Theme</h3>

                  <p className="mt-1 text-xs theme-text-secondary">
                    {theme === "light" ? "Light theme" : "Dark theme"}
                  </p>
                </div>

                <FiChevronDown
                  size={18}
                  className="profile-chevron-down shrink-0 theme-text-secondary"
                  data-open={openSetting === "theme"}
                />
              </button>

              <div
                className="profile-setting-content"
                data-open={openSetting === "theme"}
              >
                <div className="profile-setting-inner">
                  <div className="px-5 py-5 sm:px-6 sm:pb-6">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onThemeChange("dark")}
                        className={`
                          rounded-xl
                          border
                          px-4
                          py-3
                          text-sm
                          font-medium
                         profile-theme-choice
                          duration-200
                          ${
                            theme === "dark"
                              ? "border-[#155EE4] bg-[#155EE4]/[0.07] text-[#155EE4] shadow-[0_0_14px_rgba(21,94,228,0.12)]"
                              : "theme-border theme-surface theme-text-secondary hover:border-[#155EE4]/40"
                          }
                        `}
                      >
                        Dark
                      </button>

                      <button
                        type="button"
                        onClick={() => onThemeChange("light")}
                        className={`
                          rounded-xl
                          border
                          px-4
                          py-3
                          text-sm
                          font-medium
                         profile-theme-choice
                          duration-200
                          ${
                            theme === "light"
                              ? "border-[#155EE4] bg-[#155EE4]/[0.07] text-[#155EE4] shadow-[0_0_14px_rgba(21,94,228,0.12)]"
                              : "theme-border theme-surface theme-text-secondary hover:border-[#155EE4]/40"
                          }
                        `}
                      >
                        Light
                      </button>
                    </div>

                    <p className="mt-3 text-xs theme-text-muted">
                      This setting applies only to this device.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PreferencesSection;
