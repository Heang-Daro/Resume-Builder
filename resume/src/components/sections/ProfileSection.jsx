import InputBox from "../InputBox.jsx";
import { User, Camera, Trash2, Crop as CropIcon } from "lucide-react";
import { useState, useEffect, useRef, useCallback } from "react";
import { removeBackground } from "@imgly/background-removal";

// Background removal runs much faster on smaller images — the model
// doesn't need full resolution to produce a clean mask.
const MAX_BG_REMOVAL_DIM = 1024;
const MAX_UPLOAD_DIM = 1200;
const UPLOAD_QUALITY = 0.9;

function resizeFileForUpload(file, maxDim = MAX_UPLOAD_DIM, quality = UPLOAD_QUALITY) {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      const { width, height } = img;
      const scale = Math.min(1, maxDim / Math.max(width, height));
      const w = Math.max(1, Math.round(width * scale));
      const h = Math.max(1, Math.round(height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;

      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);

      const outType = file.type === "image/png" ? "image/png" : "image/jpeg";
      const outName = (file.name || "profile").replace(/\.[^.]+$/, "") + (outType === "image/png" ? ".png" : ".jpg");

      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(url);
          if (!blob) return reject(new Error("Failed to resize image"));
          resolve(new File([blob], outName, { type: outType }));
        },
        outType,
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image for resizing"));
    };

    img.src = url;
  });
}

// ─────────────────────────────
// Resize a File down to maxDim (longest side), returns a new File
// ─────────────────────────────
function resizeFileForProcessing(file, maxDim) {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      const { width, height } = img;
      const scale = Math.min(1, maxDim / Math.max(width, height));
      const w = Math.max(1, Math.round(width * scale));
      const h = Math.max(1, Math.round(height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;

      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);

      canvas.toBlob((blob) => {
        URL.revokeObjectURL(url);
        if (!blob) return reject(new Error("Failed to resize image"));
        resolve(new File([blob], file.name || "image.png", { type: "image/png" }));
      }, "image/png");
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image for resizing"));
    };

    img.src = url;
  });
}

// ─────────────────────────────
// Simple square crop modal (no external dependency)
// ─────────────────────────────
function CropModal({ src, onCancel, onApply }) {
  const imgRef = useRef(null);
  const stageRef = useRef(null);

  const [ready, setReady] = useState(false);
  const [box, setBox] = useState({ x: 20, y: 20, size: 160 });
  const dragState = useRef(null); // { mode: 'move'|'resize', startX, startY, startBox }

  const STAGE_MAX = 360; // displayed stage size cap (px)
  const [stageSize, setStageSize] = useState({ w: STAGE_MAX, h: STAGE_MAX });

  useEffect(() => {
    const img = new window.Image();
    img.onload = () => {
      const ratio = img.naturalWidth / img.naturalHeight;
      let w = STAGE_MAX;
      let h = STAGE_MAX;
      if (ratio > 1) h = Math.round(STAGE_MAX / ratio);
      else w = Math.round(STAGE_MAX * ratio);

      setStageSize({ w, h });

      const initSize = Math.round(Math.min(w, h) * 0.7);
      setBox({
        x: Math.round((w - initSize) / 2),
        y: Math.round((h - initSize) / 2),
        size: initSize,
      });

      setReady(true);
    };
    img.src = src;
  }, [src]);

  const clampBox = useCallback(
    (next) => {
      let { x, y, size } = next;
      const maxSize = Math.min(stageSize.w, stageSize.h);
      size = Math.max(30, Math.min(size, maxSize));
      x = Math.max(0, Math.min(x, stageSize.w - size));
      y = Math.max(0, Math.min(y, stageSize.h - size));
      return { x, y, size };
    },
    [stageSize]
  );

  const onPointerMove = useCallback(
    (e) => {
      const d = dragState.current;
      if (!d) return;

      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;

      if (d.mode === "move") {
        setBox(clampBox({ ...d.startBox, x: d.startBox.x + dx, y: d.startBox.y + dy }));
      } else {
        const delta = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
        setBox(clampBox({ ...d.startBox, size: d.startBox.size + delta }));
      }
    },
    [clampBox]
  );

  const onPointerUp = useCallback(() => {
    dragState.current = null;
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);
  }, [onPointerMove]);

  const onPointerDownMove = (e) => {
    e.preventDefault();
    dragState.current = {
      mode: "move",
      startX: e.clientX,
      startY: e.clientY,
      startBox: { ...box },
    };
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  };

  const onPointerDownResize = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragState.current = {
      mode: "resize",
      startX: e.clientX,
      startY: e.clientY,
      startBox: { ...box },
    };
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  };

  useEffect(() => {
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [onPointerMove, onPointerUp]);

  const handleApply = () => {
    const img = imgRef.current;
    if (!img) return;

    const scaleX = img.naturalWidth / stageSize.w;
    const scaleY = img.naturalHeight / stageSize.h;

    const sx = box.x * scaleX;
    const sy = box.y * scaleY;
    const sSize = box.size * ((scaleX + scaleY) / 2);

    const outSize = 512; // fixed output resolution for the cropped square
    const canvas = document.createElement("canvas");
    canvas.width = outSize;
    canvas.height = outSize;

    const ctx = canvas.getContext("2d");
    try {
      ctx.drawImage(img, sx, sy, sSize, sSize, 0, 0, outSize, outSize);
      canvas.toBlob((blob) => {
        if (blob) onApply(blob);
      }, "image/png");
    } catch (err) {
      console.error("Crop failed:", err);
      alert("Unable to crop this image. Please re-upload the photo and try again.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl">
        <h3 className="mb-3 text-sm font-semibold text-gray-800">Crop Photo</h3>

        <div
          ref={stageRef}
          className="relative mx-auto select-none overflow-hidden rounded-xl bg-gray-100"
          style={{ width: stageSize.w, height: stageSize.h }}
        >
          <img
            ref={imgRef}
            src={src}
            crossOrigin="anonymous"
            alt="Crop preview"
            draggable={false}
            className="pointer-events-none absolute left-0 top-0"
            style={{ width: stageSize.w, height: stageSize.h }}
          />

          {ready && (
            <div
              onPointerDown={onPointerDownMove}
              className="absolute cursor-move touch-none border-2 border-purple-500 bg-purple-500/10"
              style={{
                left: box.x,
                top: box.y,
                width: box.size,
                height: box.size,
              }}
            >
              <div
                onPointerDown={onPointerDownResize}
                className="absolute -bottom-2 -right-2 h-5 w-5 cursor-se-resize touch-none rounded-full border-2 border-white bg-purple-500 shadow"
              />
            </div>
          )}
        </div>

        {ready && (
          <div className="mt-3 flex items-center gap-2">
            <span className="text-[11px] font-medium text-gray-500">Size</span>
            <input
              type="range"
              min={30}
              max={Math.max(30, Math.min(stageSize.w, stageSize.h))}
              value={box.size}
              onChange={(e) => setBox(clampBox({ ...box, size: Number(e.target.value) }))}
              className="flex-1 accent-purple-600"
            />
          </div>
        )}

        <p className="mt-2 text-center text-[11px] text-gray-400">
          Drag to move · drag the corner dot to resize
        </p>

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-gray-200 px-4 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApply}
            disabled={!ready}
            className="rounded-lg bg-purple-600 px-4 py-2 text-xs font-medium text-white hover:bg-purple-700 disabled:opacity-50"
          >
            Apply Crop
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ProfileSection({
  resume,
  update,
  setProfileFile,
}) {
  const p = resume.profileInfo || {};

  const set = (key, value) =>
    update("profileInfo", {
      ...p,
      [key]: value,
    });

  const [preview, setPreview] = useState(
    p.profilePreviewUrl || ""
  );

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [removed, setRemoved] = useState(false);
  const [showCrop, setShowCrop] = useState(false);

  useEffect(() => {
    if (p.profilePreviewUrl && !preview) {
      setPreview(p.profilePreviewUrl);
    }
  }, [p.profilePreviewUrl]);

  useEffect(() => {
    return () => {
      if (preview?.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const fileToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => resolve(reader.result);

      reader.onerror = reject;

      reader.readAsDataURL(file);
    });

  const handleImageChange = async (e) => {
    const selectedFile = e.target.files?.[0];
    e.target.value = "";

    if (!selectedFile) return;

    try {
      const resizedFile = await resizeFileForUpload(selectedFile, MAX_UPLOAD_DIM, UPLOAD_QUALITY);

      setFile(resizedFile);
      setProfileFile(resizedFile);

      const base64 = await fileToBase64(resizedFile);

      setPreview(base64);
      set("profilePreviewUrl", base64);
    } catch (err) {
      console.error("Image upload failed:", err);
      alert("Failed to process image. Please try another JPEG or PNG photo.");
    }
  };

  const handleRemoveBackground = async () => {
    if (!file) {
      alert("Please upload an image first.");
      return;
    }

    setLoading(true);
    setProgress(0);

    try {
      // 🔥 Downscale before processing — this is the main speed win.
      // The model produces an equally clean mask on a 1024px image
      // as on a 12MP one, but in a fraction of the time.
      const resized = await resizeFileForProcessing(file, MAX_BG_REMOVAL_DIM);

      const blob = await removeBackground(resized, {
        model: "isnet_fp16",
        progress: (key, current, total) => {
          if (!total) return;
          const percentage = Math.round((current / total) * 100);
          setProgress(percentage);
        },
      });

      const processedFile = new File([blob], "profile.png", {
        type: "image/png",
      });

      setFile(processedFile);
      setProfileFile(processedFile);

      const base64 = await fileToBase64(processedFile);

      setPreview(base64);
      setRemoved(true);
      set("profilePreviewUrl", base64);
    } catch (err) {
      console.error(err);
      alert("Failed to remove background.");
    } finally {
      setLoading(false);
      setTimeout(() => setProgress(0), 500);
    }
  };

  const handleRemoveImage = () => {
    setPreview("");
    setFile(null);
    setLoading(false);
    setRemoved(false);

    setProfileFile(null);
    set("profilePreviewUrl", "");
  };

  const handleCropApply = async (blob) => {
    const croppedFile = new File([blob], "profile-cropped.png", {
      type: "image/png",
    });

    setFile(croppedFile);
    setProfileFile(croppedFile);

    const base64 = await fileToBase64(croppedFile);

    setPreview(base64);
    set("profilePreviewUrl", base64);

    setShowCrop(false);
  };

  return (
    <div className="space-y-5">

      {/* Profile */}

      <div className="flex items-center gap-5">

        <div className="relative h-20 w-20 overflow-hidden rounded-2xl border-2 border-purple-100 bg-gradient-to-br from-purple-100 to-violet-200">

          {preview ? (
            <img
              src={preview}
              alt="Profile"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <User
                size={32}
                className="text-purple-400"
              />
            </div>
          )}

          <label className="absolute inset-0 flex cursor-pointer items-center justify-center bg-black/40 opacity-0 transition hover:opacity-100">

            <Camera
              size={18}
              className="text-white"
            />

            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />

          </label>

        </div>

        <div className="flex-1">

          <p className="text-sm font-semibold text-gray-800">
            {p.fullName || "Your Name"}
          </p>

          <p className="text-xs text-gray-400">
            {p.designation || "Your Title"}
          </p>

          <p className="mt-1 text-[11px] text-gray-400">
            Click photo to upload or change
          </p>

          {preview && (
            <div className="mt-3 flex flex-wrap gap-2">

              <button
                type="button"
                onClick={() => setShowCrop(true)}
                disabled={loading}
                className="flex items-center gap-1.5 rounded-lg border border-purple-200 px-3 py-2 text-xs font-medium text-purple-600 hover:bg-purple-50 disabled:opacity-50"
              >
                <CropIcon size={14} />
                Crop
              </button>

              <button
                type="button"
                onClick={handleRemoveBackground}
                disabled={loading}
                className="rounded-lg border border-blue-200 px-3 py-2 text-xs font-medium text-blue-600 hover:bg-blue-50 disabled:opacity-50"
              >
                {loading
                  ? `Processing... ${progress}%`
                  : removed
                  ? "Background Removed"
                  : "Remove Background"}
              </button>

              <button
                type="button"
                onClick={handleRemoveImage}
                className="flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
              >
                <Trash2 size={14} />
                Remove Photo
              </button>

            </div>
          )}

        </div>

      </div>

      {/* Inputs */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

        <InputBox
          label="Full Name"
          value={p.fullName || ""}
          onChange={(e) =>
            set("fullName", e.target.value)
          }
        />

        <InputBox
          label="Designation"
          value={p.designation || ""}
          onChange={(e) =>
            set("designation", e.target.value)
          }
        />

      </div>

      {/* Summary */}

      <div>

        <label className="mb-1.5 block text-xs font-semibold text-gray-500">
          Summary
        </label>

        <textarea
          rows={5}
          value={p.summary || ""}
          onChange={(e) =>
            set("summary", e.target.value)
          }
          placeholder="Write a short professional summary..."
          className="w-full resize-none rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-purple-400 focus:ring-2 focus:ring-purple-500/20"
        />

      </div>

      {showCrop && preview && (
        <CropModal
          src={preview}
          onCancel={() => setShowCrop(false)}
          onApply={handleCropApply}
        />
      )}

    </div>
  );
}