import express from "express";
import multer from "multer";
import { createClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (String(file.mimetype || "").startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed."));
    }
  },
});

function getSupabaseUrl() {
  return String(process.env.SUPABASE_URL || "").replace(/\/+$/, "");
}

function getServiceRoleKey() {
  return String(
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_API_KEY || process.env.SUPABASE_ANON_KEY || "",
  ).trim();
}

function getStorageClient() {
  const url = getSupabaseUrl();
  const key = getServiceRoleKey();
  if (!url || !key) {
    throw new Error("SUPABASE_URL and a Supabase key are required for image uploads.");
  }
  return createClient(url, key);
}

function extensionForMime(mime) {
  const map = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/gif": "gif",
    "image/webp": "webp",
    "image/svg+xml": "svg",
  };
  return map[String(mime || "").toLowerCase()] || "jpg";
}

function runUpload(req, res, next) {
  upload.single("file")(req, res, (err) => {
    if (err) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ success: false, message: "Image must be 10 MB or smaller." });
      }
      return res.status(400).json({
        success: false,
        message: String(err?.message || "Upload rejected."),
      });
    }
    next();
  });
}

router.post("/product-image", runUpload, async (req, res) => {
  try {
    if (!req.file || !req.file.buffer?.length) {
      return res.status(400).json({
        success: false,
        message: "Missing image file (multipart field name: file).",
      });
    }

    const userId = String(req.auth?.user?.id || "anonymous").replace(/[^a-zA-Z0-9-_]/g, "-");
    const bucket = String(process.env.SUPABASE_STORAGE_BUCKET || "product-images").trim() || "product-images";
    const ext = extensionForMime(req.file.mimetype);
    const objectPath = `${userId}/${Date.now()}-${randomBytes(6).toString("hex")}.${ext}`;

    const supabase = getStorageClient();
    const { data, error } = await supabase.storage.from(bucket).upload(objectPath, req.file.buffer, {
      contentType: req.file.mimetype || "image/jpeg",
      upsert: false,
    });

    if (error) {
      console.error("Supabase storage upload error:", error);
      return res.status(500).json({
        success: false,
        message:
          error.message ||
          "Storage upload failed. Create a public bucket (see SUPABASE_STORAGE_BUCKET) and ensure the service role can upload.",
      });
    }

    const { data: pub } = supabase.storage.from(bucket).getPublicUrl(data.path);
    const url = pub?.publicUrl || "";

    if (!url) {
      return res.status(500).json({
        success: false,
        message: "Upload succeeded but public URL could not be resolved.",
      });
    }

    return res.status(201).json({
      success: true,
      url,
    });
  } catch (error) {
    console.error("Product image upload error:", error);
    return res.status(500).json({
      success: false,
      message: String(error?.message || "Upload failed."),
    });
  }
});

export default router;
