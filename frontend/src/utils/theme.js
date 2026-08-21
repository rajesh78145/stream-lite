const IST_TIME_FORMATTER = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export const getISTMinutes = (date = new Date()) => {
  const parts = IST_TIME_FORMATTER.formatToParts(date);

  const hour = Number(parts.find((part) => part.type === "hour")?.value || 0);

  const minute = Number(
    parts.find((part) => part.type === "minute")?.value || 0,
  );

  return hour * 60 + minute;
};

export const getAutomaticTheme = (date = new Date()) => {
  const minutes = getISTMinutes(date);

  const start = 10 * 60;
  const end = 12 * 60;

  return minutes >= start && minutes < end ? "light" : "dark";
};

export const isValidTheme = (theme) => {
  return theme === "light" || theme === "dark";
};
