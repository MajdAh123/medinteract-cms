'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Button,
  TextField,
  Checkbox,
  FormControlLabel,
  Stack,
  IconButton,
  Autocomplete,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Chip,
  Divider,
  Tooltip,
  Snackbar,
  Alert,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ContentPasteIcon from '@mui/icons-material/ContentPaste';
import FileCopyIcon from '@mui/icons-material/FileCopy';

import VideoUploader from './VideoUploade';
import { api } from '../Constant/api';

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

type Project = { id: number; name: string };

// keep ids contiguous 1..n
const renumberIds = (list: VideoEntry[]): VideoEntry[] =>
  list.map((e, i) => ({ ...e, id: i + 1 }));

export default function VideoDataEditor() {
  const [entries, setEntries] = useState<VideoEntry[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);

  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [importedProjectId, setImportedProjectId] = useState<number | null>(null); // <-- NEW

  const [loadingProjects, setLoadingProjects] = useState(false);
  const [loadingEntries, setLoadingEntries] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);

  const [snack, setSnack] = useState<{ open: boolean; msg: string; severity: 'success'|'error'|'info' }>({ open: false, msg: '', severity: 'success' });

  useEffect(() => {
    (async () => {
      try {
        setLoadingProjects(true);
        setError(null);
        const res = await fetch(api + 'projects');
        if (!res.ok) throw new Error('Failed to load projects');
        const data = await res.json();
        setProjects(Array.isArray(data) ? data : data.data || []);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoadingProjects(false);
      }
    })();
  }, []);

  

  // CRUD (+ contiguous ids)
  const updateEntryField = <K extends keyof VideoEntry>(idx: number, key: K, value: VideoEntry[K]) => {
    setEntries((prev) => {
      const list = [...prev];
      (list[idx] as any)[key] = value;
      return list;
    });
  };

  const updateArrayItem = (idx: number, key: 'options' | 'answers', subIndex: number, value: string) => {
    setEntries((prev) => {
      const list = [...prev];
      const arr = [...list[idx][key]];
      arr[subIndex] = value;
      list[idx] = { ...list[idx], [key]: arr } as VideoEntry;
      return list;
    });
  };

  const addArrayItem = (idx: number, key: 'options' | 'answers') => {
    setEntries((prev) => {
      const list = [...prev];
      const arr = [...list[idx][key], ''];
      list[idx] = { ...list[idx], [key]: arr } as VideoEntry;
      return list;
    });
  };

  const removeArrayItem = (idx: number, key: 'options' | 'answers', subIndex: number) => {
    setEntries((prev) => {
      const list = [...prev];
      const arr = list[idx][key].filter((_, i) => i !== subIndex);
      list[idx] = { ...list[idx], [key]: arr } as VideoEntry;
      return list;
    });
  };

  const deleteEntry = (idx: number) => {
    setEntries((prev) => {
      const list = prev.filter((_, i) => i !== idx);
      const renum = renumberIds(list);
      const newIndex = Math.min(selectedIndex, renum.length - 1);
      setSelectedIndex(newIndex);
      return renum;
    });
  };

  const duplicateEntry = (idx: number) => {
    setEntries((prev) => {
      const base = prev[idx];
      const dupe: VideoEntry = { ...base }; // id will be reassigned
      const list = [...prev.slice(0, idx + 1), dupe, ...prev.slice(idx + 1)];
      const renum = renumberIds(list);
      setSelectedIndex(idx + 1);
      return renum;
    });
  };

  const moveEntry = (from: number, to: number) => {
    setEntries((prev) => {
      if (to < 0 || to >= prev.length) return prev;
      const list = [...prev];
      const [item] = list.splice(from, 1);
      list.splice(to, 0, item);
      const renum = renumberIds(list);
      setSelectedIndex(to);
      return renum;
    });
  };

  const setVideoUrl = (idx: number, url: string) => updateEntryField(idx, 'video', url);

  function validateEntry(e: VideoEntry) {
    const errors: string[] = [];
    if (!e.video) errors.push('Missing video URL');
    if (e.answers.some((a) => a && !e.options.includes(a))) errors.push('Answers must exist in options');
    if (e.is_result && (e.question || (e.options?.length ?? 0) > 0)) errors.push('Result slide must have empty question/options');
    return errors;
  }
  const errorsPerEntry = useMemo(() => entries.map(validateEntry), [entries]);

  function sanitize(list: VideoEntry[]): VideoEntry[] {
    return renumberIds(
      list.map((e) => ({
        ...e,
        video: (e.video || '').trim(),
        question: (e.question || '').trim(),
        options: (e.options || []).map((s) => s.trim()).filter(Boolean),
        answers: (e.answers || []).map((s) => s.trim()).filter(Boolean),
        nextBtn: (e.nextBtn || '').trim(),
        startBtn: (e.startBtn || '').trim(),
      }))
    );
  }

  function extractJSONObject(raw: string): any {
    let s = raw.trim();
    if (s.startsWith('window.videoData')) {
      const idx = s.indexOf('=');
      if (idx !== -1) s = s.slice(idx + 1).trim();
      if (s.endsWith(';')) s = s.slice(0, -1).trim();
    }
    if (s.startsWith('videos:') || s.startsWith('"videos":')) s = `{${s}}`;
    return JSON.parse(s);
  }

  function normalizeVideoEntry(v: any, index: number): VideoEntry {
    return {
      id: typeof v?.id === 'number' ? v.id : index + 1,
      video: String(v?.video ?? ''),
      auto_start: Boolean(v?.auto_start ?? true),
      auto_continue: Boolean(v?.auto_continue ?? true),
      pause_on_option: Boolean(v?.pause_on_option ?? false),
      is_result: Boolean(v?.is_result ?? false),
      question: String(v?.question ?? ''),
      options: Array.isArray(v?.options) ? v.options.map(String) : [],
      answers: Array.isArray(v?.answers) ? v.answers.map(String) : [],
      nextBtn: String(v?.nextBtn ?? ''),
      startBtn: String(v?.startBtn ?? ''),
    };
  }

  // pick or add a project by id and select it
  const selectProjectById = (projectId: number) => {
    setImportedProjectId(projectId); // remember even if not in options yet
    setProjects((prev) => {
      const exists = prev.some((p) => p.id === projectId);
      return exists ? prev : [...prev, { id: projectId, name: `Project #${projectId}` }];
    });
    setSelectedProject((prevSel) => {
      const match = projects.find((p) => p.id === projectId);
      return match ?? { id: projectId, name: `Project #${projectId}` };
    });
  };

  const importJSON = () => {
    setImportError(null);
    try {
      const obj = extractJSONObject(importText);

      // Accept { project_id, videos } or { data: { project_id, videos } } or array
      let videos: any[] = [];
      let projectId: number | undefined;

      if (Array.isArray(obj)) {
        videos = obj;
      } else if (obj && typeof obj === 'object') {
        if (Array.isArray(obj.videos)) videos = obj.videos;
        else if (Array.isArray(obj.data?.videos)) videos = obj.data.videos;
        else if ('video' in obj) videos = [obj];

        projectId =
          (typeof obj.project_id === 'number' && obj.project_id) ||
          (typeof obj.data?.project_id === 'number' && obj.data.project_id) ||
          undefined;
      }

      if (!projectId) throw new Error('No project_id found in the pasted JSON.');
      if (!videos.length) throw new Error('No videos found in the pasted JSON.');

      const normalized = renumberIds(videos.map((v, i) => normalizeVideoEntry(v, i)));
      setEntries(normalized);
      setSelectedIndex(normalized.length ? 0 : -1);

      // NEW: select (or add) the project in the autocomplete
      selectProjectById(projectId);

      setImportOpen(false);
      setImportText('');
      setSnack({ open: true, msg: `Imported ${normalized.length} videos for project ${projectId}.`, severity: 'success' });
    } catch (e: any) {
      setImportError(e.message || 'Invalid JSON.');
    }
  };

  const copyJSON = () => {
    const projectId = selectedProject?.id ?? importedProjectId ?? null; // <-- use imported id if no selection
    if (!entries.length) {
      setSnack({ open: true, msg: 'Nothing to copy (no entries).', severity: 'error' });
      return;
    }
    if (!projectId) {
      setSnack({ open: true, msg: 'No project selected or imported. JSON will include project_id: null.', severity: 'info' });
    }

    const payload = {
      project_id: projectId, // can be null if truly unknown
      videos: sanitize(entries),
    };
    const json = `window.videoData = ${JSON.stringify(payload, null, 2)};`;
    navigator.clipboard.writeText(json);
    setSnack({ open: true, msg: 'Copied to clipboard.', severity: 'success' });
  };

  return (
    <Grid container spacing={3} sx={{ maxWidth: 900,  p: {md:4,xs:2}, mx: 'auto' }}>
      {/* Project & list */}
      <Grid size={{xs:12}}>
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
          <Typography variant="subtitle2" color="text.secondary">Project</Typography>
          <Autocomplete
            sx={{ mt: 1 }}
            fullWidth
            options={projects}
            value={selectedProject}
            isOptionEqualToValue={(a, b) => a?.id === b?.id}
            getOptionLabel={(o) => (o ? `${o.name} (ID: ${o.id})` : '')}
            loading={loadingProjects}
            onChange={(_, v) => {
              setSelectedProject(v);
             
                setEntries([]);
                setSelectedIndex(-1);
              
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                size="small"
                label="Select project"
                error={!!error}
                helperText={error || ''}
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {loadingProjects ? <CircularProgress size={18} /> : null}
                      {params.InputProps.endAdornment}
                    </>
                  ),
                }}
              />
            )}
          />

          <Divider sx={{ my: 2 }} />

          <List dense sx={{ mt: 2, maxHeight: 520, overflowY: 'auto' }}>
            {entries.map((e, i) => {
              const errs = errorsPerEntry[i] || [];
              return (
                <ListItem key={e.id} disablePadding
                  secondaryAction={
                    <Stack direction="row" spacing={0.5}>
                      <Tooltip title="Up">
                        <span><IconButton size="small" onClick={() => moveEntry(i, i - 1)} disabled={i === 0}><ArrowUpwardIcon fontSize="inherit" /></IconButton></span>
                      </Tooltip>
                      <Tooltip title="Down">
                        <span><IconButton size="small" onClick={() => moveEntry(i, i + 1)} disabled={i === entries.length - 1}><ArrowDownwardIcon fontSize="inherit" /></IconButton></span>
                      </Tooltip>
                      <Tooltip title="Duplicate">
                        <IconButton size="small" onClick={() => duplicateEntry(i)}><ContentCopyIcon fontSize="inherit" /></IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton size="small" color="error" onClick={() => deleteEntry(i)}><DeleteIcon fontSize="inherit" /></IconButton>
                      </Tooltip>
                    </Stack>
                  }
                >
                  <ListItemButton selected={selectedIndex === i} onClick={() => setSelectedIndex(i)}>
                    <ListItemText
                      primary={`#${e.id} ${e.question ? '— ' + e.question.slice(0, 24) : ''}`}
                      secondaryTypographyProps={{ component: 'span', sx: { display: 'inline-flex', alignItems: 'center' } }}
                      secondary={
                        (errs.length > 0)
                          ? <Chip component="span" size="small" label={`${errs.length} issue${errs.length > 1 ? 's' : ''}`} color="warning" />
                          : <Chip component="span" size="small" label={e.is_result ? 'Result' : 'Slide'} color={e.is_result ? 'success' : 'default'} />
                      }
                    />
                  </ListItemButton>
                </ListItem>
              );
            })}
          </List>
        </Paper>
      </Grid>

      {/* Editor */}
      <Grid size={{xs:12}}>
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, mb: 2 }}>
          <Typography variant="subtitle2" color="text.secondary">Editor</Typography>
          {selectedIndex === -1 ? (
            <Box sx={{ py: 6, textAlign: 'center', color: 'text.secondary' }}>
              <Typography>Select a block to edit (or import/load from backend).</Typography>
            </Box>
          ) : (
            (() => {
              const entry = entries[selectedIndex];
              const errs = errorsPerEntry[selectedIndex] || [];
              return (
                <>
                  {errs.length > 0 && (
                    <Box sx={{ mt: 1, mb: 2 }}>
                      <Stack direction="row" spacing={1} flexWrap="wrap">
                        {errs.map((m, i) => (<Chip key={i} color="warning" size="small" label={m} />))}
                      </Stack>
                    </Box>
                  )}

                  <Stack spacing={2}>
                    <VideoUploader
                      key={`vu-${entry.id}-${entry.video}`}
                      id={`uploader-${entry.id}`}
                      initialUrl={entry.video}
                      onUploaded={(url) => setVideoUrl(selectedIndex, url)}
                    />

                    <TextField
                      label="Video URL"
                      value={entry.video}
                      onChange={(e) => updateEntryField(selectedIndex, 'video', e.target.value)}
                      fullWidth
                      size="small"
                    />

                    <Stack direction={{md:"row", xs:"column"}}  spacing={2}>
                      {(['auto_start', 'auto_continue', 'pause_on_option', 'is_result'] as const).map((key) => (
                        <FormControlLabel
                          key={key}
                          control={
                            <Checkbox
                              checked={entry[key] as boolean}
                              onChange={(e) => updateEntryField(selectedIndex, key, e.target.checked as any)}
                            />
                          }
                          label={key.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                        />
                      ))}
                    </Stack>

                    <TextField
                      label="Question"
                      value={entry.question}
                      onChange={(e) => updateEntryField(selectedIndex, 'question', e.target.value)}
                      fullWidth
                      size="small"
                    />

                    <Box>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                        <Typography variant="subtitle2">Options</Typography>
                        <Button size="small" onClick={() => addArrayItem(selectedIndex, 'options')}>Add</Button>
                      </Stack>
                      <Stack spacing={1}>
                        {entry.options.map((opt, idx) => (
                          <Stack key={idx} direction="row" spacing={1} alignItems="center">
                            <TextField fullWidth size="small" value={opt} onChange={(e) => updateArrayItem(selectedIndex, 'options', idx, e.target.value)} />
                            <IconButton onClick={() => removeArrayItem(selectedIndex, 'options', idx)}><DeleteIcon fontSize="small" /></IconButton>
                          </Stack>
                        ))}
                      </Stack>
                    </Box>

                    <Box>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                        <Typography variant="subtitle2">Answers</Typography>
                        <Button size="small" onClick={() => addArrayItem(selectedIndex, 'answers')}>Add</Button>
                      </Stack>
                      <Stack spacing={1}>
                        {entry.answers.map((ans, idx) => (
                          <Stack key={idx} direction="row" spacing={1} alignItems="center">
                            <TextField fullWidth size="small" value={ans} onChange={(e) => updateArrayItem(selectedIndex, 'answers', idx, e.target.value)} />
                            <IconButton onClick={() => removeArrayItem(selectedIndex, 'answers', idx)}><DeleteIcon fontSize="small" /></IconButton>
                          </Stack>
                        ))}
                      </Stack>
                    </Box>

                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                      <TextField label="Start Button Text" size="small" value={entry.startBtn} onChange={(e) => updateEntryField(selectedIndex, 'startBtn', e.target.value)} />
                      <TextField label="Next Button Text" size="small" value={entry.nextBtn} onChange={(e) => updateEntryField(selectedIndex, 'nextBtn', e.target.value)} />
                    </Stack>
                  </Stack>
                </>
              );
            })()
          )}
        </Paper>

        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, position: 'sticky', bottom: 12, boxShadow: 3 }}>
          <Stack direction="row" spacing={1} justifyContent="flex-end" alignItems="center">
            <Button variant="outlined" onClick={() => setImportOpen(true)} startIcon={<ContentPasteIcon />}>Import JSON</Button>
            {/* ENABLED when entries exist (selectedProject not required) */}
            <Button variant="outlined" onClick={copyJSON} startIcon={<ContentCopyIcon />} disabled={!entries.length}>
              Copy JSON
            </Button>
          </Stack>
        </Paper>
      </Grid>

      {/* Import dialog */}
      <Dialog open={importOpen} onClose={() => setImportOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Paste existing data</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 1 }}>
            Paste raw JSON or the whole line like <code>window.videoData = {'{ ... }'};</code>
          </Typography>
          <TextField
            multiline
            minRows={12}
            fullWidth
            placeholder="Paste your JSON here"
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
          />
          {importError && <Typography color="error" sx={{ mt: 1 }}>{importError}</Typography>}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setImportOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={importJSON} disabled={!importText.trim()}>Import</Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snack.open}
        autoHideDuration={2500}
        onClose={() => setSnack((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snack.severity} variant="filled">{snack.msg}</Alert>
      </Snackbar>
    </Grid>
  );
}
