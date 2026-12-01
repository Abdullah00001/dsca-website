/**
 * @fileoverview S3 / DigitalOcean Spaces storage helpers for certificate PDFs.
 * Uses native Node `crypto` AWS Signature Version 4 so uploads/deletes require no extra SDK.
 * @module libs/storage/s3-certificates
 */

import { createHash, createHmac } from "node:crypto";

const MAX_PDF_BYTES = 15 * 1024 * 1024; // 15 MB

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

  // DigitalOcean Spaces `.cdn.` domains are read-only CDN edge hosts;
  // S3 API PUT/DELETE writes must target the origin Spaces host.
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

export function isBucketConfigured(): boolean {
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

function sanitizeRollSlug(roll: string): string {
  const clean = roll
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return clean || "cert";
}

/**
 * Validates and uploads a certificate PDF to the configured S3/Spaces bucket.
 */
export async function uploadCertificatePdf(
  roll: string,
  file: { name: string; type: string; arrayBuffer: () => Promise<ArrayBuffer>; size: number },
): Promise<{ url: string; key: string }> {
  const config = getS3Config();
  if (!config) {
    throw new Error("Object storage bucket is not configured in environment variables.");
  }

  if (file.size <= 0) {
    throw new Error("Uploaded certificate file is empty.");
  }
  if (file.size > MAX_PDF_BYTES) {
    throw new Error("Certificate PDF must be 15 MB or smaller.");
  }

  const isPdfName = file.name.toLowerCase().endsWith(".pdf");
  const isPdfMime = !file.type || file.type === "application/pdf";
  if (!isPdfName && !isPdfMime) {
    throw new Error("Only PDF files are allowed for certificate uploads.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const key = `certificates/${sanitizeRollSlug(roll)}-${Date.now()}.pdf`;
  const encodedKey = encodeS3Key(key);
  const canonicalUri = `${config.pathPrefix}/${encodedKey}`;
  const payloadHash = sha256Hex(buffer);

  const signedHeaders = signS3Request({
    config,
    method: "PUT",
    canonicalUri,
    payloadHash,
    headers: {
      "Content-Type": "application/pdf",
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
 * Extracts the bucket object key if `fileUrl` belongs to our configured S3/Spaces bucket.
 * Returns `null` for external links (such as legacy Google Drive URLs).
 */
export function extractOwnedObjectKey(fileUrl: string): string | null {
  const config = getS3Config();
  const cleanUrl = fileUrl.trim();
  if (!config || !cleanUrl) return null;

  try {
    const parsed = new URL(cleanUrl);
    const publicHost = new URL(config.publicBaseUrl).hostname;
    if (
      parsed.hostname !== publicHost &&
      parsed.hostname !== config.endpointHost
    ) {
      return null;
    }

    let pathname = decodeURIComponent(parsed.pathname).replace(/^\/+/, "");
    if (config.pathPrefix && pathname.startsWith(`${config.bucket}/`)) {
      pathname = pathname.slice(config.bucket.length + 1);
    }
    return pathname || null;
  } catch {
    return null;
  }
}

/**
 * Deletes an uploaded certificate PDF from the bucket if the URL is owned by this bucket.
 */
export async function deleteCertificatePdfByUrl(fileUrl: string): Promise<boolean> {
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

