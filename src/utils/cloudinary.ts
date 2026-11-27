import crypto from "crypto";

export interface CloudinaryUploadResult {
  url: string;
  secure_url: string;
  thumbnail_url: string;
  preview_url: string;
  public_id: string;
  width?: number;
  height?: number;
  format?: string;
}

export async function uploadToCloudinary(
  fileBuffer: Buffer,
  fileName: string = "product-image"
): Promise<CloudinaryUploadResult> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME || "ds2qmrvdg";
  const apiKey = process.env.CLOUDINARY_API_KEY || "177525765338821";
  const apiSecret = process.env.CLOUDINARY_API_SECRET || "-eyF5B1Vx2diYk-CAo6Df0xEUEQ";
  const folder = "the-handmade-vendor/products";
  const timestamp = Math.floor(Date.now() / 1000);

  // Cloudinary signature: sort parameters alphabetically and append API secret
  const stringToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash("sha1").update(stringToSign).digest("hex");

  const formData = new FormData();
  const blob = new Blob([fileBuffer]);
  formData.append("file", blob, fileName);
  formData.append("api_key", apiKey);
  formData.append("timestamp", timestamp.toString());
  formData.append("folder", folder);
  formData.append("signature", signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body: formData,
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error?.message || "Cloudinary image upload failed");
  }

  // Construct optimized URLs
  const secureUrl = data.secure_url;
  // Replace /upload/ with /upload/c_fill,w_300,h_300,q_auto,f_auto/ for thumbnail
  const thumbnailUrl = secureUrl.includes("/upload/")
    ? secureUrl.replace("/upload/", "/upload/c_fill,w_300,h_300,q_auto,f_auto/")
    : secureUrl;

  // Replace /upload/ with /upload/c_limit,w_1200,h_1200,q_auto,f_auto/ for preview
  const previewUrl = secureUrl.includes("/upload/")
    ? secureUrl.replace("/upload/", "/upload/c_limit,w_1200,h_1200,q_auto,f_auto/")
    : secureUrl;

  return {
    url: data.url,
    secure_url: secureUrl,
    thumbnail_url: thumbnailUrl,
    preview_url: previewUrl,
    public_id: data.public_id,
    width: data.width,
    height: data.height,
    format: data.format,
  };
}
