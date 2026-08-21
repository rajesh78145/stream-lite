/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from "react";

import { supabase } from "../config/supabase";
import { getAutomaticTheme, isValidTheme } from "../utils/theme";

export const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState("dark");
  const [themeLoading, setThemeLoading] = useState(true);

  const applyThemeToDocument = (selectedTheme) => {
    const nextTheme = isValidTheme(selectedTheme) ? selectedTheme : "dark";

    document.documentElement.dataset.theme = nextTheme;

    document.documentElement.classList.toggle("light", nextTheme === "light");

    document.documentElement.classList.toggle("dark", nextTheme === "dark");

    return nextTheme;
  };

  const applyTheme = (selectedTheme) => {
    const nextTheme = applyThemeToDocument(selectedTheme);

    setThemeState(nextTheme);
  };

  useEffect(() => {
    let mounted = true;

    const loadTheme = async () => {
      try {
        if (mounted) {
          setThemeLoading(true);
        }

        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          const automaticTheme = getAutomaticTheme();

          if (mounted) {
            applyTheme(automaticTheme);
          }

          return;
        }

        const { data: profile, error } = await supabase
          .from("profiles")
          .select("theme")
          .eq("id", user.id)
          .maybeSingle();

        if (error) {
          throw error;
        }

        const localTheme = localStorage.getItem("stream_lite_theme");

        const nextTheme = isValidTheme(localTheme)
          ? localTheme
          : isValidTheme(profile?.theme)
            ? profile.theme
            : getAutomaticTheme();

        if (mounted) {
          applyTheme(nextTheme);
        }
      } catch (error) {
        console.error("Theme load error:", error);

        if (mounted) {
          applyTheme(getAutomaticTheme());
        }
      } finally {
        if (mounted) {
          setThemeLoading(false);
        }
      }
    };

    const scheduleThemeLoad = () => {
      void loadTheme();
    };

    scheduleThemeLoad();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      scheduleThemeLoad();
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const setTheme = async (nextTheme) => {
    if (!isValidTheme(nextTheme)) {
      return;
    }

    applyTheme(nextTheme);

    localStorage.setItem("stream_lite_theme", nextTheme);
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        themeLoading,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }

  return context;
};
