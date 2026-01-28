import React, { useEffect, useState } from "react";
import ProjectsOverviewPage, { ProjectsOverview } from "../components/ProjectsView";
import { api } from "../Constant/api";
import { Box } from "@mui/material";

export const AnalyticsComp = () => {
  const [data, setData] = useState<ProjectsOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch your project analytics from backend
    fetch(api+"ana-projects")
      .then((res) => res.json())
      .then((json) => {
        console.log(json);
        setData(json.data); // json.data must match AnalyticsPayload structure
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div>Loading...</div>;
  if (!data) return <div>No analytics found</div>;

  return <Box mt={10}>
    <ProjectsOverviewPage data={data} />
  </Box>;
};
