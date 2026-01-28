import * as React from "react";
import { useMemo } from "react";
import {
    Box,
    Grid,
    Card,
    CardContent,
    CardHeader,
    Typography,
    Chip,
    Divider,
    Stack,
    Tooltip,
    Avatar,
    LinearProgress,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    IconButton,
} from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import MouseOutlinedIcon from "@mui/icons-material/MouseOutlined";
import LeaderboardOutlinedIcon from "@mui/icons-material/LeaderboardOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import DevicesOutlinedIcon from "@mui/icons-material/DevicesOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip as ReTooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    CartesianGrid,
} from "recharts";
import { api } from "../Constant/api";
import InsertDriveFileOutlinedIcon from "@mui/icons-material/InsertDriveFileOutlined";
import LinkOutlinedIcon from "@mui/icons-material/LinkOutlined";
import { exportProjectFile, exportProjectLink } from "../exportAnalytics";
// ---------- Types ----------
export type PageRow = {
    page: number | string;
    total_time_spent: number;
    total_clickes: number;
    total_attend: number;
};

export type AttendeeRow = {
    device_id: string;
    city?: string | null;
    device_type?: string | null;
    time_spent: number;
    total_clickes: number;
    result: number | null;
    total_score: number | null;
    result_at: string | null;
};

export type AnalyticsPayload = {
    project: { id: number; name: string; created_at: string; updated_at: string };
    the_highest_score: { device_id: string; total_score: number | null; result: number | null } | null;
    most_city_sending_request_from: string | null;
    less_time_spent: { device_id: string; device_ip: string; city?: string | null; total_time_spent: number | string } | null;
    highest_time_spent: { device_id: string; device_ip: string; city?: string | null; total_time_spent: number | string } | null;
    number_of_clicked_on_screen: number;
    number_of_clicked_on_btns: number;
    highest_page_clicked: { page_id: number | string; total_clicks: number | string } | null;
    highest_page_time_spent: { page_id: number | string; total_time_spent: number | string } | null;
    first_action_on_project: string | null;
    last_action_on_project: string | null;
    page_table: PageRow[];
    attendes_table: AttendeeRow[];
};

// ---------- Helpers ----------
const fmt = {
    int: (v: any) => (v == null ? 0 : Number(v)),
    time: (s: number) => `${s}s`,
    datetime: (d: string | null) => (d ? new Date(d).toLocaleString() : "—"),
};

const palette = ["#4f46e5", "#10b981", "#f59e0b", "#ef4444", "#06b6d4"]; // used by recharts Cells

// Small metric card
function MetricCard({
    icon, label, value, hint,
}: {
    icon: React.ReactNode;
    label: string;
    value: React.ReactNode;
    hint?: string;
}) {
    return (
        <Card sx={{ height: "100%", borderRadius: 3, boxShadow: 3 }}>
            <CardContent>
                <Stack direction="row" spacing={1.5} alignItems="center">
                    <Avatar variant="rounded" sx={{ bgcolor: "primary.main", color: "primary.contrastText" }}>
                        {icon}
                    </Avatar>
                    <Box>
                        <Typography variant="overline" sx={{ opacity: 0.7 }}>{label}</Typography>
                        <Stack direction="row" spacing={1} alignItems="center">
                            <Typography variant="h5" fontWeight={700}>{value}</Typography>
                            {hint && (
                                <Tooltip title={hint}>
                                    <InfoOutlinedIcon fontSize="small" sx={{ opacity: 0.6 }} />
                                </Tooltip>
                            )}
                        </Stack>
                    </Box>
                </Stack>
            </CardContent>
        </Card>
    );
}

// ---------- Main Component ----------
export default function ProjectAnalyticsDashboard({ data }: { data: AnalyticsPayload }) {

    const [analyticsTable, setAnalyticsTable] = React.useState<any[] | null>(null);

    
      
    const fetchAnalytics = async (type: string) => {
        try {
            console.log(type.toLowerCase().replace(" ", "-"));
            const res = await fetch(api + type.toLowerCase().replace(" ", "-") + `/${data.project.id}`

                // `/api/analytics/${type.toLowerCase().replace(" ", "_")}`
            );
            const json = await res.json();
            setAnalyticsTable(json.data || []);
        } catch (err) {
            console.error(err);
            setAnalyticsTable([]);
        }
    };


    const clicksSplit = useMemo(
        () => [
            { name: "Screen clicks", value: data.number_of_clicked_on_screen },
            { name: "Button clicks", value: data.number_of_clicked_on_btns },
        ],
        [data]
    );

    const pageBars = useMemo(
        () => data.page_table.map((r) => ({ page: String(r.page), clicks: r.total_clickes, time: r.total_time_spent })),
        [data.page_table]
    );

    const totalClicks = data.number_of_clicked_on_btns + data.number_of_clicked_on_screen;
    const totalTime = data.page_table.reduce((acc, r) => acc + (r.total_time_spent || 0), 0);

    return (
        <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: "false", mx: "auto" }}>
            {/* Header */}
            <Box
                justifySelf={"end"}
                p={0}
                mb={2} justifyContent={"space-between"} display={"flex"} width={{ md: 300 }} sx={{}}>

                <IconButton
                    color="success"
                    size="small"
                    component="a"
                    onClick={() => exportProjectFile(data.project.id, `${data.project.name}-analytics.xlsx`)
                    .catch((e) => console.error(e))}// backend route to generate file download
                >
                    <InsertDriveFileOutlinedIcon />
                    Export Excel File
                </IconButton>

                <IconButton
                    color="success"
                    size="small"
                    component="a"
                    onClick={async () => {
                        try {
                          const url = await exportProjectLink(data.project.id);
                          window.open(url, "_blank");
                        } catch (e) {
                          console.error(e);
                        }
                      }}
                >

                    <LinkOutlinedIcon />
                    Export Excel Link
                </IconButton>
            </Box>
            <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", sm: "center" }} spacing={1} sx={{ mb: 2 }}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                    <LeaderboardOutlinedIcon color="primary" />
                    <Typography variant="h5" fontWeight={700}>{data.project.name}</Typography>
                    <Chip size="small" label={`ID: ${data.project.id}`} />
                </Stack>
                <Stack direction={{ md: "row", xs: "column" }} spacing={1}>
                    <Chip icon={<CalendarMonthOutlinedIcon />} label={`First Action: ${fmt.datetime(data.first_action_on_project)}`} />
                    <Chip icon={<CalendarMonthOutlinedIcon />} label={`Last Action: ${fmt.datetime(data.last_action_on_project)}`} />

                </Stack>
            </Stack>

            {/* KPI row */}
            <Grid container spacing={2}>
                <Grid size={{ md: 3, xs: 12 }} >
                    <MetricCard icon={<MouseOutlinedIcon />} label="Total Clicks" value={totalClicks} hint="Screen + Buttons" />
                </Grid>
                <Grid size={{ md: 3, xs: 12 }}>
                    <MetricCard icon={<AccessTimeOutlinedIcon />} label="Total Time Spent" value={fmt.time(totalTime)} />
                </Grid>
                <Grid size={{ md: 3, xs: 12 }}>
                    <MetricCard icon={<LocationOnOutlinedIcon />} label="Most Interactive From " value={data.most_city_sending_request_from ?? "—"} />
                </Grid>
                <Grid size={{ md: 3, xs: 12 }}>
                    <MetricCard
                        icon={<LeaderboardOutlinedIcon />}
                        label="Highest Score"
                        value={
                            data.the_highest_score ? (
                                <>
                                    {data.the_highest_score.result} <span style={{ fontWeight: 400, fontSize: 12 }}>out of</span> {data.the_highest_score.total_score}
                                </>
                            ) : (
                                "—"
                            )
                        }
                    />


                </Grid>
            </Grid>

            <Box sx={{ my: 3 }}>
                <Divider />
            </Box>

            {/* Charts row */}
            <Grid container spacing={2}>
                <Grid size={{ md: 7, xs: 12 }}>
                    <Card sx={{ borderRadius: 3, height: 360, boxShadow: 3 }}>
                        <CardHeader title="Time vs Clicks per Page" subheader="Compare engagement across pages" />
                        <CardContent sx={{ height: 280 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={pageBars} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="page" />
                                    <YAxis />
                                    <ReTooltip />
                                    <Bar dataKey="time" name="Time (s)" fill={palette[0]} radius={[6, 6, 0, 0]} />
                                    <Bar dataKey="clicks" name="Clicks" fill={palette[2]} radius={[6, 6, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid size={{ md: 5, xs: 12 }}>
                    <Card sx={{ borderRadius: 3, height: 360, boxShadow: 3 }}>
                        <CardHeader title="Clicks Split" subheader="Screen vs Buttons" />
                        <CardContent sx={{ height: 280 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={clicksSplit} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                                        {clicksSplit.map((_, i) => (
                                            <Cell key={i} fill={palette[i % palette.length]} />
                                        ))}
                                    </Pie>
                                    <ReTooltip />
                                </PieChart>
                            </ResponsiveContainer>
                            <Box sx={{ mt: 1 }}>
                                <LinearProgress variant="determinate" value={(data.number_of_clicked_on_screen / Math.max(1, totalClicks)) * 100} />
                                <Stack direction="row" justifyContent="space-between" sx={{ mt: 0.5 }}>
                                    <Typography variant="caption">Screen: {data.number_of_clicked_on_screen}</Typography>
                                    <Typography variant="caption">Buttons: {data.number_of_clicked_on_btns}</Typography>
                                </Stack>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Box sx={{ my: 3 }}>
                <Divider />
            </Box>

            {/* Tables */}
            <Grid container spacing={2}>
                <Grid size={{ md: 4, xs: 12 }} >
                    <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
                        <CardHeader title="Pages" subheader="Attendance, time, and clicks per page" />
                        <CardContent>
                            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>Page</TableCell>
                                            <TableCell align="right">Attend</TableCell>
                                            <TableCell align="right">Time (s)</TableCell>
                                            <TableCell align="right">Clicks</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {data.page_table.map((r) => (
                                            <TableRow key={r.page} hover>
                                                <TableCell>{r.page}</TableCell>
                                                <TableCell align="right">{r.total_attend}</TableCell>
                                                <TableCell align="right">{r.total_time_spent}</TableCell>
                                                <TableCell align="right">{r.total_clickes}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid size={{ md: 8, xs: 12 }}>
                    <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
                        <CardHeader title="Attendees" subheader="Per device engagement & results" />
                        <CardContent>
                            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>Device</TableCell>
                                            <TableCell>City</TableCell>
                                            <TableCell>Type</TableCell>
                                            <TableCell align="right">Time (s)</TableCell>
                                            <TableCell align="right">Clicks</TableCell>
                                            <TableCell align="right">Result</TableCell>
                                            <TableCell align="right">Q Count</TableCell>
                                            <TableCell align="right">At</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {data.attendes_table.map((r) => (
                                            <TableRow key={r.device_id} hover>
                                                <TableCell>
                                                    <Stack direction="row" spacing={1} alignItems="center">
                                                        <Avatar sx={{ width: 28, height: 28 }}>{r.device_type?.[0] ?? "D"}</Avatar>
                                                        <Typography variant="body2" noWrap maxWidth={180} title={r.device_id}>
                                                            {r.device_id}
                                                        </Typography>
                                                    </Stack>
                                                </TableCell>
                                                <TableCell>{r.city ?? "—"}</TableCell>
                                                <TableCell>
                                                    <Stack direction="row" spacing={0.5} alignItems="center">
                                                        <DevicesOutlinedIcon fontSize="small" />
                                                        <span>{r.device_type ?? "—"}</span>
                                                    </Stack>
                                                </TableCell>
                                                <TableCell align="right">{r.time_spent}</TableCell>
                                                <TableCell align="right">{r.total_clickes}</TableCell>
                                                <TableCell align="right">{r.result ?? "—"}</TableCell>
                                                <TableCell align="right">{r.total_score ?? "—"}</TableCell>
                                                <TableCell align="right">{fmt.datetime(r.result_at)}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Box sx={{ my: 3 }}>
                <Divider />
            </Box>

            {/* Highlights */}
            <Grid container spacing={2}>
                <Grid size={{ md: 4, xs: 12 }}>
                    <Card sx={{ borderRadius: 3, height: "100%", boxShadow: 3 }}>
                        <CardHeader title="Most Clicked Page" />
                        <CardContent>
                            {data.highest_page_clicked ? (
                                <Stack spacing={0.5}>
                                    <Typography variant="h6">Page {String(data.highest_page_clicked.page_id)}</Typography>
                                    <Typography variant="body2" sx={{ opacity: 0.7 }}>Clicks</Typography>
                                    <Typography variant="h5" fontWeight={700}>{fmt.int(data.highest_page_clicked.total_clicks)}</Typography>
                                </Stack>
                            ) : (
                                <Typography>No data</Typography>
                            )}
                        </CardContent>
                    </Card>
                </Grid>
                <Grid size={{ md: 4, xs: 12 }}>
                    <Card sx={{ borderRadius: 3, height: "100%", boxShadow: 3 }}>
                        <CardHeader title="Most Time Spent Page" />
                        <CardContent>
                            {data.highest_page_time_spent ? (
                                <Stack spacing={0.5}>
                                    <Typography variant="h6">Page {String(data.highest_page_time_spent.page_id)}</Typography>
                                    <Typography variant="body2" sx={{ opacity: 0.7 }}>Time</Typography>
                                    <Typography variant="h5" fontWeight={700}>{fmt.int(data.highest_page_time_spent.total_time_spent)}s</Typography>
                                </Stack>
                            ) : (
                                <Typography>No data</Typography>
                            )}
                        </CardContent>
                    </Card>
                </Grid>
                <Grid size={{ md: 4, xs: 12 }}>
                    <Card sx={{ borderRadius: 3, height: "100%", boxShadow: 3 }}>
                        <CardHeader title="Top City & Device" />
                        <CardContent>
                            <Stack spacing={1}>
                                <Stack direction="row" spacing={1} alignItems="center">
                                    <LocationOnOutlinedIcon />
                                    <Typography>{data.most_city_sending_request_from ?? "—"}</Typography>
                                </Stack>
                                {data.attendes_table[0] && (
                                    <Stack direction="row" spacing={1} alignItems="center">
                                        <DevicesOutlinedIcon />
                                        <Typography>{data.attendes_table[0].device_type ?? "—"}</Typography>
                                    </Stack>
                                )}
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
            {/* Extra Highlights for Time */}
            <Box sx={{ my: 3 }}>
                <Divider />
            </Box>

            <Grid container spacing={2}>
                <Grid size={{ md: 6, xs: 12 }}>
                    <Card sx={{ borderRadius: 3, height: "100%", boxShadow: 3 }}>
                        <CardHeader title="Least Time Spent" />
                        <CardContent>
                            {data.less_time_spent ? (
                                <Stack spacing={0.5}>
                                    <Typography variant="body2" sx={{ opacity: 0.7 }}>City</Typography>
                                    <Typography variant="h6">{data.less_time_spent.city ?? "—"}</Typography>
                                    <Typography variant="body2" sx={{ opacity: 0.7 }}>Time</Typography>
                                    <Typography variant="h5" fontWeight={700}>{fmt.int(data.less_time_spent.total_time_spent)}s</Typography>
                                </Stack>
                            ) : (
                                <Typography>No data</Typography>
                            )}
                        </CardContent>
                    </Card>
                </Grid>
                <Grid size={{ md: 6, xs: 12 }} >
                    <Card sx={{ borderRadius: 3, height: "100%", boxShadow: 3 }}>
                        <CardHeader title="Highest Time Spent" />
                        <CardContent>
                            {data.highest_time_spent ? (
                                <Stack spacing={0.5}>
                                    <Typography variant="body2" sx={{ opacity: 0.7 }}>City</Typography>
                                    <Typography variant="h6">{data.highest_time_spent.city ?? "—"}</Typography>
                                    <Typography variant="body2" sx={{ opacity: 0.7 }}>Time</Typography>
                                    <Typography variant="h5" fontWeight={700}>{fmt.int(data.highest_time_spent.total_time_spent)}s</Typography>
                                </Stack>
                            ) : (
                                <Typography>No data</Typography>
                            )}
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* More Analytics Section */}
            <Box sx={{ my: 3 }}>
                <Divider />
            </Box>

            <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
                <CardHeader title="More Analytics" subheader="View detailed reports" />
                <CardContent>
                    <Stack direction="row" spacing={2} flexWrap="wrap">
                        {["Time Analytics", "Click Analytics", "Result Analytics"].map((label) => (
                            <Chip
                                key={label}
                                label={label}
                                clickable
                                color="primary"
                                onClick={() => fetchAnalytics(label)}
                            />
                        ))}
                    </Stack>
                    {analyticsTable && (
                        <Box sx={{ mt: 2 }}>
                            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            {Object.keys(analyticsTable[0] || {}).map((col) => (
                                                <TableCell key={col}>{col}</TableCell>
                                            ))}
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {analyticsTable.map((row, i) => (
                                            <TableRow key={i}>
                                                {Object.values(row).map((val, j) => (
                                                    <TableCell key={j}>{String(val)}</TableCell>
                                                ))}
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>
                    )}
                </CardContent>
            </Card>

        </Box>
    );
}
