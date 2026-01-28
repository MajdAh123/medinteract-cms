"use client";

import { Box, Container, Typography, Button } from "@mui/material";
import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef } from "react";

export default function Page() {
  // Wrapper taller than viewport => keeps the hero pinned while we animate it out.
  const heroWrapRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroWrapRef,
    offset: ["start start", "end start"], // 0 at wrapper top, 1 when wrapper bottom hits top
  });

  // === HERO PARALLAX TIMELINE ===
  // Video shrinks continuously to (almost) nothing; fade only at the very end to avoid early peek
  const videoScale   = useTransform(scrollYProgress, [0, 0.98, 1], [1, 0.12, 0.01]);
  const videoOpacity = useTransform(scrollYProgress, [0.985, 1], [1, 0]);

  // Black veil ABOVE the video: starts dark, lightens to 0 while scrolling
  const blackOpacity = useTransform(scrollYProgress, [0, 1], [0.75, 0]);

  // Subtle glow (under veil, over video) to add depth; also fades out
  const glowOpacity  = useTransform(scrollYProgress, [0, 0.9, 1], [0.35, 0.12, 0]);

  // Base gradient under everything so nothing shows through before reveal
  const baseBgOpacity = useTransform(scrollYProgress, [0, 0.999, 1], [1, 1, 0]);

  // Slight lift on the overlay text while the hero collapses (parallax feeling)
  const titleY = useTransform(scrollYProgress, [0, 1], [0, -24]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.85, 1], [1, 1, 0]);

  // === NEXT SECTION ENTRANCE (only at the very end) ===
  const nextOpacity = useTransform(scrollYProgress, [0.998, 1], [0, 1]);
  const nextY       = useTransform(scrollYProgress, [0.998, 1], [120, 0]);

  // Reduced motion fallback
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      (videoScale as any).set(1);
      (videoOpacity as any).set(1);
      (blackOpacity as any).set(0.4);
      (glowOpacity as any).set(0.2);
      (baseBgOpacity as any).set(1);
      (titleY as any).set(0);
      (titleOpacity as any).set(1);
      (nextOpacity as any).set(1);
      (nextY as any).set(0);
    }
  }, [videoScale, videoOpacity, blackOpacity, glowOpacity, baseBgOpacity, titleY, titleOpacity, nextOpacity, nextY]);

  return (
    <Box sx={{ minHeight: "260dvh", bgcolor: "#0d0f12" }}>
      {/* ===== HERO WRAPPER (controls how long hero stays pinned) ===== */}
      <Box ref={heroWrapRef} sx={{ minHeight: "230dvh", position: "relative" }}>
        {/* ===== STICKY HERO ===== */}
        <Box sx={{ position: "sticky", top: 0, height: "100dvh", overflow: "hidden" }}>
          {/* Base gradient UNDER all hero content (prevents early peek) */}
          <motion.div style={{ opacity: baseBgOpacity }}>
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                background:
                  "radial-gradient(1200px 600px at 50% 30%, #12151b 0%, #0d0f12 65%)",
                zIndex: 0,
              }}
            />
          </motion.div>

          {/* VIDEO layer (scales down continuously; fades at the very end) */}
          <motion.div style={{ scale: videoScale, opacity: videoOpacity, height: "100%" }}>
            <Box sx={{ position: "relative", width: "100%", height: "100%" }}>
              <Box
                component="video"
                autoPlay
                muted
                loop
                playsInline
                poster="https://res.cloudinary.com/medcon-dam/image/upload/v1699999999/placeholder_poster.jpg"
                sx={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  transformOrigin: "50% 50%",
                  filter: "saturate(1.05)",
                  willChange: "transform, opacity",
                  zIndex: 1,
                }}
              >
                <source src="https://res.cloudinary.com/medcon-dam/video/upload/v1758875786/MedInteract/qrua5dxul4gfzilfkysi.mp4" type="video/mp4" />
              </Box>
            </Box>
          </motion.div>

          {/* GLOW layer (adds depth), ABOVE video but BELOW black veil */}
          <motion.div style={{ opacity: glowOpacity }}>
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                background:
                  "radial-gradient(800px 400px at 50% 30%, rgba(255,255,255,0.12), transparent 60%)",
                mixBlendMode: "screen",
                zIndex: 2,
                pointerEvents: "none",
              }}
            />
          </motion.div>

          {/* BLACK veil ABOVE the video that reduces opacity while scrolling */}
          <motion.div style={{ opacity: blackOpacity }}>
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                bgcolor: "black",
                zIndex: 3, // ABOVE video
                pointerEvents: "none",
              }}
            />
          </motion.div>

          {/* Fine grain (very subtle) for cinematic feel; fades out too */}
          <motion.div style={{ opacity: glowOpacity }}>
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                backgroundImage:
                  "repeating-linear-gradient(0deg, rgba(255,255,255,0.02) 0, rgba(255,255,255,0.02) 1px, transparent 1px, transparent 2px)",
                zIndex: 4,
                pointerEvents: "none",
              }}
            />
          </motion.div>

          {/* HERO CONTENT (on top) gently lifts as you scroll */}
          <motion.div style={{ y: titleY, opacity: titleOpacity }}>
            <Container
              maxWidth="md"
              sx={{
                position: "relative",
                zIndex: 5,
                height: "100dvh",
                display: "grid",
                placeItems: "center",
                textAlign: "center",
                px: 2,
              }}
            >
              <Box>
                <Typography
                  variant="h2"
                  sx={{
                    color: "white",
                    fontWeight: 800,
                    letterSpacing: 0.5,
                    mb: 2,
                    textShadow: "0 10px 30px rgba(0,0,0,0.45)",
                  }}
                >
                  Discover Dubai Real Estate
                </Typography>
                <Typography sx={{ color: "rgba(255,255,255,0.85)", mb: 4, maxWidth: 760, mx: "auto" }}>
                  Scroll down—watch the hero collapse away before the next section arrives.
                </Typography>
                <Button variant="contained" size="large">Explore Listings</Button>
              </Box>
            </Container>
          </motion.div>
        </Box>
      </Box>

      {/* ===== NEXT SECTION (appears only after hero is fully gone) ===== */}
      <Box sx={{ minHeight: "120dvh", display: "grid", placeItems: "center" }}>
        <motion.div style={{ opacity: nextOpacity, y: nextY }}>
          <Container maxWidth="md" sx={{ textAlign: "center", px: 2 }}>
            <Typography
              component="div"
              sx={{
                fontSize: { xs: "18vw", sm: "16vw", md: "14vw" },
                fontWeight: 900,
                lineHeight: 1,
                color: "transparent",
                WebkitTextStroke: "2px rgba(255,255,255,0.9)",
                letterSpacing: { xs: "0.08em", md: "0.04em" },
                userSelect: "none",
              }}
            >
              JAC
            </Typography>
            <Typography sx={{ mt: 3, color: "rgba(255,255,255,0.8)" }}>
              Luxury • Architecture • Comfort
            </Typography>
          </Container>
        </motion.div>
      </Box>
    </Box>
  );
}
