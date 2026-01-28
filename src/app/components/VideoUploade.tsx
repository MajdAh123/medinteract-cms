'use client';

import {
  Box,
  Paper,
  Stack,
  Button,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  Grid,
  Typography,
} from '@mui/material';
import { useEffect, useState, useRef } from 'react';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import VideoLibraryIcon from '@mui/icons-material/VideoLibrary';
import { api } from '../Constant/api';

type VideoResource = {
  public_id: string;
  secure_url: string;
};

export default function VideoUploader({
  id,
  onUploaded,
  initialUrl,
  onError,
}: {
  id: string;
  onUploaded: (url: string) => void;
  initialUrl?: string;
  onError?: (message: string) => void;
}) {
  const [isUploading, setIsUploading] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [showGallery, setShowGallery] = useState(false);
  const [gallery, setGallery] = useState<VideoResource[]>([]);
  const [loadingGallery, setLoadingGallery] = useState(false);
  const [galleryError, setGalleryError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Keep local preview in sync with imported JSON / parent state
  useEffect(() => {
    if (initialUrl && initialUrl !== videoUrl) {
      setVideoUrl(initialUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialUrl]);

  // async function uploadVideo(file: File) {
  //   setIsUploading(true);
  //   const formData = new FormData();
  //   formData.append('video', file);

  //   try {
  //     const res = await fetch(api + 'upload-video', { method: 'POST', body: formData });
  //     const data = await res.json();
  //     const url: string | undefined = data?.url || data?.secure_url;

  //     if (!res.ok || !url) {
  //       const msg = data?.error || 'Upload failed';
  //       onError?.(msg);
  //       console.error('Upload failed:', data);
  //       return;
  //     }

  //     setVideoUrl(url);
  //     onUploaded(url);
  //   } catch (error: any) {
  //     console.error('Error uploading video:', error);
  //     onError?.('Network error while uploading.');
  //   } finally {
  //     setIsUploading(false);
  //   }
  // }

  async function uploadVideo(
    file: File,
    opts?: { onProgress?: (pct: number) => void; signal?: AbortSignal }
  ) {
    setIsUploading(true);
  
    try {
      // 1) Ask your API for a signed payload
      const sigRes = await fetch(api + 'cloudinary-signature', { signal: opts?.signal });
      if (!sigRes.ok) throw new Error('Could not get upload signature');
      const sig = await sigRes.json() as {
        cloud_name: string;
        api_key: string;
        timestamp: number;
        signature: string;
        folder?: string;
      };
  
      // 2) Build form data for Cloudinary
      const form = new FormData();
      form.append('file', file);
      form.append('api_key', sig.api_key);
      form.append('timestamp', String(sig.timestamp));
      form.append('signature', sig.signature);
      if (sig.folder) form.append('folder', sig.folder);
  
      // 3) Use XHR to get upload progress (fetch has no native progress)
      const url = `https://api.cloudinary.com/v1_1/${sig.cloud_name}/video/upload`;
      const xhr = new XMLHttpRequest();
  
      const promise = new Promise<string>((resolve, reject) => {
        xhr.upload.onprogress = e => {
          if (e.lengthComputable && opts?.onProgress) {
            const pct = Math.round((e.loaded / e.total) * 100);
            opts.onProgress(pct);
          }
        };
        xhr.onload = () => {
          try {
            const data = JSON.parse(xhr.responseText);
            const secureUrl: string | undefined = data?.secure_url || data?.url;
            if (xhr.status >= 200 && xhr.status < 300 && secureUrl) {
              resolve(secureUrl);
            } else {
              reject(new Error(data?.error?.message || 'Upload failed'));
            }
          } catch (err) {
            reject(new Error('Invalid response from Cloudinary'));
          }
        };
        xhr.onerror = () => reject(new Error('Network error while uploading.'));
        xhr.onabort = () => reject(new Error('Upload aborted.'));
  
        xhr.open('POST', url, true);
        if (opts?.signal) {
          const abortHandler = () => xhr.abort();
          opts.signal.addEventListener('abort', abortHandler, { once: true });
        }
        xhr.send(form);
      });
  
      const secureUrl = await promise;
      setVideoUrl(secureUrl);
      onUploaded(secureUrl);
    } catch (err: any) {
      console.error('Upload error:', err);
      onError?.(err?.message || 'Upload failed');
    } finally {
      setIsUploading(false);
    }
  }

  async function fetchVideos() {
    setLoadingGallery(true);
    setGalleryError(null);
    try {
      const res = await fetch(api + 'videos');
      const data = await res.json();
      const list = Array.isArray(data) ? data : (Array.isArray(data?.data) ? data.data : []);
      if (!Array.isArray(list)) {
        throw new Error('Unexpected response format');
      }
      setGallery(list);
    } catch (err: any) {
      console.error('Failed to load videos:', err);
      setGalleryError(err?.message || 'Failed to load video library');
    } finally {
      setLoadingGallery(false);
    }
  }

  function handleFileInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) uploadVideo(file);
    // reset so same file can be re-selected
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        id={id}
        accept="video/*"
        style={{ display: 'none' }}
        onChange={handleFileInputChange}
      />

      {/* Controls */}
      <Stack direction="row" spacing={1} justifyContent="flex-end" alignItems="center">
        <Button
          variant="contained"
          startIcon={<CloudUploadIcon />}
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
        >
          Upload
        </Button>
        <Button
          variant="outlined"
          startIcon={<VideoLibraryIcon />}
          disabled={isUploading}
          onClick={() => {
            fetchVideos();
            setShowGallery(true);
          }}
        >
          Library
        </Button>
        {isUploading && <CircularProgress size={22} />}
      </Stack>

      {/* Preview */}
      <Box sx={{ mt: 2 }}>
        {videoUrl ? (
          <video
            src={videoUrl}
            controls
            style={{ width: '100%', height: 320, objectFit: 'cover', borderRadius: 8 }}
          />
        ) : (
          <Box
            sx={{
              p: 3,
              textAlign: 'center',
              border: '1px dashed',
              borderColor: 'divider',
              borderRadius: 2,
            }}
          >
            <Typography variant="body2" sx={{ mb: 1 }}>
              No video selected
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Upload a new video or choose one from the library.
            </Typography>
          </Box>
        )}
      </Box>

      {/* Gallery Dialog */}
      <Dialog
        open={showGallery}
        onClose={() => setShowGallery(false)}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>Select a Video</DialogTitle>
        <DialogContent sx={{ pb: 3 }}>
          {loadingGallery ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : galleryError ? (
            <Typography color="error" sx={{ py: 2 }}>
              {galleryError}
            </Typography>
          ) : (
            <Grid container spacing={2} justifyContent="center">
              {gallery.map((video) => (
                <Grid key={video.public_id}  size={{xs:12,sm:6,md:4}} >
                  <Box
                    sx={{
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 2,
                      overflow: 'hidden',
                      cursor: 'pointer',
                    }}
                    onClick={() => {
                      setVideoUrl(video.secure_url);
                      onUploaded(video.secure_url);
                      setShowGallery(false);
                    }}
                  >
                    <video
                      src={video.secure_url}
                      controls
                      muted
                      style={{ width: '100%' }}
                    />
                  </Box>
                </Grid>
              ))}
              {gallery.length === 0 && (
                <Box sx={{ py: 3, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    No videos found in your library.
                  </Typography>
                </Box>
              )}
            </Grid>
          )}
        </DialogContent>
      </Dialog>
    </Paper>
  );
}
