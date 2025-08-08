'use client';

import {
  Box,
  CircularProgress,
  IconButton,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  Grid,
} from '@mui/material';
import { useState } from 'react';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

type VideoResource = {
  public_id: string;
  secure_url: string;
};

export default function VideoUploader({
  id,
  onUploaded,
}: {
  id: string;
  onUploaded: (url: string) => void;
}) {
  const [isUploading, setIsUploading] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [showOptions, setShowOptions] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [gallery, setGallery] = useState<VideoResource[]>([]);
  const [loadingGallery, setLoadingGallery] = useState(false);

  async function uploadVideo(file: File) {
    setShowOptions(false);
    setIsUploading(true);
    const formData = new FormData();
    formData.append('video', file);

    try {
      const res = await fetch(
        'https://www.medcon.ae/cms-medinteract/backend/public/api/upload-video',
        {
          method: 'POST',
          body: formData,
        }
      );

      const data = await res.json();
      if (res.ok && data.url) {
        setVideoUrl(data.url);
        onUploaded(data.url);
      } else {
        console.error('Upload failed:', data.error || data);
      }
    } catch (error) {
      console.error('Error uploading video:', error);
    } finally {
      setIsUploading(false);
      setShowOptions(false);
    }
  }

  async function fetchVideos() {
    setLoadingGallery(true);
    try {
      const res = await fetch(
        'https://www.medcon.ae/cms-medinteract/backend/public/api/videos'
      );
      const data = await res.json();
      setGallery(data);
    } catch (err) {
      console.error('Failed to load videos:', err);
    } finally {
      setLoadingGallery(false);
    }
  }

  function handleSelectExisting() {
    fetchVideos();
    setShowGallery(true);
    setShowOptions(false);
  }

  function handleFileInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) uploadVideo(file);
  }

  return (
    <Box sx={{ textAlign: 'center', position: 'relative', mb: 2 }}>
      {/* Hidden file input */}
      <input
        type="file"
        id={id}
        accept="video/*"
        style={{ display: 'none' }}
        onChange={handleFileInputChange}
      />

      {/* Main Trigger */}
      <Box
        onClick={() => setShowOptions(true)}
        sx={{ cursor: 'pointer', height: 400 }}
      >
        {!videoUrl && !isUploading && (
          <Box>
            <IconButton>
              <CloudUploadIcon sx={{ fontSize: 40 }} />
            </IconButton>
            <Typography>Click to upload or choose a video</Typography>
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
      </Box>

      {/* Upload Option Dialog */}
      <Dialog open={showOptions} onClose={() => setShowOptions(false)}>
        <DialogTitle>Select Option</DialogTitle>
        <DialogContent>
          <Box display="flex" gap={2} flexDirection="column">
            <Button variant="contained" onClick={() => document.getElementById(id)?.click()}>
              Upload From My PC
            </Button>
            <Button variant="outlined" onClick={handleSelectExisting}>
              Use Uploaded Video
            </Button>
          </Box>
        </DialogContent>
      </Dialog>

      {/* Gallery Dialog */}
      <Dialog
        open={showGallery}
        onClose={() => setShowGallery(false)}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>Select a Video</DialogTitle>
        <DialogContent>
          {loadingGallery ? (
            <CircularProgress />
          ) : (
            <Grid container spacing={2} justifyContent={"center"}>
              {gallery.map((video) => (
                // <Grid item xs={12} sm={6} md={4} key={video.public_id}>
                <Box sx={{ width:{md:'400px', sm:'250px', xs:'150px'}}}>

              
                  <video
                    src={video.secure_url}
                    controls
                    onClick={() => {
                      setVideoUrl(video.secure_url);
                      onUploaded(video.secure_url);
                      setShowGallery(false);
                    }}
                    style={{ width: '100%'  , cursor: 'pointer', borderRadius: 8 }}
                  />
                    </Box>
                // </Grid>
              ))}
            </Grid>
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
}
