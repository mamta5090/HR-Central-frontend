import axios from "axios";

export const api = axios.create({
  baseURL:
    process.env.NEXT_PUBLIC_API_URL ||
    //"http://localhost:5000/api",
    "https://ones-commissioners-uploaded-stamps.trycloudflare.com   ",

  headers: {
    "Content-Type": "application/json",
  },
});