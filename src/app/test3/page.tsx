"use client";

import { Box, Chip, Container, Stack, Typography } from "@mui/material";
import { motion, useMotionValue, useSpring, useTransform, useScroll } from "framer-motion";
import Image from "next/image";
import { useMemo, useRef } from "react";

type Pin = {
  id: string;
  label: string;
  price: string;
  // positions in % of the image (0..100)
  x: number;
  y: number;
  zDepth?: number; // positive = closer to user
};

const PINS: Pin[] = [
  { id: "marina-01", label: "Dubai Marina – 2BR", price: "AED 2.4M", x: 63, y: 62, zDepth: 80 },
  { id: "marina-02", label: "Marina Promenade", price: "AED 3.1M", x: 58, y: 55, zDepth: 60 },
  { id: "jbr-01",     label: "JBR Sea View",     price: "AED 4.2M", x: 48, y: 72, zDepth: 40 },
  { id: "bbay-01",    label: "Business Bay – Loft", price: "AED 2.9M", x: 30, y: 37, zDepth: 50 },
];

export default function Page() {
  return (
    <Box sx={{ bgcolor: "#0d0f12", color: "white" }}>
      <HeroIntro />
      <AerialParallaxSection />
      <AfterSection />
    </Box>
  );
}

function HeroIntro() {
  return (
    <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
      <Container maxWidth="md" sx={{ textAlign: "center" }}>
        <Typography variant="h2" fontWeight={800} gutterBottom>
          Explore Dubai from Above
        </Typography>
        <Typography sx={{ opacity: 0.8 }}>
          Scroll to glide over the city. Pins rise from key communities. Hover to preview.
        </Typography>
      </Container>
    </Box>
  );
}

function AerialParallaxSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"], // progress while this sticky scene is leaving
  });

  // Subtle zoom-in as you scroll
  const zoom = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const fade = useTransform(scrollYProgress, [0, 1], [1, 0.85]);

  // Mouse-driven 3D tilt (with smoothing springs)
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 120, damping: 20 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), { stiffness: 120, damping: 20 });

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const perspective = 900;

  return (
    <Box ref={sectionRef} sx={{ height: "220vh", position: "relative" }}>
      <Box
        onMouseMove={handleMouseMove}
        sx={{
          position: "sticky",
          top: 0,
          height: "100vh",
          overflow: "hidden",
          perspective,
          cursor: "grab",
        }}
      >
        {/* 3D scene wrapper */}
        <motion.div
          style={{
            height: "100%",
            transformStyle: "preserve-3d",
            rotateX: rx,
            rotateY: ry,
            scale: zoom,
            opacity: fade,
          }}
        >
          {/* BACK LAYER: soft gradient horizon */}
          <Layer z={-200} blur={30} opacity={0.8}>
            <Box
              sx={{
                width: "120%",
                height: "120%",
                position: "absolute",
                top: "-10%",
                left: "-10%",
                background:
                  "linear-gradient(180deg, rgba(14,16,20,1) 0%, rgba(14,16,20,0.2) 60%, rgba(14,16,20,1) 100%)",
              }}
            />
          </Layer>

          {/* BASE MAP LAYER */}
          <Layer z={0}>
            <Box sx={{ position: "absolute", inset: 0 }}>
              <Image
                src="https://www.shutterstock.com/image-vector/dubai-map-vector-poster-flyer-600nw-2318852507.jpg"
                alt="Dubai aerial"
                fill
                priority
                sizes="100vw"
                style={{ objectFit: "cover" }}
              />
            </Box>
          </Layer>

          {/* SHADOW/DEPTH fake layer */}
          <Layer z={30} blur={8} opacity={0.6}>
            <Box sx={{ position: "absolute", inset: 0, mixBlendMode: "multiply" }}>
              <Image
                src="https://images.unsplash.com/photo-1578926375605-eaf7559b145d?q=80&w=2400&auto=format&fit=crop"
                alt="Dubai aerial shadow"
                fill
                sizes="100vw"
                style={{ objectFit: "cover", transform: "scale(1.005) translateY(2px)" }}
              />
            </Box>
          </Layer>

          {/* FLOATING PINS (each has its own Z for parallax) */}
          {PINS.map((pin, i) => (
            <Pin3D key={pin.id} pin={pin} index={i} progress={scrollYProgress} />
          ))}

          {/* HUD / Legend */}
          <Layer z={160}>
            <Stack
              direction="row"
              spacing={1}
              sx={{
                position: "absolute",
                top: 16,
                left: 16,
                p: 1,
                bgcolor: "rgba(0,0,0,0.4)",
                borderRadius: 2,
                backdropFilter: "blur(6px)",
              }}
            >
              <Chip label="Dubai Marina" size="small" />
              <Chip label="JBR" size="small" />
              <Chip label="Business Bay" size="small" />
            </Stack>
          </Layer>
        </motion.div>
      </Box>
    </Box>
  );
}

function Layer({
  z = 0,
  children,
  blur = 0,
  opacity = 1,
}: {
  z?: number;
  children: React.ReactNode;
  blur?: number;
  opacity?: number;
}) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform: `translateZ(${z}px)`,
        filter: blur ? `blur(${blur}px)` : undefined,
        opacity,
        pointerEvents: "none",
      }}
    >
      {children}
    </div>
  );
}

function Pin3D({ pin, index, progress }: { pin: Pin; index: number; progress: any }) {
  const appear = useTransform(progress, [0, 0.15 + index * 0.07, 0.25 + index * 0.07], [0, 0, 1]);
  const rise = useTransform(progress, [0, 0.2 + index * 0.07, 0.35 + index * 0.07], [60, 60, 0]);
  const z = pin.zDepth ?? 60;

  // Little hover lift
  const hover = {
    initial: { scale: 0.9 },
    whileHover: { scale: 1.08, y: -6 },
    transition: { type: "spring" as const, stiffness: 300, damping: 18 },
  };

  return (
    <div
      style={{
        position: "absolute",
        left: `${pin.x}%`,
        top: `${pin.y}%`,
        transform: `translate(-50%, -50%) translateZ(${z}px)`,
        pointerEvents: "auto",
      }}
    >
      <motion.div
        style={{ opacity: appear as any, y: rise as any }}
        {...hover}
      >
        <PinBadge label={pin.label} price={pin.price} />
      </motion.div>
    </div>
  );
}

function PinBadge({ label, price }: { label: string; price: string }) {
  return (
    <Stack
      direction="column"
      spacing={0.5}
      sx={{
        alignItems: "center",
        textAlign: "center",
      }}
    >
      <Box
        sx={{
          width: 10,
          height: 10,
          borderRadius: "50%",
          bgcolor: "#38bdf8",
          boxShadow: "0 0 0 6px rgba(56,189,248,0.25)",
        }}
      />
      <Box
        sx={{
          mt: 1,
          px: 1.25,
          py: 0.75,
          bgcolor: "rgba(0,0,0,0.55)",
          border: "1px solid rgba(255,255,255,0.12)",
          borderRadius: 2,
          backdropFilter: "blur(6px)",
          minWidth: 170,
        }}
      >
        <Typography variant="body2" fontWeight={700} sx={{ lineHeight: 1.2 }}>
          {label}
        </Typography>
        <Typography variant="caption" sx={{ opacity: 0.9 }}>
          {price}
        </Typography>
      </Box>
    </Stack>
  );
}

function AfterSection() {
  return (
    <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
      <Container maxWidth="sm" sx={{ textAlign: "center" }}>
        <Typography variant="h3" fontWeight={800} gutterBottom>
          Continue Browsing
        </Typography>
        <Typography sx={{ opacity: 0.8 }}>
          This is where you can transition into your listings grid, map search, or lead form.
        </Typography>
      </Container>
    </Box>
  );
}

function goToTheHell(){
  return (
    <Box>
      <Typography>Welcome to Hell</Typography>
    </Box>
  );
}