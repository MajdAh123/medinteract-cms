'use client';

import { useLayoutEffect, useRef } from 'react';
import { Box, Container, Stack, Typography, Card, CardContent, Button } from '@mui/material';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

type Slide = {
  title: string;
  country: string;
  img: string;
  description: string;
};

const SLIDES: Slide[] = [
  {
    title: 'Downtown Dubai',
    country: 'Dubai, UAE',
    img: 'https://cloud.famproperties.com/fam/blog/849-174254.jpg',
    description: 'Burj Khalifa, Dubai Mall and the fountain shows in the city’s vertical heart.',
  },
  {
    title: 'JBR (Jumeirah Beach Residence)',
    country: 'Dubai, UAE',
    img: 'https://castlesplaza.com/wp-content/uploads/2023/07/Jumeriah-Beach-Residence.jpeg',
    description: 'Beachfront towers, The Walk promenade and golden-hour cafés by the sea.',
  },
  {
    title: 'Dubai Marina',
    country: 'Dubai, UAE',
    img: 'https://www.dubai.it/en/wp-content/uploads/sites/142/dubai-marina-hd.jpg',
    description: 'Yachts on the canal, glittering towers and a lively waterfront at night.',
  },
  {
    title: 'Business Bay',
    country: 'Dubai, UAE',
    img: 'https://cloud.famproperties.com/fam/blog/1342-170926.jpg',
    description: 'Canal-side skyline of offices, hotels and trendy eateries beside Downtown.',
  },
  {
    title: 'Palm Jumeirah',
    country: 'Dubai, UAE',
    img: 'https://cdn.twocontinents.com/palm_in_dubai_how_was_the_famous_artificial_island_created_29f59c150b.jpg',
    description: 'Iconic palm-shaped island with luxury resorts and beach clubs.',
  },
  {
    title: 'Bluewaters Island',
    country: 'Dubai, UAE',
    img: 'https://asset.providentestate.com/x/1773x/Bluewaters_Island_Area_Guide_Provident_Estate_e9edd30ffc.webp',
    description: 'Home of Ain Dubai, with waterfront dining and views back to JBR.',
  },
  {
    title: 'DIFC',
    country: 'Dubai, UAE',
    img: 'https://d34mfkth6cubud.cloudfront.net/wp-content/uploads/2024/09/11203101/body3_DIFC-1024x640.jpg',
    description: 'Sleek financial district with galleries, fine dining and Gate Avenue.',
  },
  {
    title: 'La Mer / J1 Beach',
    country: 'Dubai, UAE',
    img: 'https://www.timeoutdubai.com/cloud/timeoutdubai/2023/06/07/J1-beach.png',
    description: 'Casual beach vibes, murals and palm-lined boardwalks.',
  },
  {
    title: 'Dubai Creek Harbour',
    country: 'Dubai, UAE',
    img: 'https://cdn.dxbproperties.ae/media/blog/cover_image/dubai_creek_harbour_thumbnail_1_1200.webp',
    description: 'Creekside sunsets, skyline views and calm promenades.',
  },
  {
    title: 'Al Fahidi (Al Bastakiya)',
    country: 'Dubai, UAE',
    img: 'https://www.bestattravel.co.uk/the-edit/wp-content/uploads/2023/03/Al-Fahidi-2.png',
    description: 'Heritage wind towers, museums and narrow lanes of Old Dubai.',
  },
];


export default function Page() {
  return (
    <Box sx={{ bgcolor: '#0b0b0b', color: '#fff' }}>
      <TestSection label="Section A (before cards)" />
      <PinnedCards />
      <TestSection label="Section C (after cards)" />
    </Box>
  );
}

function TestSection({ label }: { label: string }) {
  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 4 }}>
      <Container sx={{ textAlign: 'center' }}>
        <Typography variant="h3" fontWeight={900} sx={{ letterSpacing: '-.02em', mb: 1 }}>{label}</Typography>
        <Typography sx={{ opacity: 0.9, maxWidth: 720, mx: 'auto' }}>
          Scroll to test the pinned cards behavior. Enter and exit from both directions.
        </Typography>
      </Container>
    </Box>
  );
}

function PinnedCards() {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const bgRefs = useRef<HTMLDivElement[]>([]);
  const cardRefs = useRef<HTMLDivElement[]>([]);
  const imgRefs = useRef<HTMLImageElement[]>([]);
  const textRefs = useRef<HTMLDivElement[]>([]);

  const setBgRef   = (el: HTMLDivElement | null, i: number) => { if (el) bgRefs.current[i] = el; };
  const setCardRef = (el: HTMLDivElement | null, i: number) => { if (el) cardRefs.current[i] = el; };
  const setImgRef  = (el: HTMLImageElement | null, i: number) => { if (el) imgRefs.current[i] = el; };
  const setTextRef = (el: HTMLDivElement | null, i: number) => { if (el) textRefs.current[i] = el; };

  useLayoutEffect(() => {
    if (!sectionRef.current) return;

    const steps = SLIDES.length;
    // const scrollPerStepPx = 900;
    const scrollPerStepPx = 420;
    const sceneLen = scrollPerStepPx * steps;

    const state = {
      mode: 'normal' as 'normal' | 'rebuild',
      rightCount: steps,
      activeIdx: 0,
      prevActive: 0,
    };

    const ctx = gsap.context(() => {
      const offLeftInstant = (i: number) =>
        gsap.set(cardRefs.current[i], { xPercent: -120, autoAlpha: 0, rotateY: -6 });

      const toRightAnim = (i: number) =>
        gsap.to(cardRefs.current[i], {
          xPercent: 0, autoAlpha: 1, rotateY: 0, duration: 0.55, ease: 'power3.inOut', overwrite: 'auto',
        });

      const toLeftAnim = (i: number) =>
        gsap.to(cardRefs.current[i], {
          xPercent: -120, autoAlpha: 0, rotateY: -6, duration: 0.6, ease: 'power3.inOut', overwrite: 'auto',
        });

      // Always keep only ONE text visible; instant-sync on jumps
      // const crossfadeToActive = (activeIdx: number, direction: number, instant = false) => {
      //   const texts = textRefs.current.filter(Boolean) as HTMLDivElement[];
      //   const bgs = bgRefs.current.filter(Boolean) as HTMLDivElement[];
      //   gsap.killTweensOf([...texts, ...bgs]);

      //   // hide all others immediately
      //   texts.forEach((el, i) => {
      //     if (i !== activeIdx) gsap.set(el, { autoAlpha: 0, y: 20, pointerEvents: 'none' });
      //   });
      //   bgs.forEach((bg, i) => gsap.set(bg, { opacity: i === activeIdx ? 1 : 0 }));

      //   // animate in active if not instant
      //   if (!instant && activeIdx >= 0 && activeIdx < steps) {
      //     gsap.fromTo(
      //       texts[activeIdx],
      //       { autoAlpha: 0, y: 24 * direction },
      //       { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out', overwrite: 'auto' }
      //     );
      //   } else if (activeIdx >= 0 && activeIdx < steps) {
      //     gsap.set(texts[activeIdx], { autoAlpha: 1, y: 0, pointerEvents: 'auto' });
      //   }
      //   state.prevActive = Math.max(0, Math.min(steps - 1, activeIdx));
      // };

      const crossfadeToActive = (activeIdx: number, direction: number, instant = false) => {
        const texts = textRefs.current.filter(Boolean) as HTMLDivElement[];
        const bgs = bgRefs.current.filter(Boolean) as HTMLDivElement[];
      
        // kill pending tweens to avoid duplicates
        gsap.killTweensOf([...texts, ...bgs]);
      
        // hide ALL non-active immediately and disable their pointer events
        texts.forEach((el, i) => {
          if (i !== activeIdx) gsap.set(el, { autoAlpha: 0, y: 20, pointerEvents: 'none' });
        });
        // set background visibilities in one frame
        bgs.forEach((bg, i) => gsap.set(bg, { opacity: i === activeIdx ? 1 : 0 }));
      
        // ✅ make the ACTIVE text block interactive again (this was missing before)
        if (activeIdx >= 0 && activeIdx < texts.length) {
          gsap.set(texts[activeIdx], { pointerEvents: 'auto' });
      
          if (instant) {
            gsap.set(texts[activeIdx], { autoAlpha: 1, y: 0 });
          } else {
            gsap.fromTo(
              texts[activeIdx],
              { autoAlpha: 0, y: 24 * direction },
              { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out', overwrite: 'auto' }
            );
          }
        }
      
        state.prevActive = Math.max(0, Math.min(steps - 1, activeIdx));
      };

      const bringRangeFromLeftToRight = (fromIdxIncl: number, toIdxExcl: number) => {
        for (let i = fromIdxIncl; i < toIdxExcl; i++) {
          gsap.set(imgRefs.current[i], { x: 0, y: 0 });
          toRightAnim(i);
        }
      };
      const sendRangeLeft = (fromIdxIncl: number, toIdxExcl: number) => {
        for (let i = fromIdxIncl; i < toIdxExcl; i++) {
          gsap.set(imgRefs.current[i], { x: 0, y: 0 });
          toLeftAnim(i);
        }
      };

      const layoutStackRight = () => {
        cardRefs.current.forEach((card, i) => {
          gsap.set(card, {
            position: 'absolute',
            inset: 0,
            xPercent: 0,
            autoAlpha: 1,
            rotateY: 0,
            y: 10 * i,
            scale: 1 - i * 0.02,
            zIndex: steps - i,
          });
        });
        imgRefs.current.forEach((img) => gsap.set(img, { x: 0, y: 0 }));
        bgRefs.current.forEach((bg, i) => gsap.set(bg, { opacity: i === 0 ? 1 : 0 }));
        textRefs.current.forEach((tx, i) =>
          gsap.set(tx, { autoAlpha: i === 0 ? 1 : 0, y: i === 0 ? 0 : 20, pointerEvents: i === 0 ? 'auto' : 'none' })
        );
        state.rightCount = steps;
        state.activeIdx = 0;
        state.prevActive = 0;
      };

      const layoutOneRightRestLeft = () => {
        for (let i = 0; i < steps - 1; i++) offLeftInstant(i);
        gsap.set(cardRefs.current[steps - 1], {
          position: 'absolute',
          inset: 0,
          xPercent: 0,
          autoAlpha: 1,
          rotateY: 0,
          y: 10 * (steps - 1),
          scale: 1 - (steps - 1) * 0.02,
          zIndex: 1,
        });
        imgRefs.current.forEach((img) => gsap.set(img, { x: 0, y: 0 }));
        bgRefs.current.forEach((bg, i) => gsap.set(bg, { opacity: i === steps - 1 ? 1 : 0 }));
        textRefs.current.forEach((tx, i) =>
          gsap.set(tx, { autoAlpha: i === steps - 1 ? 1 : 0, y: i === steps - 1 ? 0 : 20, pointerEvents: i === steps - 1 ? 'auto' : 'none' })
        );
        state.rightCount = 1;
        state.activeIdx = steps - 1;
        state.prevActive = steps - 1;
      };

      // initial
      layoutStackRight();

      const st = ScrollTrigger.create({
        trigger: sectionRef.current!,
        start: 'top top',
        end: `+=${sceneLen}`,
        pin: true,
        scrub: 0.65,
        anticipatePin: 1,

        onEnter: () => { state.mode = 'normal';  layoutStackRight(); },
        onEnterBack: () => { state.mode = 'rebuild'; layoutOneRightRestLeft(); },
        onLeaveBack: () => { state.mode = 'normal'; layoutStackRight(); },

        onUpdate: (self) => {
          const direction = self.direction;
          const prog = self.progress;

          // how many cards are on the RIGHT (visible stack)
          let targetRightCount =
            state.mode === 'normal'
              ? steps - Math.round(prog * steps)              // steps..0 (down hides)
              : Math.max(1, Math.ceil((1 - prog) * steps));  // 1..steps (up reveals)

          targetRightCount = Math.max(0, Math.min(steps, targetRightCount));

          // ✅ Active card = first card on the right in BOTH modes
          const targetActive = Math.min(steps - 1, Math.max(0, steps - targetRightCount));

          const jump =
            Math.abs(targetRightCount - state.rightCount) > 1 ||
            Math.abs(targetActive - state.activeIdx) > 1;

          if (targetRightCount !== state.rightCount) {
            if (targetRightCount > state.rightCount) {
              const from = steps - targetRightCount;
              const to = steps - state.rightCount;
              bringRangeFromLeftToRight(from, to);
            } else {
              const from = steps - state.rightCount;
              const to = steps - targetRightCount;
              sendRangeLeft(from, to);
            }
            state.rightCount = targetRightCount;
          }

          if (targetActive !== state.activeIdx || jump) {
            crossfadeToActive(targetActive, direction, jump); // instant on jumps
            state.activeIdx = targetActive;
          }
        },
      });

      cardRefs.current.forEach((card, i) =>
        gsap.set(card, { y: 10 * i, scale: 1 - i * 0.02, zIndex: steps - i })
      );

      const onResize = () => ScrollTrigger.refresh();
      window.addEventListener('resize', onResize);
      window.addEventListener('orientationchange', onResize);

      return () => {
        window.removeEventListener('resize', onResize);
        window.removeEventListener('orientationchange', onResize);
        st.kill();
        ScrollTrigger.getAll().forEach((s) => s.kill());
      };
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <Box ref={sectionRef} sx={{ position: 'relative', height: '100vh', overflow: 'hidden', color: '#fff', bgcolor: '#0b0b0b' }}>
      {/* Background layers */}
      {SLIDES.map((s, i) => (
        <Box
          key={`bg-${i}`}
          ref={(el) => setBgRef(el as HTMLImageElement | null, i)}
          sx={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `url(${s.img})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: 0,
            filter: 'brightness(0.62) contrast(1.06)',
            willChange: 'opacity',
          }}
        />
      ))}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(90deg, rgba(0,0,0,.65) 0%, rgba(0,0,0,.45) 40%, rgba(0,0,0,.38) 60%, rgba(0,0,0,.55) 100%)',
          pointerEvents: 'none',
        }}
      />

      <Container
        sx={{
          position: 'relative',
          zIndex: 2,
          height: '100%',
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          gap: { xs: 3, md: 6 },
          alignItems: 'center',
          py: { xs: 4, md: 6 },
        }}
      >
        {/* LEFT: dynamic text + glass button */}
        <Box sx={{ position: 'relative', minHeight: { xs: 200, md: 260 } }}>
          {SLIDES.map((s, i) => (
            <Box
              key={`tx-${i}`}
              ref={(el) => setTextRef(el as HTMLImageElement | null, i)}
              sx={{ position: 'absolute', inset: 0, display: 'grid', alignContent: 'center', opacity: 0 }}
            >
              <Stack spacing={1.5} sx={{ maxWidth: 640 }}>
                <Typography variant="overline" sx={{ opacity: 0.85, letterSpacing: '0.14em' }}>{s.country}</Typography>
                <Typography variant="h3" fontWeight={900} sx={{ letterSpacing: '-.02em' }}>{s.title}</Typography>
                <Typography variant="h6" sx={{ opacity: 0.95 }}>{s.description}</Typography>

                {/* iOS-like glass button */}
                <Button
                  variant="text"
                  sx={{
                    mt: 1.5,
                    alignSelf: 'start',
                    px: 2.4,
                    py: 1,
                     cursor:"pointer",
                     zIndex:1000,
                    borderRadius: 999,
                    textTransform: 'none',
                    fontWeight: 800,
                    color: '#fff',
                    backgroundColor: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.18)',
                    backdropFilter: 'blur(12px) saturate(120%)',
                    WebkitBackdropFilter: 'blur(12px) saturate(120%)',
                    boxShadow: '0 1px 0 rgba(255,255,255,0.15) inset, 0 8px 20px rgba(0,0,0,0.25)',
                    '&:hover': { backgroundColor: 'rgba(255,255,255,0.14)', borderColor: 'rgba(255,255,255,0.24)' },
                  }}
                >
                  Discover the area
                </Button>
              </Stack>
            </Box>
          ))}
        </Box>

        {/* RIGHT: stacked cards */}
        <Box sx={{ position: 'relative', height: { xs: 420, md: 560 }, justifySelf: { md: 'end' }, width: { xs: '100%', md: '70%' } }}>
          {SLIDES.map((s, i) => (
            <Card
              key={`card-${i}`}
              ref={(el) => setCardRef(el as HTMLDivElement, i)}
              sx={{ position: 'absolute', inset: 0, borderRadius: 3, overflow: 'hidden', backgroundColor: '#101010', boxShadow: '0 18px 60px rgba(0,0,0,0.35)' }}
            >
              <Box
                component="img"
                
                ref={(el) => setImgRef(el as HTMLImageElement, i)}
                src={s.img}
                alt={s.title}
                loading="lazy"
                sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: 'translate3d(0,0,0)', filter: 'brightness(0.95) contrast(1.05)' }}
              />
              <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.0) 55%, rgba(0,0,0,0.7) 100%)' }} />
              <CardContent sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, color: '#fff' }}>
                <Typography variant="h6" fontWeight={900}>{s.title}</Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>{s.country}</Typography>
              </CardContent>
            </Card>
          ))}
        </Box>
      </Container>
    </Box>
  );
}

// 'use client';

// import { useLayoutEffect, useRef } from 'react';
// import { Box, Container, Stack, Typography, Card, CardContent } from '@mui/material';
// import gsap from 'gsap';
// import { ScrollTrigger } from 'gsap/ScrollTrigger';

// gsap.registerPlugin(ScrollTrigger);

// type Slide = {
//   title: string;
//   area: string;
//   img: string;
//   description: string;
// };

// const SLIDES: Slide[] = [
//   {
//     title: 'Downtown Dubai',
//     area: 'Burj Khalifa • Dubai Mall',
//     img: 'https://images.unsplash.com/photo-1526481280698-8fcc15f6de3d?q=80&w=2000&auto=format&fit=crop',
//     description: 'Skyscraper canyons, musical fountains, and the world’s tallest view—bright and buzzing till late.',
//   },
//   {
//     title: 'Dubai Marina',
//     area: 'Marina Walk • Skydive',
//     img: 'https://images.unsplash.com/photo-1526772662000-3f88f10405ff?q=80&w=2000&auto=format&fit=crop',
//     description: 'Yachts, sunset jogs, and glass towers mirrored in the water—always in motion.',
//   },
//   {
//     title: 'Palm Jumeirah',
//     area: 'Atlantis • The Pointe',
//     img: 'https://images.unsplash.com/photo-1596436889106-be35e843f974?q=80&w=2000&auto=format&fit=crop',
//     description: 'A palm-shaped island with beach clubs, long horizons, and fireworks that paint the sea.',
//   },
//   {
//     title: 'JBR Beach',
//     area: 'Ain Dubai • Bluewaters',
//     img: 'https://images.unsplash.com/photo-1583405441810-81f91b9f28e5?q=80&w=2000&auto=format&fit=crop',
//     description: 'Boardwalk bites, sandy feet, and neon nights—busy, breezy, beachfront vibes.',
//   },
//   {
//     title: 'Al Fahidi (Old Dubai)',
//     area: 'Al Seef • Creek',
//     img: 'https://images.unsplash.com/photo-1578922864601-79dcc6bd4126?q=80&w=2000&auto=format&fit=crop',
//     description: 'Wind-tower lanes, abra rides on the Creek, and spice-scented alleys with stories in the walls.',
//   },
//   {
//     title: 'Al Qudra Lakes',
//     area: 'Desert • Cycling Track',
//     img: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=2000&auto=format&fit=crop',
//     description: 'Golden dunes and quiet water—flamingos at dusk, stars on the way home.',
//   },
// ];

// export default function Page() {
//   return (
//     <Box sx={{ bgcolor: '#0b0b0b', color: '#fff' }}>
//       <TestSection label="Section A (before cards)" />
//       <PinnedCardsDubai />
//       <TestSection label="Section C (after cards)" />
//     </Box>
//   );
// }

// function TestSection({ label }: { label: string }) {
//   return (
//     <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 4 }}>
//       <Container sx={{ textAlign: 'center' }}>
//         <Typography variant="h3" fontWeight={900} sx={{ letterSpacing: '-.02em', mb: 1 }}>
//           {label}
//         </Typography>
//         <Typography sx={{ opacity: 0.9, maxWidth: 780, mx: 'auto' }}>
//           Use this area to test entering/exiting the pinned cards section from both directions.
//         </Typography>
//       </Container>
//     </Box>
//   );
// }

// function PinnedCardsDubai() {
//   const sectionRef = useRef<HTMLDivElement | null>(null);
//   const bgRefs = useRef<HTMLDivElement[]>([]);
//   const cardRefs = useRef<HTMLDivElement[]>([]);
//   const imgRefs = useRef<HTMLImageElement[]>([]);
//   const textRefs = useRef<HTMLDivElement[]>([]);

//   const setBgRef = (el: HTMLDivElement | null, i: number) => el && (bgRefs.current[i] = el);
//   const setCardRef = (el: HTMLDivElement | null, i: number) => el && (cardRefs.current[i] = el);
//   const setImgRef = (el: HTMLImageElement | null, i: number) => el && (imgRefs.current[i] = el);
//   const setTextRef = (el: HTMLDivElement | null, i: number) => el && (textRefs.current[i] = el);

//   useLayoutEffect(() => {
//     if (!sectionRef.current) return;

//     const steps = SLIDES.length;             // number of cards
//     const scrollPerStepPx = 900;             // scroll distance per step (down)
//     const sceneLen = scrollPerStepPx * steps;

//     // State for step logic
//     const state = {
//       currentIndex: 0,                       // 0..steps (steps means empty stack)
//       hiddenLeft: new Set<number>(),         // cards already slid LEFT
//       skipBackPass: false                    // when entering from below, ignore step changes
//     };

//     const ctx = gsap.context(() => {
//       // INITIAL
//       bgRefs.current.forEach((bg, i) => gsap.set(bg, { opacity: i === 0 ? 1 : 0 }));
//       textRefs.current.forEach((tx, i) =>
//         gsap.set(tx, { autoAlpha: i === 0 ? 1 : 0, y: i === 0 ? 0 : 20 })
//       );
//       cardRefs.current.forEach((card, i) => {
//         const z = steps - i;
//         gsap.set(card, {
//           xPercent: 0,
//           autoAlpha: 1,
//           y: 10 * i,
//           scale: 1 - i * 0.02,
//           zIndex: z,
//           willChange: 'transform, opacity, filter',
//         });
//       });

//       // Helpers
//       const fanIn = () => {
//         // stack all cards (used when entering from top)
//         gsap.to(cardRefs.current, {
//           xPercent: 0,
//           autoAlpha: 1,
//           y: (i) => 10 * i,
//           scale: (i) => 1 - i * 0.02,
//           rotateY: 0,
//           duration: 0.5,
//           ease: 'power2.out',
//           stagger: 0.05,
//           onComplete: () => state.hiddenLeft.clear(),
//         });
//         // show first text/bg
//         gsap.to(bgRefs.current.map((b, i) => i === 0 ? b : undefined).filter(Boolean) as Element[], { opacity: 1, duration: 0.4 });
//         gsap.to(textRefs.current.map((t, i) => i === 0 ? t : undefined).filter(Boolean) as Element[], { autoAlpha: 1, y: 0, duration: 0.4 });
//         gsap.to(textRefs.current.filter((_, i) => i !== 0), { autoAlpha: 0, duration: 0.3 });
//         state.currentIndex = 0;
//       };

//       const moveAllRight = () => {
//         // used when entering from bottom (skip mode)
//         gsap.to(cardRefs.current, {
//           xPercent: 120,
//           autoAlpha: 0,
//           rotateY: 6,
//           duration: 0.45,
//           ease: 'power2.out',
//           stagger: 0.04,
//         });
//         // hide texts; keep background steady (show first for consistency)
//         gsap.to(textRefs.current, { autoAlpha: 0, duration: 0.3 });
//         gsap.to(bgRefs.current, { opacity: 0, duration: 0.3 });
//         gsap.to(bgRefs.current[0], { opacity: 1, duration: 0.3 });
//       };

//       const slideLeft = (i: number) => {
//         if (state.hiddenLeft.has(i)) return;
//         state.hiddenLeft.add(i);
//         gsap.to(cardRefs.current[i], {
//           xPercent: -120,
//           autoAlpha: 0,
//           rotateY: -6,
//           duration: 0.6,
//           ease: 'power3.inOut',
//         });
//         gsap.fromTo(
//           imgRefs.current[i],
//           { y: -12 },
//           { y: 12, duration: 0.6, ease: 'none' }
//         );
//       };

//       const slideBackFromLeft = (i: number) => {
//         if (!state.hiddenLeft.has(i)) return;
//         state.hiddenLeft.delete(i);
//         gsap.to(cardRefs.current[i], {
//           xPercent: 0,
//           autoAlpha: 1,
//           rotateY: 0,
//           duration: 0.55,
//           ease: 'power3.inOut',
//         });
//       };

//       const setActiveVisuals = (idx: number, direction: number) => {
//         // Crossfade backgrounds & left text to idx (if idx in range)
//         if (idx >= 0 && idx < steps) {
//           const prev = state.currentIndex >= steps ? steps - 1 : state.currentIndex;
//           const next = idx;

//           if (prev !== next) {
//             gsap.to(bgRefs.current[prev], { opacity: 0, duration: 0.45, ease: 'power2.out' });
//             gsap.to(bgRefs.current[next], { opacity: 1, duration: 0.6, ease: 'power2.out' });

//             gsap.to(textRefs.current[prev], { autoAlpha: 0, y: -20 * direction, duration: 0.35, ease: 'power2.in' });
//             gsap.fromTo(
//               textRefs.current[next],
//               { autoAlpha: 0, y: 24 * direction },
//               { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' }
//             );
//           }
//         } else {
//           // idx === steps (no active) → fade all texts
//           gsap.to(textRefs.current, { autoAlpha: 0, duration: 0.3 });
//         }
//       };

//       // Main ScrollTrigger: pinned with custom step logic
//       const st = ScrollTrigger.create({
//         trigger: sectionRef.current!,
//         start: 'top top',
//         end: `+=${sceneLen}`,
//         pin: true,
//         scrub: 0.65,
//         anticipatePin: 1,

//         // Entering FROM TOP (normal behavior)
//         onEnter: () => {
//           state.skipBackPass = false;
//           fanIn();
//         },

//         // Entering FROM BOTTOM (special behavior you asked for)
//         onEnterBack: () => {
//           state.skipBackPass = true;      // ignore step changes while we pass upward
//           moveAllRight();                 // move every card to the RIGHT and keep passing
//         },

//         // When we fully leave to the TOP, restore normal mode for next time
//         onLeaveBack: () => {
//           state.skipBackPass = false;
//           fanIn(); // prepare for next downward visit
//         },

//         onUpdate: (self) => {
//           if (state.skipBackPass) return; // skip stepping while passing upward from after-section

//           const direction = self.direction; // 1 down, -1 up
//           // progress 0..1 -> index 0..steps (steps means all gone)
//           let targetIndex = Math.round(self.progress * steps);
//           targetIndex = Math.max(0, Math.min(steps, targetIndex));

//           if (targetIndex === state.currentIndex) return;

//           if (targetIndex > state.currentIndex) {
//             // moving DOWN: slide current and any in between to LEFT
//             for (let i = state.currentIndex; i < targetIndex; i++) slideLeft(i);
//             setActiveVisuals(Math.min(targetIndex, steps - 1), direction);
//           } else {
//             // moving UP inside section: bring cards back FROM LEFT
//             for (let i = state.currentIndex - 1; i >= targetIndex; i--) slideBackFromLeft(i);
//             setActiveVisuals(Math.min(targetIndex, steps - 1), direction);
//           }

//           state.currentIndex = targetIndex;

//           // Parallax on the active card image (small drift)
//           const active = Math.min(state.currentIndex, steps - 1);
//           const frac = (self.progress * steps) - Math.floor(self.progress * steps);
//           const img = imgRefs.current[active];
//           if (img) {
//             const amt = (frac - 0.5) * 30 * direction; // -15..+15
//             gsap.set(img, { y: amt });
//           }
//         },
//       });

//       const onResize = () => ScrollTrigger.refresh();
//       window.addEventListener('resize', onResize);
//       window.addEventListener('orientationchange', onResize);

//       return () => {
//         window.removeEventListener('resize', onResize);
//         window.removeEventListener('orientationchange', onResize);
//         st.kill();
//         ScrollTrigger.getAll().forEach((s) => s.kill());
//       };
//     }, sectionRef);

//     return () => ctx.revert();
//   }, []);

//   return (
//     <Box
//       ref={sectionRef}
//       sx={{
//         position: 'relative',
//         height: '100vh',
//         overflow: 'hidden',
//         color: '#fff',
//         bgcolor: '#0b0b0b',
//       }}
//     >
//       {/* Background layers (crossfade with active card) */}
//       {SLIDES.map((s, i) => (
//         <Box
//           key={`bg-${i}`}
//           ref={(el) => setBgRef(el, i)}
//           sx={{
//             position: 'absolute',
//             inset: 0,
//             backgroundImage: `url(${s.img})`,
//             backgroundSize: 'cover',
//             backgroundPosition: 'center',
//             opacity: 0,
//             filter: 'brightness(0.62) contrast(1.06)',
//             willChange: 'opacity',
//           }}
//         />
//       ))}
//       {/* subtle gradient for readability */}
//       <Box
//         sx={{
//           position: 'absolute',
//           inset: 0,
//           background:
//             'linear-gradient(90deg, rgba(0,0,0,.65) 0%, rgba(0,0,0,.45) 40%, rgba(0,0,0,.38) 60%, rgba(0,0,0,.55) 100%)',
//           pointerEvents: 'none',
//         }}
//       />

//       <Container
//         sx={{
//           position: 'relative',
//           zIndex: 2,
//           height: '100%',
//           display: 'grid',
//           gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
//           gap: { xs: 3, md: 6 },
//           alignItems: 'center',
//           py: { xs: 4, md: 6 },
//         }}
//       >
//         {/* LEFT: dynamic description */}
//         <Box sx={{ position: 'relative', minHeight: { xs: 200, md: 260 } }}>
//           {SLIDES.map((s, i) => (
//             <Box
//               key={`tx-${i}`}
//               ref={(el) => setTextRef(el, i)}
//               sx={{
//                 position: 'absolute',
//                 inset: 0,
//                 display: 'grid',
//                 alignContent: 'center',
//                 opacity: 0,
//               }}
//             >
//               <Stack spacing={1}>
//                 <Typography variant="overline" sx={{ opacity: 0.85, letterSpacing: '0.14em' }}>
//                   {s.area}
//                 </Typography>
//                 <Typography variant="h3" fontWeight={900} sx={{ letterSpacing: '-.02em' }}>
//                   {s.title}
//                 </Typography>
//                 <Typography variant="h6" sx={{ maxWidth: 640, opacity: 0.95 }}>
//                   {s.description}
//                 </Typography>
//               </Stack>
//             </Box>
//           ))}
//         </Box>

//         {/* RIGHT: stacked cards */}
//         <Box
//           sx={{
//             position: 'relative',
//             height: { xs: 440, md: 600 },
//             justifySelf: { md: 'end' },
//             width: { xs: '100%', md: '70%' },
//           }}
//         >
//           {SLIDES.map((s, i) => (
//             <Card
//               key={`card-${i}`}
//               ref={(el) => setCardRef(el as HTMLDivElement, i)}
//               sx={{
//                 position: 'absolute',
//                 inset: 0,
//                 borderRadius: 3,
//                 overflow: 'hidden',
//                 backgroundColor: '#101010',
//                 boxShadow: '0 18px 60px rgba(0,0,0,0.35)',
//               }}
//             >
//               <Box
//                 component="img"
//                 ref={(el) => setImgRef(el as HTMLImageElement, i)}
//                 src={s.img}
//                 alt={s.title}
//                 loading="lazy"
//                 sx={{
//                   position: 'absolute',
//                   inset: 0,
//                   width: '100%',
//                   height: '100%',
//                   objectFit: 'cover',
//                   transform: 'translateY(0px)',
//                   filter: 'brightness(0.95) contrast(1.05)',
//                   willChange: 'transform',
//                 }}
//               />
//               <Box
//                 sx={{
//                   position: 'absolute',
//                   inset: 0,
//                   background:
//                     'linear-gradient(180deg, rgba(0,0,0,0.0) 55%, rgba(0,0,0,0.7) 100%)',
//                 }}
//               />
//               <CardContent
//                 sx={{
//                   position: 'absolute',
//                   bottom: 0,
//                   left: 0,
//                   right: 0,
//                   color: '#fff',
//                 }}
//               >
//                 <Typography variant="h6" fontWeight={900}>
//                   {s.title}
//                 </Typography>
//                 <Typography variant="body2" sx={{ opacity: 0.9 }}>
//                   {s.area}
//                 </Typography>
//               </CardContent>
//             </Card>
//           ))}
//         </Box>
//       </Container>
//     </Box>
//   );
// }
