export const getLoginTheme = () => {
  const formatter = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    hour12: false,
  });

  const hour = Number(formatter.format(new Date()));

  return hour >= 10 && hour < 12 ? "light" : "dark";
};
