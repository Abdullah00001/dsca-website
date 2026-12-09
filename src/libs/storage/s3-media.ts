/**
 * @fileoverview S3 / DigitalOcean Spaces helpers for public media (blog images).
 * Shares the same env vars as certificate PDF uploads.
 * @module libs/storage/s3-media
 */

import { createHash, createHmac } from "node:crypto";
import { extractOwnedObjectKey } from "@/libs/storage/s3-certificates";

const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB
const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);

type S3Config = {
  accessKey: string;
  secretKey: string;
  region: string;
  bucket: string;
  endpointHost: string;
  pathPrefix: string;
  publicBaseUrl: string;
};

function getS3Config(): S3Config | null {
  const accessKey = process.env.S3_ACCESS_KEY?.trim() ?? "";
  const secretKey = process.env.S3_SECRET_KEY?.trim() ?? "";
  const region = process.env.S3_REGION?.trim() || "us-east-1";
  const bucket = process.env.S3_BUCKET_NAME?.trim() ?? "";
  const rawEndpoint = process.env.S3_ENDPOINT?.trim() ?? "";
  const rawPublic = process.env.S3_PUBLIC_URL?.trim() || rawEndpoint;

  if (!accessKey || !secretKey || !bucket || !rawEndpoint) {
    return null;
  }

  const endpointUrl = new URL(rawEndpoint);
  let endpointHost = endpointUrl.hostname;

  if (endpointHost.includes(".cdn.digitaloceanspaces.com")) {
    endpointHost = endpointHost.replace(
      ".cdn.digitaloceanspaces.com",
      ".digitaloceanspaces.com",
    );
  }

  let pathPrefix = "";
  if (endpointHost.endsWith(".digitaloceanspaces.com")) {
    if (!endpointHost.startsWith(`${bucket}.`)) {
      endpointHost = `${bucket}.${endpointHost}`;
    }
  } else if (!endpointHost.startsWith(`${bucket}.`)) {
    pathPrefix = `/${encodeURIComponent(bucket)}`;
  }

  return {
    accessKey,
    secretKey,
    region,
    bucket,
    endpointHost,
    pathPrefix,
    publicBaseUrl: rawPublic.replace(/\/+$/, ""),
  };
}

export function isMediaBucketConfigured(): boolean {
  return getS3Config() !== null;
}

function sha256Hex(data: Buffer | string): string {
  return createHash("sha256").update(data).digest("hex");
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return createHmac("sha256", key).update(data).digest();
}

function encodeS3Key(key: string): string {
  return key
    .split("/")
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

function signS3Request({
  config,
  method,
  canonicalUri,
  headers,
  payloadHash,
}: {
  config: S3Config;
  method: "PUT" | "DELETE";
  canonicalUri: string;
  headers: Record<string, string>;
  payloadHash: string;
}): Record<string, string> {
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);

  const normalizedHeaders: Record<string, string> = {};
  for (const [k, v] of Object.entries(headers)) {
    normalizedHeaders[k.toLowerCase()] = v.trim();
  }
  normalizedHeaders.host = config.endpointHost;
  normalizedHeaders["x-amz-content-sha256"] = payloadHash;
  normalizedHeaders["x-amz-date"] = amzDate;

  const sortedKeys = Object.keys(normalizedHeaders).sort();
  const canonicalHeaders = sortedKeys
    .map((key) => `${key}:${normalizedHeaders[key]}\n`)
    .join("");
  const signedHeaders = sortedKeys.join(";");

  const canonicalRequest = [
    method,
    canonicalUri,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const credentialScope = `${dateStamp}/${config.region}/s3/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmacSha256(`AWS4${config.secretKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, config.region);
  const kService = hmacSha256(kRegion, "s3");
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = hmacSha256(kSigning, stringToSign).toString("hex");

  return {
    ...normalizedHeaders,
    Authorization: `AWS4-HMAC-SHA256 Credential=${config.accessKey}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
  };
}

function extensionForMime(mime: string, fileName: string): string {
  const fromName = fileName.toLowerCase().match(/\.(jpe?g|png|webp|gif)$/)?.[1];
  if (fromName === "jpeg") return "jpg";
  if (fromName) return fromName;
  if (mime.includes("png")) return "png";
  if (mime.includes("webp")) return "webp";
  if (mime.includes("gif")) return "gif";
  return "jpg";
}

async function uploadPublicImage(
  keyPrefix: string,
  file: {
    name: string;
    type: string;
    size: number;
    arrayBuffer: () => Promise<ArrayBuffer>;
  },
): Promise<{ url: string; key: string }> {
  const config = getS3Config();
  if (!config) {
    throw new Error(
      "Object storage bucket is not configured in environment variables.",
    );
  }

  if (file.size <= 0) {
    throw new Error("Uploaded image is empty.");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("Image must be 8 MB or smaller.");
  }

  const mime = (file.type || "").toLowerCase();
  const ext = extensionForMime(mime, file.name);
  const looksAllowed =
    ALLOWED_MIME.has(mime) ||
    /\.(jpe?g|png|webp|gif)$/i.test(file.name);
  if (!looksAllowed) {
    throw new Error("Only JPG, PNG, WEBP, or GIF images are allowed.");
  }

  const contentType =
    mime && ALLOWED_MIME.has(mime)
      ? mime === "image/jpg"
        ? "image/jpeg"
        : mime
      : ext === "png"
        ? "image/png"
        : ext === "webp"
          ? "image/webp"
          : ext === "gif"
            ? "image/gif"
            : "image/jpeg";

  const buffer = Buffer.from(await file.arrayBuffer());
  const key = `${keyPrefix}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const encodedKey = encodeS3Key(key);
  const canonicalUri = `${config.pathPrefix}/${encodedKey}`;
  const payloadHash = sha256Hex(buffer);

  const signedHeaders = signS3Request({
    config,
    method: "PUT",
    canonicalUri,
    payloadHash,
    headers: {
      "Content-Type": contentType,
      "Content-Length": String(buffer.length),
      "x-amz-acl": "public-read",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });

  const targetUrl = `https://${config.endpointHost}${canonicalUri}`;
  const response = await fetch(targetUrl, {
    method: "PUT",
    headers: signedHeaders,
    body: buffer,
  });

  if (!response.ok) {
    const errBody = await response.text().catch(() => "");
    throw new Error(
      `Bucket upload failed (${response.status}): ${errBody.slice(0, 200) || response.statusText}`,
    );
  }

  return {
    key,
    url: `${config.publicBaseUrl}/${encodedKey}`,
  };
}

/**
 * Uploads a public blog/cover image to `blog/{kind}/…` in the bucket.
 * `offer` stores under `offer/popup/…` (same picker pipeline as blog covers).
 */
export async function uploadBlogImage(
  kind: "cover" | "inline" | "offer",
  file: {
    name: string;
    type: string;
    size: number;
    arrayBuffer: () => Promise<ArrayBuffer>;
  },
): Promise<{ url: string; key: string }> {
  if (kind === "offer") {
    return uploadPublicImage("offer/popup", file);
  }
  return uploadPublicImage(`blog/${kind}`, file);
}

/**
 * Uploads a trainer portrait to `trainers/portrait/…` in the bucket.
 */
export async function uploadTrainerPortrait(file: {
  name: string;
  type: string;
  size: number;
  arrayBuffer: () => Promise<ArrayBuffer>;
}): Promise<{ url: string; key: string }> {
  return uploadPublicImage("trainers/portrait", file);
}

/**
 * Uploads a public image into an arbitrary folder prefix (Spaces).
 */
export function uploadPublicImageFolder(
  folder: string,
  file: {
    name: string;
    type: string;
    size: number;
    arrayBuffer: () => Promise<ArrayBuffer>;
  },
): Promise<{ url: string; key: string }> {
  const clean = folder
    .trim()
    .replace(/^\/+|\/+$/g, "")
    .replace(/[^a-zA-Z0-9/_-]+/g, "-")
    .slice(0, 120);
  return uploadPublicImage(clean || "misc", file);
}

/**
 * Uploads an offer popup creative to `offer/popup/…` in the bucket.
 */
export function uploadOfferImage(file: {
  name: string;
  type: string;
  size: number;
  arrayBuffer: () => Promise<ArrayBuffer>;
}): Promise<{ url: string; key: string }> {
  return uploadPublicImageFolder("offer/popup", file);
}

/**
 * Uploads a gallery image to `gallery/{categorySlug}/…` in the bucket.
 */
export async function uploadGalleryImage(
  categorySlug: string,
  file: {
    name: string;
    type: string;
    size: number;
    arrayBuffer: () => Promise<ArrayBuffer>;
  },
): Promise<{ url: string; key: string }> {
  const clean = categorySlug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  const folder = clean || "uncategorized";
  return uploadPublicImage(`gallery/${folder}`, file);
}

/**
 * Deletes a bucket object when the URL belongs to our Spaces/S3 bucket.
 */
export async function deleteOwnedMediaByUrl(fileUrl: string): Promise<boolean> {
  const config = getS3Config();
  const key = extractOwnedObjectKey(fileUrl);
  if (!config || !key) return false;

  const encodedKey = encodeS3Key(key);
  const canonicalUri = `${config.pathPrefix}/${encodedKey}`;
  const payloadHash = sha256Hex("");

  const signedHeaders = signS3Request({
    config,
    method: "DELETE",
    canonicalUri,
    payloadHash,
    headers: {},
  });

  const targetUrl = `https://${config.endpointHost}${canonicalUri}`;
  const response = await fetch(targetUrl, {
    method: "DELETE",
    headers: signedHeaders,
  });

  return response.ok || response.status === 404;
}

/**
 * Collects markdown image URLs plus an optional cover URL for cleanup.
 */
export function collectBlogMediaUrls(
  coverUrl: string,
  markdownBody: string,
): string[] {
  const urls = new Set<string>();
  const cover = coverUrl.trim();
  if (cover) urls.add(cover);

  const imageRe = /!\[[^\]]*]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  for (const match of markdownBody.matchAll(imageRe)) {
    const url = match[1]?.trim();
    if (url) urls.add(url);
  }

  return Array.from(urls);
}
