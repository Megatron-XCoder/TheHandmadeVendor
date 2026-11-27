import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_SESSION_COOKIE, verifyAdminSession } from "@/utils/adminAuth";
import { uploadToCloudinary } from "@/utils/cloudinary";

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate Curator Admin Session
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
    const { valid: isSessionValid } = await verifyAdminSession(sessionCookie);

    if (!isSessionValid) {
      return NextResponse.json(
        { error: "Unauthorized. Curator session required." },
        { status: 401 }
      );
    }

    // 2. Parse Multipart Form Data
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "No image file provided for upload." },
        { status: 400 }
      );
    }

    // Validate file type
    const validMimeTypes = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];
    if (!validMimeTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Unsupported image format. Allowed: JPEG, PNG, WEBP, AVIF, GIF." },
        { status: 400 }
      );
    }

    // Convert File to Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 3. Upload to Cloudinary
    const result = await uploadToCloudinary(buffer, file.name);

    return NextResponse.json({
      success: true,
      image: result,
    });
  } catch (error: any) {
    console.error("Cloudinary upload route error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to upload image to Cloudinary." },
      { status: 500 }
    );
  }
}
