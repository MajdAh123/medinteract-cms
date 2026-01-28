"use client";

import { Container, Stack, Typography } from "@mui/material";
import AvatarEditor from "./AvatarEditor"; // or AvatarBuilder
import AvatarBuilder from "./AvatarBuilder"; // or AvatarBuilder

export default function AvatarPage() {
  return (
    <Container sx={{ py: 6 }}>
      <Stack spacing={2}>
        <Typography variant="h4" fontWeight={800}>Create Your Avatar</Typography>
        <AvatarBuilder /> {/* or <AvatarBuilder /> */}
      </Stack>
    </Container>
  );
}
