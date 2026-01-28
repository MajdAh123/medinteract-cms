"use client";
import * as React from "react";
import { useRouter } from "next/navigation"; // ⬅️ add
import {
  Box,
  Grid,
  Card,
  CardHeader,
  CardContent,
  Typography,
  Stack,
  Chip,
  Avatar,
  Divider,
  Table,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
  TableContainer,
  Paper,
  IconButton,
  TextField,
  InputAdornment,
} from "@mui/material";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import LeaderboardOutlinedIcon from "@mui/icons-material/LeaderboardOutlined";
import MouseOutlinedIcon from "@mui/icons-material/MouseOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import EmojiEventsOutlinedIcon from "@mui/icons-material/EmojiEventsOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ReTooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";

// Types for your payload
export type ProjectRow = {
  id: number;
  name: string;
  total_clicks: number;
  total_time_spent: number;
  avg_result: number | null;
  avg_total_score: number | null;
  created_at: string;
  updated_at: string;
};

export type ProjectsOverview = {
  total_projects: number;
  highest_click: ProjectRow | null;
  highest_time: ProjectRow | null;
  highest_result: ProjectRow | null;
  projects: ProjectRow[];
};

const palette = ["#4f46e5", "#10b981", "#f59e0b", "#ef4444", "#06b6d4"]; // for charts

function MetricCard({ icon, label, value, chip }: { icon: React.ReactNode; label: string; value: React.ReactNode; chip?: string }) {
  return (
    <Card sx={{ borderRadius: 3, height: "100%", boxShadow: 3 }}>
      <CardContent>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Avatar variant="rounded" sx={{ bgcolor: "primary.main", color: "primary.contrastText" }}>{icon}</Avatar>
          <Box>
            <Typography variant="overline" sx={{ opacity: 0.7 }}>{label}</Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="h5" fontWeight={700}>{value}</Typography>
              {chip && <Chip size="small" label={chip} />}
            </Stack>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default function ProjectsOverviewPage({ data }: { data: ProjectsOverview }) {
  const [query, setQuery] = React.useState("");
  const router = useRouter();
  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return data.projects;
    return data.projects.filter((p) => p.name.toLowerCase().includes(q));
  }, [data.projects, query]);

  // chart data
  const clicksBars = React.useMemo(() => data.projects.map((p) => ({ name: p.name, clicks: p.total_clicks })), [data.projects]);
  const timeBars = React.useMemo(() => data.projects.map((p) => ({ name: p.name, time: p.total_time_spent })), [data.projects]);
  const resultPies = React.useMemo(
    () => data.projects.map((p) => ({ name: p.name, value: (p.avg_result ?? 0) / Math.max(1, p.avg_total_score ?? 1) })),
    [data.projects]
  );

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1400, mx: "auto" }}>
      {/* Title + search */}
      <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={2} sx={{ mb: 2 }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <LeaderboardOutlinedIcon color="primary" />
          <Typography variant="h5" fontWeight={800}>Projects Overview</Typography>
          <Chip label={`Total: ${data.total_projects}`} size="small" />
        </Stack>
        <TextField
          size="small"
          placeholder="Search projects…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchOutlinedIcon />
              </InputAdornment>
            ),
          }}
        />
      </Stack>

      {/* KPI Row */}
      <Grid container spacing={2}>
        <Grid  size={{xs:12,md:4}}>
          <MetricCard icon={<MouseOutlinedIcon />} label="Highest Clicks" value={data.highest_click?.name ?? "—"} chip={`${data.highest_click?.total_clicks ?? 0} clicks`} />
        </Grid>
        <Grid size={{xs:12,md:4}}>
          <MetricCard icon={<AccessTimeOutlinedIcon />} label="Most Time Spent" value={data.highest_time?.name ?? "—"} chip={`${data.highest_time?.total_time_spent ?? 0}s`} />
        </Grid>
        <Grid size={{xs:12,md:4}}>
          <MetricCard icon={<EmojiEventsOutlinedIcon />} label="Highest Result" value={data.highest_result?.name ?? "—"} chip={`${data.highest_result?.avg_result ?? 0}/${data.highest_result?.avg_total_score ?? 0}`} />
        </Grid>
      </Grid>

      <Box sx={{ my: 3 }}><Divider /></Box>

      {/* Charts Top */}
      <Grid container spacing={2}>
        <Grid size={{xs:12,md:6}}>
          <Card sx={{ borderRadius: 3, boxShadow: 3, height: 320 }}>
            <CardHeader title="Clicks by Project" subheader="Total clicks per project" />
            <CardContent sx={{ height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={clicksBars}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <ReTooltip />
                  <Bar dataKey="clicks" fill={palette[0]} radius={[6,6,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{xs:12,md:6}}>
          <Card sx={{ borderRadius: 3, boxShadow: 3, height: 320 }}>
            <CardHeader title="Time Spent by Project" subheader="Seconds accumulated per project" />
            <CardContent sx={{ height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timeBars}>
                  <defs>
                    <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={palette[1]} stopOpacity={0.6}/>
                      <stop offset="95%" stopColor={palette[1]} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <ReTooltip />
                  <Area type="monotone" dataKey="time" stroke={palette[1]} fillOpacity={1} fill="url(#g1)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Box sx={{ my: 3 }}><Divider /></Box>

      {/* Projects table */}
      <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
        <CardHeader title="Projects" subheader="Aggregated metrics per project" />
        <CardContent>
          <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell align="right">Clicks</TableCell>
                  <TableCell align="right">Time (s)</TableCell>
                  <TableCell align="right">Result</TableCell>
                  <TableCell align="right">Created</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((p) => (
                  <TableRow 
                  
                  key={p.id}
                  hover
                  onClick={() => router.push(`/projects?id=${p.id}`)}

                  // onClick={() => router.push(`/projects/${p.id}/`)} // ⬅️ navigate on click
                  sx={{ cursor: "pointer" }}                       // ⬅️ visual affordance
                  >
                    <TableCell>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Avatar>{p.name[0]}</Avatar>
                        <Typography variant="body2" fontWeight={600}>{p.name}</Typography>
                      </Stack>
                    </TableCell>
                    <TableCell align="right">{p.total_clicks}</TableCell>
                    <TableCell align="right">{p.total_time_spent}</TableCell>
                    <TableCell align="right">{(p.avg_result ?? 0)}/{(p.avg_total_score ?? 0)}</TableCell>
                    <TableCell align="right">{new Date(p.created_at).toLocaleDateString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
}
