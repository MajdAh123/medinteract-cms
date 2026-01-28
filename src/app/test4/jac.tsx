"use client";

import { useRef } from "react";
import { Box, Container, Typography, Stack, Grid, Divider } from "@mui/material";
import { motion, useScroll, useTransform, useSpring, Variants } from "framer-motion";

const VIDEO_URL =
  "https://res.cloudinary.com/medcon-dam/video/upload/v1758875786/MedInteract/qrua5dxul4gfzilfkysi.mp4";

const BRONZE = "#B08D57";

export default function JACParallax() {
  const wrapRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ["start start", "end start"],
  });

  /* -------- VIDEO -------- */
  const videoScale   = useTransform(scrollYProgress, [0, 1], [1, 0.7]);
  const videoOpacity = useTransform(scrollYProgress, [0, 0.8, 1], [1, 0.25, 0]);

  /* -------- JAC: enters small, rises, grows until 80vw cap --------
     We place JAC inside a 80vw container and scale 0.6 -> 1.0.
     Because the container is width:80vw, scale=1 is the hard max.
  */
  const jacY     = useTransform(scrollYProgress, [0.00, 0.18, 0.42], ["70vh", "0vh", "-2vh"]);
  const jacScale = useTransform(scrollYProgress, [0.00, 0.18, 0.42], [0.6, 0.9, 1.0]); // cap at 1
  const jacOpacity = useTransform(scrollYProgress, [0.04, 0.50, 0.60], [1, 1, 0.0]);

  /* -------- White takeover (no haze) -------- */
  const whiteClip = useTransform(
    scrollYProgress,
    [0.40, 0.58],
    ["inset(50% round 24px)", "inset(0% round 0px)"],
  );
  // const whiteOpacity = useTransform(scrollYProgress, [0.40, 0.58], [0, 1]);
  const whiteOpacity = useTransform(scrollYProgress, [0.38, 0.50, 0.51], [0, 1, 1]);


  /* -------- Content (staggered + crisp) -------- */
  // const contentY = useTransform(scrollYProgress, [0.54, 0.72], ["-80px", "0px"]);
  // const contentOpacity = useTransform(scrollYProgress, [0.54, 0.82], [0, 1]);
  const contentY       = useTransform(scrollYProgress, [0.48, 0.62], ["-80px", "0px"]);
const contentOpacity = useTransform(scrollYProgress, [0.48, 0.62, 0.63], [0, 1, 1]);

  // Slight spring to make it feel premium (on supported props)
  const contentYSpring = useSpring(contentY, { stiffness: 120, damping: 24, mass: 0.6 });

  // Child reveal variants
  // const fadeUp = {
  //   hidden: { opacity: 0, y: 24, filter: "blur(6px)" },
  //   show:   { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.6, ease: [0.42, 0, 0.58, 1] } },
  // };

  const fadeUp: Variants = {
    hidden: {
      opacity: 0,
      y: 24,
      filter: "blur(6px)",
    },
    show: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: 0.6,
        ease: [0.25, 0.1, 0.25, 1], // cubic-bezier (easeOut)
      },
    },
  };
  

  return (
    <Box
      ref={wrapRef}
      sx={{
        height: { xs: "300vh", sm: "280vh" },
        position: "relative",
        backgroundColor: "#fff",
      }}
    >
      <Box sx={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden" }}>
        {/* VIDEO */}
        <motion.div style={{ position: "absolute", inset: 0, scale: videoScale }}>
          <motion.video
            autoPlay playsInline muted loop
            style={{
              position: "absolute",
              inset: 0,
              width: "100%", height: "100%", objectFit: "cover",
              opacity: videoOpacity as any,
              filter: "saturate(1.05) contrast(1.05)",
            }}
          >
            <source src={VIDEO_URL} />
          </motion.video>
        </motion.div>

        {/* JAC (max 80vw) */}
        <motion.div
          style={{
            position: "absolute", inset: 0, display: "grid", placeItems: "center",
            y: jacY as any, scale: jacScale, opacity: jacOpacity as any, zIndex: 2,
          }}
        >
          <Box
            sx={{
              width: "80vw", maxWidth: "80vw", overflow: "visible",
              display: "grid", placeItems: "center",
            }}
          >
            <Typography
              variant="h1"
              sx={{
                color: BRONZE,
                fontWeight: 800,
                letterSpacing: { xs: "0.02em", md: "0.06em" },
                fontSize: { xs: "18vw", sm: "16vw", md: "14vw" }, // base size; container caps to 80vw
                lineHeight: 1,
                textAlign: "center",
                userSelect: "none",
              }}
            >
              JAC
            </Typography>
          </Box>
        </motion.div>

        {/* WHITE takeover (solid, no tint) */}
        <motion.div
          style={{
            position: "absolute", inset: 0, background: "#fff",
            clipPath: whiteClip as any, opacity: whiteOpacity as any, zIndex: 3,
          }}
        />

        {/* CONTENT (staggered, crisp) */}
        <motion.div
          style={{ position: "relative", zIndex: 4, y: contentYSpring as any, opacity: contentOpacity as any }}
        >
          <Container
            maxWidth="lg"
            sx={{ height: "100vh", display: "flex", alignItems: "center", color: "#111" }}
            component={motion.div}
            initial="hidden"
            animate="show"
            transition={{ staggerChildren: 0.12, delayChildren: 0.1 }}
          >
            <Grid container spacing={5} alignItems="center">
              <Grid size={{xs:12,md:6}} >
                <Stack spacing={2}>
                  <Typography
                    component={motion.h2}
                    variants={fadeUp}
                    sx={{
                      fontWeight: 900,
                      letterSpacing: "0.06em",
                      fontSize: { xs: 36, sm: 50, md: 64 },
                      color: BRONZE,
                      lineHeight: 1.05,
                    }}
                  >
                    JAC IMMO
                  </Typography>

                  <Divider
                    component={motion.hr}
                    variants={fadeUp}
                    sx={{
                      width: 88,
                      height: 3,
                      border: "none",
                      bgcolor: BRONZE,
                      borderRadius: 1,
                    }}
                  />

                  <Typography component={motion.p} variants={fadeUp} sx={{ color: "#333", lineHeight: 1.7 }}>
                    Curating distinguished residences across Dubai — Downtown, Marina, Business Bay, and Palm.
                    Private viewings, discreet advisory, and end-to-end guidance for investors and end-users.
                  </Typography>

                  <Typography  component={motion.p} variants={fadeUp} sx={{ color: "#666" }}>
                    Off-plan & Ready Units • Prime Districts • Tailored Consultations
                  </Typography>
                </Stack>
              </Grid>

              <Grid size={{xs:12,md:6}} >
                <Box
                  component={motion.img}
                  variants={fadeUp}
                  alt="JAC IMMO"
                  src="https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=1600&auto=format&fit=crop"
                  sx={{
                    width: "100%",
                    height: { xs: 260, sm: 360, md: 440 },
                    objectFit: "cover",
                    borderRadius: 3,
                    boxShadow: "0 18px 60px rgba(0,0,0,0.15)",
                  }}
                />
              </Grid>
            </Grid>
          </Container>
        </motion.div>
      </Box>
    </Box>
  );
}
