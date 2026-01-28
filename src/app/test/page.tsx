// 'use client';

// import { useLayoutEffect, useRef } from 'react';
// import { Box, Button, Container, Stack, Typography, Card, CardContent } from '@mui/material';
// import gsap from 'gsap';
// import { ScrollTrigger } from 'gsap/ScrollTrigger';

// gsap.registerPlugin(ScrollTrigger);

// export default function Page() {
//   const rootRef = useRef<HTMLDivElement | null>(null);
//   const videoRef = useRef<HTMLVideoElement | null>(null);
//   const textRef = useRef<HTMLDivElement | null>(null);

//   useLayoutEffect(() => {
//     const ctx = gsap.context(() => {
//       const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

//       // Pin the hero and drive timeline by scroll
//       const tl = gsap.timeline({
//         scrollTrigger: {
//           trigger: '#scroll-scene',
//           start: 'top top',
//           end: '+=1400',                // length of the “virtual” scroll
//           scrub: true,                  // smooth linkage to scroll
//           pin: true,                    // page appears not to scroll
//           anticipatePin: 1,
//         }
//       });

//       if (!prefersReduced) {
//         tl
//           // video fades + slight scale
//           .to('#videoLayer', { opacity: 0, scale: 1.06, duration: 1.2, ease: 'power2.out' }, 0)
//           // text appears after a short overlap
//           .fromTo('#textLayer', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power2.out' }, 0.35);
//       } else {
//         // Minimal motion fallback
//         gsap.set('#videoLayer', { opacity: 0 });
//         gsap.set('#textLayer', { opacity: 1, y: 0 });
//       }

//       // Refresh on resize/orientation changes
//       const onResize = () => ScrollTrigger.refresh();
//       window.addEventListener('resize', onResize);
//       window.addEventListener('orientationchange', onResize);

//       return () => {
//         window.removeEventListener('resize', onResize);
//         window.removeEventListener('orientationchange', onResize);
//         ScrollTrigger.getAll().forEach((st) => st.kill());
//       };
//     }, rootRef);

//     return () => ctx.revert();
//   }, []);

//   return (
//     <Box ref={rootRef} sx={{ bgcolor: '#0b0b0b', color: '#fff', minHeight: '100vh' }}>
//       {/* --- SCENE: Pinned section that "doesn't scroll" visually --- */}
//       <Box id="scroll-scene" sx={{ position: 'relative', height: '100vh', overflow: 'hidden' }}>
//         {/* Layer: Video (will fade/scale out) */}
//         <Box
//           id="videoLayer"
//           sx={{
//             position: 'absolute',
//             inset: 0,
//             overflow: 'hidden',
//             borderRadius: { xs: 0, md: 3 },
//           }}
//         >
//           <Box
//             component="video"
//             ref={videoRef}
//             autoPlay
//             muted
//             loop
//             playsInline
//             poster="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1600&auto=format&fit=crop"
//             src="https://res.cloudinary.com/medcon-dam/video/upload/v1758875786/MedInteract/qrua5dxul4gfzilfkysi.mp4"
//             sx={{
//               position: 'absolute',
//               inset: 0,
//               width: '100%',
//               height: '100%',
//               objectFit: 'cover',
//               filter: 'brightness(0.65) contrast(1.05)',
//               transformOrigin: 'center center',
//             }}
//           />
//           <Box
//             sx={{
//               position: 'absolute',
//               inset: 0,
//               background: 'linear-gradient(180deg, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.65) 100%)',
//               pointerEvents: 'none',
//             }}
//           />
//           {/* Optional overlay content on the video */}
//           <Container
//             sx={{
//               position: 'relative',
//               zIndex: 1,
//               height: '100%',
//               display: 'grid',
//               placeItems: 'center',
//               textAlign: 'center',
//             }}
//           >
//             <Stack spacing={2} sx={{ maxWidth: 900 }}>
//               <Typography variant="h3" fontWeight={900} sx={{ letterSpacing: '-.02em' }}>
//                 Video Cover
//               </Typography>
//               <Typography variant="h6" sx={{ opacity: 0.9 }}>
//                 Scroll to reveal the content. The section stays pinned so it feels like no page scroll.
//               </Typography>
//             </Stack>
//           </Container>
//         </Box>

//         {/* Layer: Text (will fade/slide in) */}
//         <Box
//           id="textLayer"
//           ref={textRef}
//           sx={{
//             position: 'absolute',
//             inset: 0,
//             display: 'grid',
//             placeItems: 'center',
//             opacity: 0, // initial for GSAP
//           }}
//         >
//           <Container sx={{ textAlign: 'center' }}>
//             <Stack spacing={3} alignItems="center">
//               <Typography variant="h2" fontWeight={900} sx={{ letterSpacing: '-.02em' }}>
//                 Elegant Reveal
//               </Typography>
//               <Typography variant="h6" sx={{ maxWidth: 900, opacity: 0.95 }}>
//                 The video gently fades away while this headline and copy appear—driven entirely by your scroll.
//               </Typography>
//               <Stack direction="row" spacing={2}>
//                 <Button variant="contained" size="large" sx={{ borderRadius: 3, px: 4, fontWeight: 800 }}>
//                   Primary Action
//                 </Button>
//                 <Button variant="outlined" size="large" sx={{ borderRadius: 3, px: 4, fontWeight: 800, color: '#fff', borderColor: 'rgba(255,255,255,0.35)' }}>
//                   Secondary
//                 </Button>
//               </Stack>
//             </Stack>
//           </Container>
//         </Box>
//       </Box>

//       {/* --- Regular content below the pinned scene --- */}
//       <Container sx={{ py: { xs: 6, md: 10 } }}>
//         <Typography variant="h4" fontWeight={800} gutterBottom>
//           More Content
//         </Typography>
//         <Typography sx={{ opacity: 0.9, mb: 3 }}>
//           After the pinned scene finishes, the page scrolls normally. Add your sections here.
//         </Typography>

//         <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
//           <InfoCard title="Smooth Pinning">
//             The hero is pinned using GSAP ScrollTrigger so the viewport appears stationary while the timeline plays.
//           </InfoCard>
//           <InfoCard title="Cinematic Motion">
//             Gentle fade + tiny scale on the video, and a soft slide/fade for the text to keep it premium.
//           </InfoCard>
//           <InfoCard title="Accessible Defaults">
//             Honors prefers-reduced-motion with an instant state swap.
//           </InfoCard>
//         </Stack>
//       </Container>
//     </Box>
//   );
// }

// function InfoCard({ title, children }: { title: string; children: React.ReactNode }) {
//   return (
//     <Card sx={{ flex: 1, borderRadius: 3, background: 'linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.02))', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(6px)' }}>
//       <CardContent>
//         <Typography variant="h6" fontWeight={800} gutterBottom>
//           {title}
//         </Typography>
//         <Typography sx={{ opacity: 0.9 }}>{children}</Typography>
//       </CardContent>
//     </Card>
//   );
// }


'use client';

import { useLayoutEffect, useRef } from 'react';
import { Box, Container, Stack, Typography, Button, Card, CardContent } from '@mui/material';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function Page() {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '#pin',
          start: 'top top',
          end: '+=3200',      // << longer scene
          scrub: 0.6,         // << smooth scrub for luxury feel
          pin: true,
          anticipatePin: 1,
          // snap: 0.05,      // optional: add slight snapping to keyframes
        }
      });

      if (!prefersReduced) {
        // Perf hints
        gsap.set('#s1wrap', {
          willChange: 'transform, filter, clip-path, opacity',
          transformPerspective: 1200,
          transformStyle: 'preserve-3d',
        });

        // PHASE A: micro push-in (& vignette grows subtly)
        tl.to('#s1wrap', {
          scale: 1.04,
          duration: 0.35,
          ease: 'power2.out'
        }, 0);
        tl.to('#vignette', {
          opacity: 0.9,
          duration: 0.35,
          ease: 'power2.out'
        }, 0);

        // PHASE B: iris close (circle → small) + begin blur
        tl.to('#s1wrap', {
          clipPath: 'circle(18% at 50% 50%)',
          filter: 'blur(4px)',
          borderRadius: '22px',
          duration: 0.9,
          ease: 'power3.inOut'
        }, 0.25);

        // PHASE C: vanish to (almost) zero + stronger blur & slight 3D tilt
        tl.to('#s1wrap', {
          scale: 0.005,               // visually = 0
          clipPath: 'circle(0% at 50% 50%)',
          filter: 'blur(12px)',
          rotateX: 5,
          rotateY: -5,
          duration: 0.9,
          ease: 'power3.in'
        }, 1.05);

        // Video fades a bit earlier to avoid banding during iris close
        tl.to('#video', {
          opacity: 0.12,
          duration: 0.8,
          ease: 'power1.out'
        }, 0.35);

        // Grain overlay ramps a touch during vanish
        tl.to('#grain', {
          opacity: 0.18,
          duration: 0.9,
          ease: 'power2.inOut'
        }, 0.6);

        // SECTION 2 entrance: longer, airier
        tl.fromTo('#s2', {
          autoAlpha: 0, y: 140, scale: 0.96, filter: 'blur(10px)'
        }, {
          autoAlpha: 1, y: 0, scale: 1, filter: 'blur(0px)',
          duration: 1.2, ease: 'power3.out'
        }, 1.6);

        // Staggered word reveal for the H1
        tl.add(() => {
          const items = gsap.utils.toArray<HTMLElement>('#s2 [data-word]');
          gsap.fromTo(items,
            { y: 24, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.55, ease: 'power2.out', stagger: 0.08 }
          );
        }, 1.8);
      } else {
        // Reduced motion
        gsap.set('#s1wrap', { autoAlpha: 0, scale: 0.001, clipPath: 'circle(0% at 50% 50%)' });
        gsap.set('#s2', { autoAlpha: 1, y: 0, scale: 1, filter: 'none' });
      }

      const onResize = () => ScrollTrigger.refresh();
      window.addEventListener('resize', onResize);
      window.addEventListener('orientationchange', onResize);

      return () => {
        window.removeEventListener('resize', onResize);
        window.removeEventListener('orientationchange', onResize);
        ScrollTrigger.getAll().forEach(st => st.kill());
      };
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <Box ref={rootRef} sx={{ bgcolor: '#0b0b0b', color: '#fff' }}>
      {/* PINNED SCENE */}
      <Box id="pin" sx={{ position: 'relative', height: '100vh', overflow: 'hidden' }}>
        {/* SECTION 1 — cinematic vanish */}
        <Box
          id="s1wrap"
          sx={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            backfaceVisibility: 'hidden',
          }}
        >
          <Box
            id="video"
            component="video"
            autoPlay
            muted
            loop
            playsInline
            src="https://res.cloudinary.com/medcon-dam/video/upload/v1758875786/MedInteract/qrua5dxul4gfzilfkysi.mp4"
            sx={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: 'brightness(0.62) contrast(1.06)',
            }}
          />
          {/* Vignette that subtly strengthens before close */}
          <Box
            id="vignette"
            sx={{
              position: 'absolute',
              inset: 0,
              opacity: 0.65,
              transition: 'opacity 0.2s linear',
              background:
                'radial-gradient(85% 85% at 50% 50%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.6) 100%)',
              pointerEvents: 'none',
            }}
          />
          {/* Film grain (SVG) */}
          <Box
            id="grain"
            aria-hidden
            sx={{
              position: 'absolute',
              inset: 0,
              opacity: 0.08,
              mixBlendMode: 'overlay',
              backgroundImage:
                'url("data:image/svg+xml;utf8,\
<svg xmlns=\\"http://www.w3.org/2000/svg\\" width=\\"160\\" height=\\"160\\" viewBox=\\"0 0 160 160\\">\
<filter id=\\"n\\">\
<feTurbulence type=\\"fractalNoise\\" baseFrequency=\\"0.9\\" numOctaves=\\"2\\" stitchTiles=\\"stitch\\"/>\
<feColorMatrix type=\\"saturate\\" values=\\"0\\"/>\
<feComponentTransfer><feFuncA type=\\"linear\\" slope=\\"0.5\\"/></feComponentTransfer>\
</filter>\
<rect width=\\"100%\\" height=\\"100%\\" filter=\\"url(#n)\\"/>\
</svg>")',
              backgroundSize: 'auto',
              pointerEvents: 'none',
            }}
          />

          {/* Optional overlay headline */}
          <Container sx={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
            <Stack spacing={2} alignItems="center">
              <Typography variant="h3" fontWeight={900} sx={{ letterSpacing: '-.02em' }}>
                Video Intro
              </Typography>
              <Typography variant="h6" sx={{ maxWidth: 900, opacity: 0.9 }}>
                Scroll down — watch it breathe in, iris close, and melt away.
              </Typography>
            </Stack>
          </Container>
        </Box>

        {/* SECTION 2 — elegant entrance */}
        <Box
          id="s2"
          sx={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            opacity: 0,
          }}
        >
          <Container sx={{ textAlign: 'center' }}>
            <Stack spacing={3} alignItems="center">
              <FancyHeadline text="Welcome In — Your Story Starts Here" />
              <Typography variant="h6" sx={{ maxWidth: 960, opacity: 0.95 }}>
                The first section collapses to nothing; this one arrives with air, clarity, and a gentle
                parallax lift.
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <Button variant="contained" size="large" sx={{ borderRadius: 3, px: 4, fontWeight: 800 }}>
                  Get Started
                </Button>
                <Button variant="outlined" size="large" sx={{ borderRadius: 3, px: 4, fontWeight: 800, color: '#fff', borderColor: 'rgba(255,255,255,0.35)' }}>
                  Learn More
                </Button>
              </Stack>
            </Stack>
          </Container>
        </Box>
      </Box>

      {/* NORMAL CONTENT AFTER PIN */}
      <Container sx={{ py: { xs: 7, md: 12 } }}>
        <Typography variant="h4" fontWeight={800} gutterBottom>
          Continue Scrolling
        </Typography>
        <Typography sx={{ opacity: 0.9, mb: 3 }}>
          After the cinematic handoff, the page scrolls normally. Add your content blocks here.
        </Typography>

        <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
          <InfoCard title="Longer & smoother">
            Extended scroll distance (<code>+=3200</code>) and <code>scrub: 0.6</code> deliver a premium feel.
          </InfoCard>
          <InfoCard title="Cinematic vanish">
            Three phases: micro push-in → iris close → shrink to near-zero with tasteful blur/tilt.
          </InfoCard>
          <InfoCard title="Accessible by default">
            Reduced-motion users get a clean instant state change without heavy effects.
          </InfoCard>
        </Stack>
      </Container>
    </Box>
  );
}

function FancyHeadline({ text }: { text: string }) {
  const words = text.split(' ');
  return (
    <Typography
      variant="h2"
      fontWeight={900}
      sx={{ letterSpacing: '-.02em', display: 'flex', flexWrap: 'wrap', gap: '0.45ch', justifyContent: 'center' }}
    >
      {words.map((w, i) => (
        <Box key={i} component="span" data-word sx={{ display: 'inline-block' }}>
          {w}
        </Box>
      ))}
    </Typography>
  );
}

function InfoCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card sx={{
      flex: 1,
      borderRadius: 3,
      background: 'linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.02))',
      border: '1px solid rgba(255,255,255,0.08)',
      backdropFilter: 'blur(6px)'
    }}>
      <CardContent>
        <Typography variant="h6" fontWeight={800} gutterBottom>
          {title}
        </Typography>
        <Typography sx={{ opacity: 0.9 }}>{children}</Typography>
      </CardContent>
    </Card>
  );
}
