'use client';

import {
  Box,
  CircularProgress,
  IconButton,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

export default function VideoUploader({
  id,
  onUploaded,
}: {
  id: string;
  onUploaded: (url: string) => void;
}) {
  const [isUploading, setIsUploading] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  async function uploadVideo(file: File) {
    const reader = new FileReader();
    reader.onloadend = async () => {
      setIsUploading(true);
      try {
        const res = await fetch('/api/upload-video', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ video: reader.result }),
        });

        const data = await res.json();
        if (res.ok) {
          setVideoUrl(data.url);
          onUploaded(data.url);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setIsUploading(false);
      }
    };
    reader.readAsDataURL(file);
  }

  return (
    <Box sx={{ textAlign: 'center', position: 'relative', mb: 2 }}>
      <input
        type="file"
        id={id}
        accept="video/*"
        style={{ display: 'none' }}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) uploadVideo(file);
        }}
      />
      <label htmlFor={id} style={{ cursor: 'pointer' }}>
        {!videoUrl && !isUploading && (
          <Box height={400} alignContent={"center"} alignItems={"center"}>
            <IconButton>
              <CloudUploadIcon sx={{ fontSize: 40 }} />
            </IconButton>
            <Typography>Click to upload video</Typography>
          </Box>
        )}
        {isUploading && <CircularProgress />}
        {videoUrl && !isUploading && (
          <video
            src={videoUrl}
            controls
            style={{ width: '100%', height: 400, objectFit: 'cover' }}
          />
        )}
      </label>
    </Box>
  );
}
