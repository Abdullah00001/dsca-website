/**
 * @fileoverview Admin upload endpoint for trainer portraits.
 */

import { NextResponse } from "next/server";
import { adminConfigured, readSession } from "@/libs/admin-session";
import {
  isMediaBucketConfigured,
  uploadTrainerPortrait,
} from "@/libs/storage/s3-media";

export const dynamic = "force-dynamic";

async function authorize(): Promise<NextResponse | null> {
  if (!adminConfigured()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!(await readSession())) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }
  return null;
}

export async function POST(request: Request) {
  const denied = await authorize();
  if (denied) return denied;

  if (!isMediaBucketConfigured()) {
    return NextResponse.json(
      { error: "Object storage is not configured." },
      { status: 503 },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form payload" }, { status: 400 });
  }

  const fileEntry = formData.get("file");
  if (!fileEntry || typeof fileEntry === "string" || fileEntry.size <= 0) {
    return NextResponse.json({ error: "Image file is required." }, { status: 400 });
  }

  try {
    const uploaded = await uploadTrainerPortrait(fileEntry);
    return NextResponse.json({ ok: true, ...uploaded }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to upload image.",
      },
      { status: 400 },
    );
  }
}
