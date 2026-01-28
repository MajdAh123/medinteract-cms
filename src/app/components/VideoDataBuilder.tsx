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
  Snackbar,
  Alert,
  Divider,
  Tooltip,
  Chip, // <-- NEW
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';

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

const DEFAULT_ENTRY: VideoEntry = {
  id: 1,
  video: '',
  auto_start: true,
  auto_continue: true,
  pause_on_option: false,
  is_result: false,
  question: '',
  options: [''],
  answers: [''],
  nextBtn: '',
  startBtn: '',
};

// keep ids contiguous 1..n
const renumberIds = (list: VideoEntry[]): VideoEntry[] =>
  list.map((e, i) => ({ ...e, id: i + 1 }));

export default function VideoDataBuilder() {
  const [entries, setEntries] = useState<VideoEntry[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // Add project dialog
  const [newProjectName, setNewProjectName] = useState('');
  const [saving, setSaving] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  // Snackbar
  const [snack, setSnack] = useState<{ open: boolean; msg: string; severity: 'success'|'error'|'info' }>({
    open: false,
    msg: '',
    severity: 'success',
  });

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(api + 'projects');
      if (!res.ok) throw new Error('Failed to load projects');
      const data = await res.json();
      setProjects(Array.isArray(data) ? data : data.data || []);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const addProject = async () => {
    if (!newProjectName.trim()) return;
    try {
      setSaving(true);
      const res = await fetch(api + 'project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newProjectName }),
      });
      if (!res.ok) throw new Error('Failed to create project');
      const data = await res.json();
      setNewProjectName('');
      setAddOpen(false);
      setSelectedProject(data.data);
      setProjects((prev) => [...prev, data.data]);
      setSnack({ open: true, msg: 'Project created', severity: 'success' });
    } catch (e: any) {
      setSnack({ open: true, msg: e.message || 'Failed to create project', severity: 'error' });
    } finally {
      setSaving(false);
    }
  };

  // ---- Builder actions ----
  const addEntry = () => {
    setEntries((prev) => renumberIds([...prev, { ...DEFAULT_ENTRY, id: prev.length + 1 }]));
  };

  const deleteEntry = (index: number) => {
    setEntries((prev) => renumberIds(prev.filter((_, i) => i !== index)));
  };

  const duplicateEntry = (index: number) => {
    setEntries((prev) => {
      const base = prev[index];
      const list = [...prev.slice(0, index + 1), { ...base }, ...prev.slice(index + 1)];
      return renumberIds(list);
    });
  };

  const moveEntry = (from: number, to: number) => {
    setEntries((prev) => {
      if (to < 0 || to >= prev.length) return prev;
      const list = [...prev];
      const [item] = list.splice(from, 1);
      list.splice(to, 0, item);
      return renumberIds(list);
    });
  };

  const updateEntryField = <K extends keyof VideoEntry>(
    index: number,
    key: K,
    value: VideoEntry[K]
  ) => {
    setEntries((prev) => {
      const updated = [...prev];
      (updated[index] as any)[key] = value;
      return updated;
    });
  };

  const updateArrayItem = (
    index: number,
    key: 'options' | 'answers',
    subIndex: number,
    value: string
  ) => {
    setEntries((prev) => {
      const updated = [...prev];
      const arr = [...updated[index][key]];
      arr[subIndex] = value;
      updated[index] = { ...updated[index], [key]: arr } as VideoEntry;
      return updated;
    });
  };

  const addArrayItem = (index: number, key: 'options' | 'answers') => {
    setEntries((prev) => {
      const updated = [...prev];
      const arr = [...updated[index][key], ''];
      updated[index] = { ...updated[index], [key]: arr } as VideoEntry;
      return updated;
    });
  };

  const removeArrayItem = (index: number, key: 'options' | 'answers', subIndex: number) => {
    setEntries((prev) => {
      const updated = [...prev];
      const arr = updated[index][key].filter((_, i) => i !== subIndex);
      updated[index] = { ...updated[index], [key]: arr } as VideoEntry;
      return updated;
    });
  };

  const setVideoUrl = (index: number, url: string) => {
    setEntries((prev) => {
      const updated = [...prev];
      updated[index].video = url;
      return updated;
    });
  };

  // ---------- Validation (same rules as editor) ----------
  function validateEntry(e: VideoEntry) {
    const errors: string[] = [];
    const optionsSet = new Set((e.options || []).map((s) => s.trim()).filter(Boolean));
    const invalidAnswers = (e.answers || [])
      .map((a) => a?.trim())
      .filter((a) => a && !optionsSet.has(a)) as string[];

    if (!e.video?.trim()) errors.push('Missing video URL');
    if (invalidAnswers.length > 0) errors.push(`Invalid answers: ${invalidAnswers.join(', ')}`);
    if (e.is_result) {
      const hasQuestion = !!e.question?.trim();
      const hasOptions = (e.options || []).some((o) => !!o?.trim());
      const hasAnswers = (e.answers || []).some((a) => !!a?.trim());
      if (hasQuestion || hasOptions || hasAnswers) {
        errors.push('Result slide must have empty question/options/answers');
      }
    }
    return errors;
  }

  const errorsPerEntry = useMemo(() => entries.map(validateEntry), [entries]);

  // sanitize for copy
  const sanitize = (list: VideoEntry[]) =>
    renumberIds(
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

  const copyToClipboard = () => {
    if (!selectedProject) {
      setSnack({ open: true, msg: 'Please select a project first', severity: 'error' });
      return;
    }
    if (!entries.length) {
      setSnack({ open: true, msg: 'No entries to copy', severity: 'info' });
      return;
    }

    const payload = {
      project_id: selectedProject.id,
      videos: sanitize(entries),
    };
    const json = `window.videoData = ${JSON.stringify(payload, null, 2)};`;

    navigator.clipboard.writeText(json);
    setSnack({ open: true, msg: 'Copied to clipboard', severity: 'success' });
  };

  return (
    <Grid container spacing={3} sx={{ maxWidth: 900, p: {md:4,xs:2}, mx: 'auto',  }}>
      {/* Project selector */}
      <Grid size={{xs:12}}>
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
          <Typography variant="subtitle2" color="text.secondary">Project</Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 1 }}>
            <Autocomplete
              sx={{ flex: 1 }}
              options={projects}
              value={selectedProject}
              isOptionEqualToValue={(a, b) => a?.id === b?.id}
              getOptionLabel={(o) => (o ? `${o.name} (ID: ${o.id})` : '')}
              loading={loading}
              onChange={(_, value) => setSelectedProject(value)}
              renderInput={(params) => (
                <TextField
                  {...params}
                  size="small"
                  label="Search or Select Project"
                  error={!!error}
                  helperText={error || ''}
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {loading ? <CircularProgress size={18} /> : null}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  }}
                />
              )}
            />

            <Button variant="outlined" onClick={() => setAddOpen(true)} startIcon={<AddIcon />}>
              New Project
            </Button>
          </Stack>
        </Paper>
      </Grid>

      {/* Entries */}
      <Grid size={{xs:12}}>
        {entries.length === 0 ? (
          <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, textAlign: 'center', color: 'text.secondary' }}>
            <Typography sx={{ mb: 2 }}>No blocks yet.</Typography>
            <Button variant="contained" onClick={addEntry} disabled={!selectedProject}>
              Add First Video Block
            </Button>
            {!selectedProject && (
              <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                Select or create a project to start.
              </Typography>
            )}
          </Paper>
        ) : (
          <Stack spacing={2}>
            {entries.map((entry, i) => {
              const errs = errorsPerEntry[i] || [];

              // field-level helpers
              const missingVideo = !entry.video?.trim();
              const optionsSet = new Set(entry.options.map((s) => s.trim()).filter(Boolean));
              const invalidAnswerIdx = entry.answers.map((a) => !!a?.trim() && !optionsSet.has(a.trim()));
              const resultConflict =
                entry.is_result &&
                (!!entry.question?.trim() ||
                  entry.options.some((o) => !!o?.trim()) ||
                  entry.answers.some((a) => !!a?.trim()));

              return (
                <Paper key={entry.id} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                    <Typography variant="subtitle1">Block #{entry.id}</Typography>
                    <Stack direction="row" spacing={0.5}>
                      <Tooltip title="Move up">
                        <span>
                          <IconButton size="small" onClick={() => moveEntry(i, i - 1)} disabled={i === 0}>
                            <ArrowUpwardIcon fontSize="inherit" />
                          </IconButton>
                        </span>
                      </Tooltip>
                      <Tooltip title="Move down">
                        <span>
                          <IconButton
                            size="small"
                            onClick={() => moveEntry(i, i + 1)}
                            disabled={i === entries.length - 1}
                          >
                            <ArrowDownwardIcon fontSize="inherit" />
                          </IconButton>
                        </span>
                      </Tooltip>
                      <Tooltip title="Duplicate">
                        <IconButton size="small" onClick={() => duplicateEntry(i)}>
                          <ContentCopyOutlinedIcon fontSize="inherit" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton size="small" color="error" onClick={() => deleteEntry(i)}>
                          <DeleteIcon fontSize="inherit" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </Stack>

                  {/* entry-level validation summary */}
                  {errs.length > 0 && (
                    <Box sx={{ mb: 1 }}>
                      <Stack direction="row" spacing={1} flexWrap="wrap">
                        {errs.map((m, idx) => (
                          <Chip key={idx} size="small" color="warning" label={m} />
                        ))}
                      </Stack>
                    </Box>
                  )}

                  <Divider sx={{ mb: 2 }} />

                  <Stack spacing={2}>
                    <VideoUploader
                      key={`vu-${entry.id}-${entry.video}`} // force remount when URL changes
                      id={`video-uploader-${entry.id}`}
                      initialUrl={entry.video}
                      onUploaded={(url: string) => setVideoUrl(i, url)}
                    />

                    <TextField
                      label="Video URL"
                      value={entry.video}
                      onChange={(e) => updateEntryField(i, 'video', e.target.value)}
                      fullWidth
                      size="small"
                      error={missingVideo}
                      helperText={missingVideo ? 'Video URL is required' : undefined}
                    />

                    <Stack direction={{md:"row", xs:"column"}} spacing={2}>
                      {(['auto_start', 'auto_continue', 'pause_on_option', 'is_result'] as const).map((key) => (
                        <FormControlLabel
                          key={key}
                          control={
                            <Checkbox
                              checked={entry[key] as boolean}
                              onChange={(e) => updateEntryField(i, key, e.target.checked as any)}
                            />
                          }
                          label={key.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                        />
                      ))}
                    </Stack>

                    {resultConflict && (
                      <Typography variant="caption" color="warning.main">
                        Result slide must have empty question, options, and answers.
                      </Typography>
                    )}

                    <TextField
                      label="Question"
                      fullWidth
                      value={entry.question}
                      onChange={(e) => updateEntryField(i, 'question', e.target.value)}
                      size="small"
                    />

                    {/* Options */}
                    <Box>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                        <Typography variant="subtitle2">Options</Typography>
                        <Button size="small" onClick={() => addArrayItem(i, 'options')}>
                          Add
                        </Button>
                      </Stack>
                      <Stack spacing={1}>
                        {entry.options.map((opt, idx) => (
                          <Stack direction="row" spacing={1} alignItems="center" key={idx}>
                            <TextField
                              fullWidth
                              size="small"
                              value={opt}
                              onChange={(e) => updateArrayItem(i, 'options', idx, e.target.value)}
                            />
                            <IconButton onClick={() => removeArrayItem(i, 'options', idx)}>
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Stack>
                        ))}
                      </Stack>
                    </Box>

                    {/* Answers */}
                    <Box>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                        <Typography variant="subtitle2">Answers</Typography>
                        <Button size="small" onClick={() => addArrayItem(i, 'answers')}>
                          Add
                        </Button>
                      </Stack>
                      <Stack spacing={1}>
                        {entry.answers.map((ans, idx) => {
                          const val = ans ?? '';
                          const trimmed = val.trim();
                          const isInvalid = !!trimmed && !optionsSet.has(trimmed);
                          return (
                            <Stack direction="row" spacing={1} alignItems="center" key={idx}>
                              <TextField
                                fullWidth
                                size="small"
                                value={val}
                                onChange={(e) => updateArrayItem(i, 'answers', idx, e.target.value)}
                                error={isInvalid}
                                helperText={isInvalid ? 'Answer must match one of the options' : undefined}
                              />
                              <IconButton onClick={() => removeArrayItem(i, 'answers', idx)}>
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Stack>
                          );
                        })}
                      </Stack>
                    </Box>

                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                      <TextField
                        label="Start Button Text"
                        size="small"
                        value={entry.startBtn}
                        onChange={(e) => updateEntryField(i, 'startBtn', e.target.value)}
                      />
                      <TextField
                        label="Next Button Text"
                        size="small"
                        value={entry.nextBtn}
                        onChange={(e) => updateEntryField(i, 'nextBtn', e.target.value)}
                      />
                    </Stack>
                  </Stack>
                </Paper>
              );
            })}
          </Stack>
        )}
      </Grid>

      {/* Sticky actions */}
      <Grid size={{xs:12}}>
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, position: 'sticky', bottom: 12, boxShadow: 3 }}>
          <Stack direction="row" spacing={1} justifyContent="flex-end" alignItems="center">
            <Button variant="contained" onClick={addEntry} startIcon={<AddIcon />} disabled={!selectedProject}>
              Add New Video Block
            </Button>
            <Button variant="outlined" onClick={copyToClipboard} startIcon={<ContentCopyIcon />} disabled={!entries.length || !selectedProject}>
              Copy JSON
            </Button>
          </Stack>
        </Paper>
      </Grid>

      {/* Add project dialog */}
      <Dialog open={addOpen} onClose={() => setAddOpen(false)}>
        <DialogTitle>Add New Project</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            autoFocus
            label="Project Name"
            value={newProjectName}
            onChange={(e) => setNewProjectName(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={addProject} disabled={!newProjectName.trim() || saving}>
            {saving ? 'Saving…' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snack.open}
        autoHideDuration={2200}
        onClose={() => setSnack((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snack.severity} variant="filled">{snack.msg}</Alert>
      </Snackbar>
    </Grid>
  );
}
