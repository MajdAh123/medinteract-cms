
// app/components/AvatarBuilder.tsx
"use client";

import { useMemo, useRef, useState } from "react";
import Avatar, { genConfig, NiceAvatarProps } from "react-nice-avatar";
import {
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  Paper,
  Stack,
  Tab,
  Tabs,
  Tooltip,
  Typography,
  alpha,
} from "@mui/material";
import Grid from "@mui/material/Grid"; // Grid2 API with `size` prop
import ShuffleRounded from "@mui/icons-material/ShuffleRounded";
import RestartAltRounded from "@mui/icons-material/RestartAltRounded";
import DownloadRounded from "@mui/icons-material/DownloadRounded";
import ContentCopyRounded from "@mui/icons-material/ContentCopyRounded";
import { toPng } from "html-to-image";

/* =========================================================
   Next.js Avatar *Builder* (parts picker like Fluttermoji)
   Using react-nice-avatar (pretty, lightweight SVG layers)
   - Tabs for: Skin, Hair, Eyes, Mouth, Glasses, Clothing, Shape
   - Live editable preview
   - Randomize, Reset, Export PNG, Copy JSON config
   ========================================================= */

const SKINS = ["transparent","#F9C9B6", "#AC6651", "#F8D25C", "#FD9841", "#77311D", "#F2D3B1"] as const;
const HAIRS: NiceAvatarProps["hairStyle"][] = [
  "normal",
  "thick",
  "womanLong",
  "womanShort",
  "mohawk", // Replace "bob" with a valid HairStyle value
];
const EYES: NiceAvatarProps["eyeStyle"][] = [
  "circle",
  "oval",
  "smile"
];
const MOUTHS: NiceAvatarProps["mouthStyle"][] = [
  "smile",
  "peace",
  "laugh",
  
];
const GLASSES: NiceAvatarProps["glassesStyle"][] = [
  "none",
  "round",
  "square",
  
];
const CLOTHES: NiceAvatarProps["shirtStyle"][] = [
  "hoody",
  "short",
  "polo",
 
];
const SHAPES: NiceAvatarProps["shape"][] = ["circle", "rounded", "square"];

function Thumb({ selected, onClick, children }: { selected?: boolean; onClick?: () => void; children: React.ReactNode }) {
  return (
    <Paper
      onClick={onClick}
      elevation={0}
      sx={{
        p: 1,
        borderRadius: 2,
        cursor: "pointer",
        border: (t) => `2px solid ${selected ? t.palette.primary.main : alpha(t.palette.text.primary, 0.12)}`,
        bgcolor: (t) => alpha(t.palette.text.primary, selected ? 0.04 : 0.02),
        '&:hover': { borderColor: (t) => t.palette.primary.main }
      }}
    >
      <Box sx={{ width: 56, height: 56, display: "grid", placeItems: "center" }}>{children}</Box>
    </Paper>
  );
}

export default function AvatarBuilder() {
  const [tab, setTab] = useState(0);
  const [cfg, setCfg] = useState<NiceAvatarProps>(() => ({
    ...genConfig(),
    shape: "circle",
  }));

  const ref = useRef<HTMLDivElement>(null);

  const set = (patch: Partial<NiceAvatarProps>) => setCfg((c) => ({ ...c, ...patch }));

  const pickers = [
    // SKIN
    (
      <Grid container spacing={1.5} key="skin">
        {SKINS.map((c) => (
          <Grid size={{ xs: 3, sm: 2, md: 2 }} key={c}>
            <Thumb selected={cfg.bgColor === c} onClick={() => set({ bgColor: c })}>
              <Box sx={{ width: 40, height: 40, bgcolor: c, borderRadius: "50%", border: "1px solid #0001" }} />
            </Thumb>
          </Grid>
        ))}
      </Grid>
    ),

    // HAIR
    (
      <Grid container spacing={1.5} key="hair">
        {HAIRS.map((v) => (
          <Grid size={{ xs: 4, sm: 3, md: 2 }} key={v}>
            <Thumb selected={cfg.hairStyle === v} onClick={() => set({ hairStyle: v })}>
              <Avatar style={{ width: 40, height: 40 }} {...{ ...cfg, hairStyle: v }} />
            </Thumb>
          </Grid>
        ))}
      </Grid>
    ),

    // EYES
    (
      <Grid container spacing={1.5} key="eyes">
        {EYES.map((v) => (
          <Grid size={{ xs: 4, sm: 3, md: 2 }} key={v}>
            <Thumb selected={cfg.eyeStyle === v} onClick={() => set({ eyeStyle: v })}>
              <Avatar style={{ width: 40, height: 40 }} {...{ ...cfg, eyeStyle: v }} />
            </Thumb>
          </Grid>
        ))}
      </Grid>
    ),

    // MOUTH
    (
      <Grid container spacing={1.5} key="mouth">
        {MOUTHS.map((v) => (
          <Grid size={{ xs: 4, sm: 3, md: 2 }} key={v}>
            <Thumb selected={cfg.mouthStyle === v} onClick={() => set({ mouthStyle: v })}>
              <Avatar style={{ width: 40, height: 40 }} {...{ ...cfg, mouthStyle: v }} />
            </Thumb>
          </Grid>
        ))}
      </Grid>
    ),

    // GLASSES
    (
      <Grid container spacing={1.5} key="glasses">
        {GLASSES.map((v) => (
          <Grid size={{ xs: 4, sm: 3, md: 2 }} key={v}>
            <Thumb selected={cfg.glassesStyle === v} onClick={() => set({ glassesStyle: v })}>
              <Avatar style={{ width: 40, height: 40 }} {...{ ...cfg, glassesStyle: v }} />
            </Thumb>
          </Grid>
        ))}
      </Grid>
    ),

    // CLOTHES
    (
      <Grid container spacing={1.5} key="clothes">
        {CLOTHES.map((v) => (
          <Grid size={{ xs: 4, sm: 3, md: 2 }} key={v}>
            <Thumb selected={cfg.shirtStyle === v} onClick={() => set({ shirtStyle: v })}>
              <Avatar style={{ width: 40, height: 40 }} {...{ ...cfg, shirtStyle: v }} />
            </Thumb>
          </Grid>
        ))}
      </Grid>
    ),

    // SHAPE
    (
      <Grid container spacing={1.5} key="shape">
        {SHAPES.map((v) => (
          <Grid size={{ xs: 4, sm: 3, md: 2 }} key={v}>
            <Thumb selected={cfg.shape === v} onClick={() => set({ shape: v })}>
              <Chip label={v} />
            </Thumb>
          </Grid>
        ))}
      </Grid>
    ),
  ];

  const tabs = ["Skin", "Hair", "Eyes", "Mouth", "Glasses", "Clothes", "Shape"];

  const downloadPng = async () => {
    if (!ref.current) return;
    const dataUrl = await toPng(ref.current, { cacheBust: true, pixelRatio: 2 });
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = "avatar.png";
    a.click();
  };

  const copyConfig = async () => {
    await navigator.clipboard.writeText(JSON.stringify(cfg, null, 2));
  };

  const randomize = () => setCfg(genConfig());
  const reset = () => setCfg({ ...genConfig(), shape: "circle" });

  return (
    <Paper elevation={0} sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4, border: (t) => `1px solid ${alpha(t.palette.text.primary, 0.08)}` }}>
      <Grid container spacing={3} alignItems="stretch">
        {/* Preview */}
        <Grid size={{ xs: 12, md: 5 }}>
          <Stack spacing={2} alignItems="center">
            <Typography variant="h6" fontWeight={800}>Customize</Typography>
            <Box ref={ref} sx={{ width: 240, height: 240, display: "grid", placeItems: "center" }}>
              <Avatar style={{ width: 220, height: 220 }} {...cfg} />
            </Box>
            <Stack direction="row" spacing={1}>
              <Button variant="contained" startIcon={<DownloadRounded />} onClick={downloadPng}>Export PNG</Button>
              <Button variant="outlined" startIcon={<ContentCopyRounded />} onClick={copyConfig}>Copy JSON</Button>
            </Stack>
            <Stack direction="row" spacing={1}>
              <Button  startIcon={<ShuffleRounded />} onClick={randomize}>Randomize</Button>
              <Button  startIcon={<RestartAltRounded />} onClick={reset}>Reset</Button>
            </Stack>
          </Stack>
        </Grid>

        {/* Pickers */}
        <Grid size={{ xs: 12, md: 7 }}>
          <Stack spacing={2} sx={{ height: "100%" }}>
            <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" allowScrollButtonsMobile>
              {tabs.map((t) => (<Tab key={t} label={t} />))}
            </Tabs>
            <Divider />
            <Box sx={{ maxHeight: 380, overflow: "auto", pr: 0.5 }}>{pickers[tab]}</Box>
          </Stack>
        </Grid>
      </Grid>
    </Paper>
  );
}

/* =============================
   Example page (app/builder/page.tsx)
   ============================= */
// import { Container, Stack, Typography } from "@mui/material";
// import AvatarBuilder from "@/components/AvatarBuilder";
// export default function BuilderPage() {
//   return (
//     <Container sx={{ py: 6 }}>
//       <Stack spacing={2}>
//         <Typography variant="h4" fontWeight={800}>Avatar Builder</Typography>
//         <AvatarBuilder />
//       </Stack>
//     </Container>
//   );
// }

/* =============================
   Install deps
   =============================
   npm i react-nice-avatar html-to-image
   # or
   yarn add react-nice-avatar html-to-image
*/
