'use client';

import {
  Box,
  Button,
  TextField,
  Checkbox,
  FormControlLabel,
  Typography,
  Stack,
  IconButton,
} from '@mui/material';
import { useState } from 'react';
import VideoUploader from './VideoUploade';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';

type VideoEntry = {
  id: number;
  video: string;
  auto_start: boolean;
  auto_continue: boolean;
  pause_on_option: boolean;
  is_result: boolean;
  question: string;
  options: string[];
  answers: string[];
  nextBtn: string;
  startBtn: string;
};

export default function VideoDataBuilder() {
  const [entries, setEntries] = useState<VideoEntry[]>([]);
  const [copied, setCopied] = useState(false);

  const addEntry = () => {
    setEntries((prev) => [
      ...prev,
      {
        id: prev.length,
        video: '',
        auto_start: false,
        auto_continue: false,
        pause_on_option: false,
        is_result: false,
        question: '',
        options: [''],
        answers: [''],
        nextBtn: '',
        startBtn: '',
      },
    ]);
  };


  const deleteEntry = (index: number) => {
  const updated = entries.filter((_, i) => i !== index);
  setEntries(updated);
};  


  const updateEntryField = <K extends keyof VideoEntry>(
    index: number,
    key: K,
    value: VideoEntry[K]
  ) => {
    const updated = [...entries];
    updated[index][key] = value;
    setEntries(updated);
  };

  const updateArrayItem = (
    index: number,
    key: 'options' | 'answers',
    subIndex: number,
    value: string
  ) => {
    const updated = [...entries];
    updated[index][key][subIndex] = value;
    setEntries(updated);
  };

  const addArrayItem = (index: number, key: 'options' | 'answers') => {
    const updated = [...entries];
    updated[index][key].push('');
    setEntries(updated);
  };

  const removeArrayItem = (
    index: number,
    key: 'options' | 'answers',
    subIndex: number
  ) => {
    const updated = [...entries];
    updated[index][key].splice(subIndex, 1);
    setEntries(updated);
  };

  const setVideoUrl = (index: number, url: string) => {
    const updated = [...entries];
    updated[index].video = url;
    setEntries(updated);
  };

const copyToClipboard = () => {
  const cleanedEntries = entries.map((entry) => ({
    ...entry,
    options: entry.options.filter((opt) => opt.trim() !== ''),
    answers: entry.answers.filter((ans) => ans.trim() !== ''),
  }));

  const json = `const videoData = ${JSON.stringify(cleanedEntries, null, 2)};`;
  navigator.clipboard.writeText(json);
  setCopied(true);
  setTimeout(() => setCopied(false), 2000);
};


  return (
    <Box sx={{ p: 4, maxWidth: 900, margin: '0 auto' }}>
      <Box position={"fixed"}  sx={{backgroundColor:"#a2b3c3"}} padding={2} zIndex={100}>
        <Typography variant="h4" gutterBottom >
        MedInteract Video Builder
      </Typography>
<Box display={"flex"}>

  <Button onClick={addEntry} variant="contained" sx={{ mb: 3, mr:3 }}>
        Add New Video Block
      </Button>
      {entries.length > 0 && (
        <Box>
          <Button
            variant="outlined"
            startIcon={<ContentCopyIcon />}
            onClick={copyToClipboard}
          >
            Copy Code
          </Button>
          {copied && (
            <Typography color="success.main" mt={1}>
              Copied to clipboard!
            </Typography>
          )}
        </Box>
      )}
</Box>
      
      </Box>
<Box height={150}></Box>
      {entries.map((entry, i) => (
        <Box
          key={i}
          sx={{
            p: 3,
            mb: 4,
            border: '1px solid #ccc',
            borderRadius: 2,
            backgroundColor: '#fafafa',
          }}
        >
         <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
  <Typography variant="h6">Entry #{entry.id}</Typography>
  <IconButton
    color="error"
    onClick={() => deleteEntry(i)}
    title="Delete this entry"
  >
    <DeleteIcon />
  </IconButton>
</Box>


          <VideoUploader id={`video-uploader-${i}`} onUploaded={(url: string) => setVideoUrl(i, url)} />

          <Stack direction="row" spacing={2} sx={{ mt: 2, mb: 2 }}>
            {['auto_start', 'auto_continue', 'pause_on_option', 'is_result'].map((key) => (
              <FormControlLabel
                key={key}
                control={
                  <Checkbox
                    checked={entry[key as keyof VideoEntry] as boolean}
                    onChange={(e) =>
                      updateEntryField(i, key as keyof VideoEntry, e.target.checked)
                    }
                  />
                }
                label={key.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
              />
            ))}
          </Stack>

          <TextField
            label="Question"
            fullWidth
            value={entry.question}
            onChange={(e) => updateEntryField(i, 'question', e.target.value)}
            sx={{ mb: 2 }}
          />

          {/* Options */}
          <Typography>Options</Typography>
          {entry.options.map((opt, idx) => (
            <Stack direction="row" spacing={1} alignItems="center" key={idx} sx={{ mb: 1 }}>
              <TextField
                fullWidth
                value={opt}
                onChange={(e) => updateArrayItem(i, 'options', idx, e.target.value)}
              />
              <IconButton onClick={() => removeArrayItem(i, 'options', idx)}>
                <DeleteIcon />
              </IconButton>
            </Stack>
          ))}
          <Button
            size="small"
            startIcon={<AddIcon />}
            onClick={() => addArrayItem(i, 'options')}
            sx={{ mb: 2 }}
          >
            Add Option
          </Button>

          {/* Answers */}
          <Typography>Answers</Typography>
          {entry.answers.map((ans, idx) => (
            <Stack direction="row" spacing={1} alignItems="center" key={idx} sx={{ mb: 1 }}>
              <TextField
                fullWidth
                value={ans}
                onChange={(e) => updateArrayItem(i, 'answers', idx, e.target.value)}
              />
              <IconButton onClick={() => removeArrayItem(i, 'answers', idx)}>
                <DeleteIcon />
              </IconButton>
            </Stack>
          ))}
          <Button
            size="small"
            startIcon={<AddIcon />}
            onClick={() => addArrayItem(i, 'answers')}
            sx={{ mb: 2 }}
          >
            Add Answer
          </Button>

          <Stack direction="row" spacing={2}>
            <TextField
              label="Start Button Text"
              value={entry.startBtn}
              onChange={(e) => updateEntryField(i, 'startBtn', e.target.value)}
            />
            <TextField
              label="Next Button Text"
              value={entry.nextBtn}
              onChange={(e) => updateEntryField(i, 'nextBtn', e.target.value)}
            />
          </Stack>
        </Box>
      ))}

      
    </Box>
  );
}
