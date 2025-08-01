import axios from "axios";

let cachedToken = null;
let lastFetched = null;

export async function getShiprocketToken() {
  const now = Date.now();

  if (cachedToken && lastFetched && now - lastFetched < 3600 * 1000) {
    return cachedToken; // reuse for 1 hour
  }

  const response = await axios.post("https://apiv2.shiprocket.in/v1/external/auth/login", {
    email: process.env.SHIPROCKET_EMAIL,
    password: process.env.SHIPROCKET_PASSWORD,
  });
  
  

  cachedToken = response.data.token;
  lastFetched = now;

  return cachedToken;
}
