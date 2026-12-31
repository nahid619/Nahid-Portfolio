"use client";

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export async function api(path, method = "GET", body) {
  const form = body instanceof FormData;
  let res;
  try {
    res = await fetch(`/api/${path}`, { method, cache: "no-store", ...(body && { body: form ? body : JSON.stringify(body) }), ...(body && !form && { headers: { "Content-Type": "application/json" } }) });
  } catch {
    throw new ApiError("No connection. Nothing was saved.", 0);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status === 401 ? "Your login has ended. Log in again in a new tab, then press Save here once more." : data.message || `The server answered with ${res.status}.`, res.status);
  return data;
}

const MB = 1024 * 1024;

/** Vercel takes up to 4.5 MB. A larger file goes straight to Cloudinary, with a permission from our server. */
export async function upload(file, place) {
  if (file.size > 10 * MB) throw new ApiError("This file is larger than 10 MB. Please make it smaller first.", 400);
  if (place === "cv" && file.type !== "application/pdf") throw new ApiError("The CV must be a PDF file.", 400);
  if (place !== "cv" && !file.type.startsWith("image/")) throw new ApiError("Choose a picture.", 400);
  const form = new FormData();
  if (file.size <= 4 * MB) {
    form.append("file", file);
    form.append("place", place);
    return api("upload", "POST", form);
  }
  const { address, fields } = await api(`upload?${new URLSearchParams({ place, name: file.name })}`);
  for (const [k, v] of Object.entries(fields)) form.append(k, v);
  form.append("file", file);
  const res = await fetch(address, { method: "POST", body: form }).catch(() => null);
  const data = await res?.json().catch(() => null);
  if (!res?.ok || !data?.secure_url) throw new ApiError(`Cloudinary did not take the file${data?.error?.message ? `: ${data.error.message}` : "."}`, 502);
  return { url: data.secure_url, publicId: data.public_id };
}
