import { getDeviceId } from "./device";

export const getLoginContext = () => {
  return {
    deviceId: getDeviceId(),

    // Location can be added to the backend-derived
    // security flow later.
    city: "",
    state: "",
    country: "",
  };
};
