import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { FiDownload, FiCheck } from "react-icons/fi";

import "./Profile.css";

import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

import AppShell from "../../components/layout/AppShell";
import PageContainer from "../../components/layout/PageContainer";

import ProfileHeader from "./components/ProfileHeader";
import CurrentPlanCard from "./components/CurrentPlanCard";
import PreferencesSection from "./components/PreferencesSection";
import AccountSecurity from "./components/AccountSecurity";

import api from "../../services/api";

const translationLanguages = [
  { code: "en", name: "English" },
  { code: "hi", name: "Hindi" },
  { code: "ar", name: "Arabic" },
  { code: "de", name: "German" },
  { code: "es", name: "Spanish" },
  { code: "fr", name: "French" },
  { code: "ga", name: "Irish" },
  { code: "it", name: "Italian" },
  { code: "ja", name: "Japanese" },
  { code: "ko", name: "Korean" },
  { code: "pt", name: "Portuguese" },
  { code: "ru", name: "Russian" },
  { code: "zh", name: "Chinese" },
];

const planColors = {
  Free: "#8B8B8B",
  Bronze: "#C50036",
  Silver: "#155EE4",
  Gold: "#FFEA66",
};

const Profile = () => {
  const navigate = useNavigate();

  const { logout } = useAuth();
  const { theme, setTheme } = useTheme();

  const [profile, setProfile] = useState(null);
  const [language, setLanguage] = useState("en");
  const [preferenceToast, setPreferenceToast] = useState("");

  const [locationDialogOpen, setLocationDialogOpen] = useState(false);
  const [locationSaving, setLocationSaving] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [downloads, setDownloads] = useState([]);
  const [downloadsLoading, setDownloadsLoading] = useState(true);
  const DOWNLOADS_PER_PAGE = 10;

  const [downloadsPage, setDownloadsPage] = useState(1);
  const [downloadsTotal, setDownloadsTotal] = useState(0);

  const [error, setError] = useState("");

  const loadDownloads = async (page) => {
    try {
      setDownloadsLoading(true);

      const offset = (page - 1) * DOWNLOADS_PER_PAGE;

      const response = await api.get(
        `/profile/downloads?limit=${DOWNLOADS_PER_PAGE}&offset=${offset}`,
      );

      setDownloads(response.data?.downloads || []);
      setDownloadsTotal(response.data?.total || 0);
      setDownloadsPage(page);
    } catch (error) {
      console.error("Load downloads error:", error);
    } finally {
      setDownloadsLoading(false);
    }
  };

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/profile/preferences");

        const data = response.data?.preferences;

        setProfile(data);
        setLanguage(data?.comment_translation_language || "en");

        await loadDownloads(1);
      } catch (error) {
        setError(
          error?.response?.data?.message ||
            error?.message ||
            "Unable to load profile.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  useEffect(() => {
    if (!preferenceToast) {
      return;
    }

    const timer = window.setTimeout(() => {
      setPreferenceToast("");
    }, 2500);

    return () => {
      window.clearTimeout(timer);
    };
  }, [preferenceToast]);

  const handleLanguageChange = async (event) => {
    const nextLanguage = event.target.value;

    try {
      setSaving(true);
      setError("");

      const response = await api.put("/profile/preferences", {
        commentTranslationLanguage: nextLanguage,
      });

      const updatedLanguage =
        response.data?.preferences?.commentTranslationLanguage || nextLanguage;

      setLanguage(updatedLanguage);
    } catch (error) {
      setError(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to update language.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleLocationChange = () => {
    const currentlyEnabled = profile.show_location_in_comments === true;

    // Turning OFF is immediate.
    if (currentlyEnabled) {
      void updateLocationPreference(false);
      return;
    }

    // Location already stored → enable immediately.
    if (profile.city && profile.state) {
      void updateLocationPreference(true);
      return;
    }

    // No location stored → ask first.
    setLocationDialogOpen(true);
  };

  const handleAllowLocation = async () => {
    setLocationSaving(true);

    try {
      if (!window.isSecureContext) {
        setLocationDialogOpen(false);

        setPreferenceToast("Location requires HTTPS on this device.");

        return;
      }
      if (!navigator.geolocation) {
        throw new Error("Location is not supported by this browser.");
      }

      // Check the browser permission state first.
      let permissionState = "prompt";

      if (navigator.permissions?.query) {
        try {
          const permission = await navigator.permissions.query({
            name: "geolocation",
          });

          permissionState = permission.state;
        } catch {
          // Some browsers may not support querying geolocation permission.
        }
      }

      console.log("Browser geolocation permission:", permissionState);

      if (permissionState === "denied") {
        setLocationDialogOpen(false);

        setPreferenceToast(
          "Location is blocked for this site. Allow it in Chrome site settings.",
        );

        return;
      }

      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: false,
          timeout: 15000,
          maximumAge: 5 * 60 * 1000,
        });
      });

      const { latitude, longitude } = position.coords;

      console.log("Browser coordinates:", {
        latitude,
        longitude,
      });

      const geoResponse = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
          latitude,
        )}&longitude=${encodeURIComponent(longitude)}&localityLanguage=en`,
      );

      if (!geoResponse.ok) {
        throw new Error("Unable to determine your location.");
      }

      const geoData = await geoResponse.json();

      const city = geoData.city || geoData.locality || "";

      const state = geoData.principalSubdivision || "";

      if (!city || !state) {
        throw new Error("Unable to determine your city and state.");
      }

      const response = await api.put("/profile/preferences", {
        city,
        state,
        showLocationInComments: true,
      });

      const preferences = response.data?.preferences;

      setProfile((current) => ({
        ...current,
        city: preferences?.city || city,
        state: preferences?.state || state,
        show_location_in_comments: preferences?.showLocationInComments ?? true,
      }));

      setLocationDialogOpen(false);

      setPreferenceToast("Location visible in comments");
    } catch (error) {
      console.error("Location permission error:", error);

      setLocationDialogOpen(false);

      if (error?.code === 1) {
        setPreferenceToast(
          "Location access was blocked. Allow location for this site in Chrome settings.",
        );
      } else if (error?.code === 2) {
        setPreferenceToast("Unable to determine your location.");
      } else if (error?.code === 3) {
        setPreferenceToast("Location request timed out.");
      } else {
        setPreferenceToast(
          error?.response?.data?.message ||
            error?.message ||
            "Unable to get your location.",
        );
      }
    } finally {
      setLocationSaving(false);
    }
  };

  const updateLocationPreference = async (nextValue) => {
    const previousValue = profile.show_location_in_comments === true;

    setProfile((current) => ({
      ...current,
      show_location_in_comments: nextValue,
    }));

    try {
      const response = await api.put("/profile/preferences", {
        showLocationInComments: nextValue,
      });

      setProfile((current) => ({
        ...current,
        show_location_in_comments:
          response.data?.preferences?.showLocationInComments ?? nextValue,
      }));

      setPreferenceToast(
        nextValue
          ? "Location visible in comments"
          : "Location hidden in comments",
      );
    } catch (error) {
      console.error("Location preference error:", error);

      setProfile((current) => ({
        ...current,
        show_location_in_comments: previousValue,
      }));

      setPreferenceToast("Unable to update location preference");
    }
  };
  
  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
      setPreferenceToast("Unable to logout");
    }
  };

  if (loading) {
    return (
      <AppShell>
        <PageContainer className="pb-28 md:pb-10">
          <div className="mx-auto max-w-4xl">
            <div className="h-8 w-40 animate-pulse rounded-lg theme-surface" />
            <div className="mt-6 h-40 animate-pulse rounded-2xl theme-surface" />
            <div className="mt-5 h-56 animate-pulse rounded-2xl theme-surface" />
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  if (!profile) {
    return (
      <AppShell>
        <PageContainer className="pb-28 md:pb-10">
          <div className="mx-auto max-w-4xl">
            <div className="rounded-2xl border border-[#C50036]/30 bg-[#C50036]/10 p-5 text-sm text-[#C50036]">
              {error || "Unable to load profile."}
            </div>
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  const plan = profile.plans;

  const planName = plan?.name || "Free";
  const planColor = planColors[planName] || "#8B8B8B";

  const downloadLimit = Number(
    profile.downloadLimit ?? plan?.download_limit ?? 1,
  );

  const actualDownloadsToday = Number(profile.downloadsToday ?? 0);

  const downloadsToday = Math.min(actualDownloadsToday, downloadLimit);

  const downloadsRemaining = Number(
    profile.downloadsRemaining ?? downloadLimit,
  );

  const downloadProgress = Math.min(
    (downloadsToday / downloadLimit) * 100,
    100,
  );

  const totalPages = Math.ceil(downloadsTotal / DOWNLOADS_PER_PAGE);

  const getPageNumbers = () => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    if (downloadsPage <= 3) {
      return [1, 2, 3, "...", totalPages];
    }

    if (downloadsPage >= totalPages - 2) {
      return [1, "...", totalPages - 2, totalPages - 1, totalPages];
    }

    return [
      1,
      "...",
      downloadsPage - 1,
      downloadsPage,
      downloadsPage + 1,
      "...",
      totalPages,
    ];
  };

  return (
    <AppShell>
      <PageContainer className="pb-28 md:pb-10">
        <div className="mx-auto max-w-4xl">
          {/* Header */}
          <div className="mb-7">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#155EE4]">
              PROFILE
            </p>

            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              Your account
            </h1>

            <p className="mt-2 text-sm theme-text-secondary">
              Manage your account, plan, and preferences.
            </p>
          </div>

          {/* Profile header */}
          <ProfileHeader profile={profile} planColor={planColor} />

          {/* Current plan */}
          <CurrentPlanCard
            planName={planName}
            plan={plan}
            planColor={planColor}
            downloadsToday={downloadsToday}
            downloadLimit={downloadLimit}
            downloadsRemaining={downloadsRemaining}
            downloadProgress={downloadProgress}
          />

          <section className="mt-5 rounded-2xl border theme-border theme-surface p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold">Download History</h2>

                <p className="mt-1 text-sm theme-text-secondary">
                  Videos you have downloaded from Stream-Lite.
                </p>
              </div>

              <FiDownload size={20} className="shrink-0 text-[#155EE4]" />
            </div>

            {downloadsLoading && (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-20 animate-pulse rounded-xl theme-input"
                  />
                ))}
              </div>
            )}

            {!downloadsLoading && downloads.length === 0 && (
              <div className="rounded-xl border theme-border p-6 text-center">
                <FiDownload size={28} className="mx-auto theme-text-muted" />

                <p className="mt-3 text-sm font-medium">No downloads yet</p>

                <p className="mt-1 text-xs theme-text-secondary">
                  Your downloaded videos will appear here.
                </p>
              </div>
            )}

            {!downloadsLoading && downloads.length > 0 && (
              <div className="space-y-3">
                {downloads.map((item) => {
                  const downloadedVideo = item.videos;

                  if (!downloadedVideo) {
                    return null;
                  }

                  const downloadedDate = new Date(
                    item.downloaded_at,
                  ).toLocaleString("en-IN", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  });

                  return (
                    <div
                      key={item.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => navigate(`/video/${downloadedVideo.id}`)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          navigate(`/video/${downloadedVideo.id}`);
                        }
                      }}
                      className="
                                  group
                                  flex
                                  cursor-pointer
                                  gap-3
                                  rounded-xl
                                  border
                                  theme-border
                                  theme-surface
                                  p-3
                                  transition-all
                                  duration-300
                                  ease-out
                                  hover:-translate-y-1
                                  hover:scale-[1.015]
                                  hover:border-[#155EE4]/60
                                  hover:shadow-[0_10px_30px_rgba(21,94,228,0.18)]
                                  active:scale-[0.995]
                                  focus:outline-none
                                  focus:ring-2
                                  focus:ring-[#155EE4]/40
                                "
                    >
                      <img
                        src={downloadedVideo.thumbnail_url}
                        alt={downloadedVideo.title}
                        className="
                                    h-16
                                    w-24
                                    shrink-0
                                    rounded-lg
                                    object-cover
                                    transition-transform
                                    duration-300
                                    group-hover:scale-[1.04]
                                    sm:h-20
                                    sm:w-32
                                  "
                      />

                      <div className="min-w-0 flex-1">
                        <h3
                          className="
                                      line-clamp-2
                                      text-sm
                                      font-semibold
                                      transition-colors
                                      duration-200
                                      group-hover:text-[#155EE4]
                                    "
                        >
                          {downloadedVideo.title}
                        </h3>

                        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs theme-text-secondary">
                          <span>{downloadedVideo.platform}</span>

                          <span>{downloadedVideo.duration}s</span>
                        </div>

                        <p className="mt-2 text-[11px] theme-text-muted">
                          Downloaded {downloadedDate}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {!downloadsLoading && totalPages > 1 && (
              <div className="mt-5 flex items-center justify-center gap-1.5">
                <button
                  type="button"
                  disabled={downloadsPage === 1}
                  onClick={() => loadDownloads(downloadsPage - 1)}
                  className="
                              flex h-9 min-w-9 items-center justify-center
                              rounded-lg border theme-border
                              theme-surface px-3 text-sm
                              theme-text-secondary
                              transition
                              hover:border-[#155EE4]/50
                              hover:text-[#155EE4]
                              disabled:cursor-not-allowed
                              disabled:opacity-35
                            "
                >
                  Prev
                </button>

                {getPageNumbers().map((page, index) =>
                  page === "..." ? (
                    <span
                      key={`dots-${index}`}
                      className="
                                  flex h-9 min-w-8
                                  items-center justify-center
                                  text-sm theme-text-muted
                                "
                    >
                      ...
                    </span>
                  ) : (
                    <button
                      key={page}
                      type="button"
                      onClick={() => loadDownloads(page)}
                      className={`
                                  flex h-9 min-w-9
                                  items-center justify-center
                                  rounded-lg border
                                  px-3 text-sm font-medium
                                  transition
                                  ${
                                    downloadsPage === page
                                      ? "border-[#155EE4] bg-[#155EE4] text-white shadow-[0_0_14px_rgba(21,94,228,0.25)]"
                                      : "theme-border theme-surface theme-text-secondary hover:border-[#155EE4]/50 hover:text-[#155EE4]"
                                  }
                                `}
                    >
                      {page}
                    </button>
                  ),
                )}

                <button
                  type="button"
                  disabled={downloadsPage === totalPages}
                  onClick={() => loadDownloads(downloadsPage + 1)}
                  className="
                              flex h-9 min-w-9 items-center justify-center
                              rounded-lg border theme-border
                              theme-surface px-3 text-sm
                              theme-text-secondary
                              transition
                              hover:border-[#155EE4]/50
                              hover:text-[#155EE4]
                              disabled:cursor-not-allowed
                              disabled:opacity-35
                            "
                >
                  Next
                </button>
              </div>
            )}
          </section>

          {/* Preferences */}
          <PreferencesSection
            language={language}
            translationLanguages={translationLanguages}
            saving={saving}
            onLanguageChange={handleLanguageChange}
            theme={theme}
            onThemeChange={setTheme}
            showLocation={profile.show_location_in_comments === true}
            onShowLocationChange={handleLocationChange}
          />
          <AccountSecurity onLogout={handleLogout} />
        </div>
        {preferenceToast && (
          <div
            className="
                        fixed
                        bottom-5
                        left-1/2
                        z-11000
                        -translate-x-1/2
                        sm:left-auto
                        sm:right-5
                        sm:translate-x-0
                      "
          >
            <div className="download-toast-border">
              <div className="download-toast-content">
                <FiCheck size={16} />

                <span>{preferenceToast}</span>
              </div>
            </div>
          </div>
        )}

        {locationDialogOpen && (
          <div className="fixed inset-0 z-11000 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-2xl border theme-border theme-surface p-5 shadow-2xl">
              <h3 className="text-base font-semibold">Allow location?</h3>

              <p className="mt-2 text-sm leading-6 theme-text-secondary">
                Stream-Lite needs your city and state to show your location
                beside your comments. Your location is only used for this
                preference.
              </p>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setLocationDialogOpen(false)}
                  className="
                              rounded-xl
                              px-4
                              py-2.5
                              text-sm
                              theme-text-secondary
                              transition
                              hover:bg-black/5
                              dark:hover:bg-white/5
                            "
                >
                  Not now
                </button>

                <button
                  type="button"
                  onClick={handleAllowLocation}
                  disabled={locationSaving}
                  className="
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
                              disabled:opacity-60
                            "
                >
                  {locationSaving ? "Getting location..." : "Allow location"}
                </button>
              </div>
            </div>
          </div>
        )}
      </PageContainer>
    </AppShell>
  );
};

export default Profile;
