const DEVICE_KEY = "stream_lite_device_id";

const createDeviceId = () => {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return [
    Date.now().toString(36),
    Math.random().toString(36).slice(2, 10),
    Math.random().toString(36).slice(2, 10),
  ].join("-");
};

export const getDeviceId = () => {
  let deviceId = localStorage.getItem(DEVICE_KEY);

  if (!deviceId) {
    deviceId = createDeviceId();
    localStorage.setItem(DEVICE_KEY, deviceId);
  }

  return deviceId;
};
