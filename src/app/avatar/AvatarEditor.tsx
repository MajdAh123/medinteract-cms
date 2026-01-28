// app/components/AvatarEditor.tsx
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Cropper, { Area } from "react-easy-crop";
import { Box, Stack, Slider, Button, Typography, IconButton, Divider, alpha, Paper, InputAdornment, TextField } from "@mui/material";
import Grid from "@mui/material/Grid"; // Grid2 API with `size` prop
import UploadFileRounded from "@mui/icons-material/UploadFileRounded";
import RotateRightRounded from "@mui/icons-material/RotateRightRounded";
import RestartAltRounded from "@mui/icons-material/RestartAltRounded";
import DownloadRounded from "@mui/icons-material/DownloadRounded";
import LinkRounded from "@mui/icons-material/LinkRounded";

/* =========================================================
   Utility: crop + rotate an image to a canvas and return Blob
   ========================================================= */
async function getCroppedImage(
  src: string,
  crop: Area,
  rotation = 0,
  outputType: "image/png" | "image/webp" = "image/png"
): Promise<{ blob: Blob; dataUrl: string }> {
  const image = await loadImage(src);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context not available");

  const radians = (rotation * Math.PI) / 180;
  const safeW = Math.ceil(Math.abs(Math.cos(radians) * image.width) + Math.abs(Math.sin(radians) * image.height));
  const safeH = Math.ceil(Math.abs(Math.sin(radians) * image.width) + Math.abs(Math.cos(radians) * image.height));

  // Draw the rotated image on a temp canvas
  const temp = document.createElement("canvas");
  temp.width = safeW;
  temp.height = safeH;
  const tctx = temp.getContext("2d")!;
  tctx.translate(safeW / 2, safeH / 2);
  tctx.rotate(radians);
  tctx.drawImage(image, -image.width / 2, -image.height / 2);

  // Now extract the crop area to the final canvas
  canvas.width = crop.width;
  canvas.height = crop.height;
  ctx.drawImage(
    temp,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    crop.width,
    crop.height
  );

  const blob: Blob = await new Promise((resolve) => canvas.toBlob((b) => resolve(b as Blob), outputType, 0.95));
  const dataUrl = canvas.toDataURL(outputType, 0.95);
  return { blob, dataUrl };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new Image();
    img.crossOrigin = "anonymous"; // helpful for remote images
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = src;
  });
}

/* =========================================================
   Component: AvatarEditor
   - Square crop with live circular preview
   - Export as PNG/WebP
   - Drag & drop, file picker, or paste URL
   ========================================================= */
export default function AvatarEditor({
  initialImage,
  onExport,
  exportType = "image/png",
  previewSize = 180,
}: {
  initialImage?: string;
  onExport?: (out: { blob: Blob; dataUrl: string }) => void;
  exportType?: "image/png" | "image/webp";
  previewSize?: number;
}) {
  const [imageSrc, setImageSrc] = useState<string | null>(initialImage || null);
  const [zoom, setZoom] = useState(1.2);
  const [rotation, setRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [urlField, setUrlField] = useState("");

  const onCropComplete = useCallback((_croppedArea: Area, areaPixels: Area) => {
    setCroppedAreaPixels(areaPixels);
  }, []);

  const reset = () => {
    setZoom(1.2);
    setRotation(0);
  };

  const handleFile = async (file: File) => {
    const reader = new FileReader();
    reader.onload = () => setImageSrc(reader.result as string);
    reader.readAsDataURL(file);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (f) handleFile(f);
  };

  const onPasteUrl = async () => {
    if (!urlField) return;
    setImageSrc(urlField);
  };

  const exportImage = async () => {
    if (!imageSrc || !croppedAreaPixels) return;
    const out = await getCroppedImage(imageSrc, croppedAreaPixels, rotation, exportType);
    onExport?.(out);
    // offer a download by default for convenience
    const a = document.createElement("a");
    a.href = out.dataUrl;
    a.download = `avatar.${exportType === "image/webp" ? "webp" : "png"}`;
    a.click();
  };

  const previewMask = useMemo(
    () => ({
      width: previewSize,
      height: previewSize,
      borderRadius: "9999px",
      overflow: "hidden",
      boxShadow: "0 0 0 4px rgba(0,0,0,0.04)",
    } as const),
    [previewSize]
  );

  return (
    <Paper
      elevation={0}
      sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4, border: (t) => `1px solid ${alpha(t.palette.text.primary, 0.08)}` }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
    >
      <Stack spacing={2.5}>
        <Typography variant="h5" fontWeight={700}>Avatar Editor</Typography>
        <Typography variant="body2" color="text.secondary">
          Drop an image here, paste a URL, or use the file picker. Adjust zoom & rotation, then export a crisp round avatar.
        </Typography>

        {/* Controls */}
        <Grid container spacing={2.5} alignItems="center">
          <Grid size={{ xs: 12, md: 8 }}>
            <Box
              sx={{
                position: "relative",
                width: "100%",
                aspectRatio: "1 / 1",
                borderRadius: 3,
                overflow: "hidden",
                bgcolor: (t) => alpha(t.palette.text.primary, 0.06),
              }}
            >
              {imageSrc ? (
                <Cropper
                  image={imageSrc}
                  crop={{ x: 0, y: 0 }}
                  zoom={zoom}
                  rotation={rotation}
                  aspect={1}
                  onZoomChange={setZoom}
                  onRotationChange={setRotation}
                  onCropChange={() => {}}
                  onCropComplete={onCropComplete}
                  showGrid={false}
                  cropShape="round"
                  restrictPosition
                />
              ) : (
                <Stack alignItems="center" justifyContent="center" sx={{ height: "100%", gap: 1 }}>
                  <UploadFileRounded />
                  <Typography variant="body2" color="text.secondary">Drop image or use buttons below</Typography>
                </Stack>
              )}
            </Box>
          </Grid>

          {/* Right: live preview + pickers */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Stack spacing={2}>
              <Typography variant="subtitle2">Live Preview</Typography>
              <Box sx={{ ...previewMask, alignSelf: "start" }}>
                {/* We just re-render the same crop area by re-using Cropper values in a lightweight way:
                    For the preview we can show the raw image with CSS transforms. */}
                {imageSrc ? (
                  <Box
                    component="img"
                    src={imageSrc}
                    alt="Preview"
                    sx={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      transform: `scale(${zoom}) rotate(${rotation}deg)`,
                      transformOrigin: "center",
                    }}
                  />
                ) : (
                  <Box sx={{ width: "100%", height: "100%", bgcolor: (t) => alpha(t.palette.text.primary, 0.06) }} />
                )}
              </Box>

              <Divider sx={{ my: 0.5 }} />

              <Stack spacing={1.5}>
                <Typography variant="subtitle2">Zoom</Typography>
                <Slider value={zoom} min={1} max={4} step={0.01} onChange={(_, v) => setZoom(v as number)} />

                <Stack direction="row" alignItems="center" justifyContent="space-between">
                  <Typography variant="subtitle2">Rotation</Typography>
                  <IconButton onClick={() => setRotation((r) => (r + 90) % 360)}><RotateRightRounded /></IconButton>
                </Stack>
                <Slider value={rotation} min={-180} max={180} step={1} onChange={(_, v) => setRotation(v as number)} />

                <Stack direction="row" spacing={1}>
                  <Button variant="outlined" startIcon={<RestartAltRounded />} onClick={reset}>Reset</Button>
                  <Button variant="contained" startIcon={<DownloadRounded />} onClick={exportImage} disabled={!imageSrc || !croppedAreaPixels}>Export</Button>
                </Stack>
              </Stack>
            </Stack>
          </Grid>
        </Grid>

        <Divider />

        {/* Sources: file picker + URL */}
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
          <Button component="label"  color="primary" startIcon={<UploadFileRounded />} sx={{
            border: (t) => `1px dashed ${alpha(t.palette.primary.main, 0.4)}`,
            bgcolor: (t) => alpha(t.palette.primary.main, 0.06),
            '&:hover': { bgcolor: (t) => alpha(t.palette.primary.main, 0.1) }
          }}>
            Choose Image
            <input type="file" accept="image/*" hidden onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }} />
          </Button>

          <TextField
            fullWidth
            size="small"
            placeholder="Paste image URL (https://...)"
            value={urlField}
            onChange={(e) => setUrlField(e.target.value)}
            InputProps={{ startAdornment: <InputAdornment position="start"><LinkRounded /></InputAdornment> }}
          />
          <Button variant="outlined" onClick={onPasteUrl}>Load URL</Button>
        </Stack>
      </Stack>
    </Paper>
  );
}

/* =============================
   Example usage (app/avatar/page.tsx)
   ============================= */
// Create a page at app/avatar/page.tsx and render the component

// "use client"; // <-- Not needed here if using a separate client component
// import { Container, Stack, Typography } from "@mui/material";
// import AvatarEditor from "@/components/AvatarEditor";
//
// export default function AvatarPage() {
//   return (
//     <Container sx={{ py: 6 }}>
//       <Stack spacing={2}>
//         <Typography variant="h4" fontWeight={800}>Create Your Avatar</Typography>
//         <AvatarEditor onExport={(out) => console.log("Exported", out)} exportType="image/png" />
//       </Stack>
//     </Container>
//   );
// }

/* =============================
   Install deps
   =============================
   npm i react-easy-crop
   # or
   yarn add react-easy-crop
*/

