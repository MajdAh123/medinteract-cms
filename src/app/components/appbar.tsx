'use client';

import * as React from 'react';
import {
  AppBar,
  Box,
  CssBaseline,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Toolbar,
  Typography,
  Button,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import HomeIcon from '@mui/icons-material/Home';
import EditIcon from '@mui/icons-material/Edit';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import Image from 'next/image';

import { HomeComp } from '../home/home';
import { EditComp } from '../edit/edit';
import { AnalyticsComp } from '../analytics/analytics';

interface Props {
  window?: () => Window;
}

const drawerWidth = 240;

const NAV = [
  { label: 'Create Interaction', icon: <HomeIcon fontSize="small" /> },
  { label: 'Import & Edit',      icon: <EditIcon fontSize="small" /> },
  { label: 'Analytics',          icon: <AnalyticsIcon fontSize="small" /> },
];

const VIEWS = [HomeComp, EditComp, AnalyticsComp];

export default function DrawerAppBar(props: Props) {
  const { window } = props;
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [viewIndex, setViewIndex] = React.useState(0);

  const handleDrawerToggle = () => setMobileOpen((prev) => !prev);

  const handleNavClick = (index: number) => {
    setViewIndex(index);
    setMobileOpen(false); // close on mobile
  };

  const ActiveView = VIEWS[viewIndex];

  const drawer = (
    <Box sx={{ textAlign: 'center' }}>
      <Box sx={{ mx: 'auto', py: 2 }}>
        <Image src="images/logo.webp" width={180} height={80} alt="logo" />
      </Box>
      <Divider />
      <List>
        {NAV.map((item, idx) => {
          const active = idx === viewIndex;
          return (
            <ListItem key={item.label} disablePadding>
              <ListItemButton
                selected={active}
                onClick={() => handleNavClick(idx)}
                sx={{
                  textAlign: 'left',
                  '&.Mui-selected': { bgcolor: 'action.selected' },
                }}
              >
                {item.icon}
                <ListItemText
                  primary={item.label}
                  sx={{ ml: 1 }}
                  primaryTypographyProps={{ fontSize: 14, fontWeight: active ? 600 : 400 }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </Box>
  );

  const container = window ? () => window().document.body : undefined;

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <CssBaseline />

      <AppBar component="nav" elevation={0} sx={{ backgroundColor: '#fff', color: 'text.primary', borderBottom: '1px solid #eee' }}>
        <Toolbar>
          <IconButton
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' }, color: 'inherit' }}
          >
            <MenuIcon />
          </IconButton>

          <Box sx={{ flexGrow: 1, display: { xs: 'none', sm: 'block' } }}>
            <Image src="images/logo.webp" width={200} height={80} alt="logo" />
          </Box>

          {/* Desktop nav */}
          <Box sx={{ display: { xs: 'none', sm: 'flex' }, gap: 1 }}>
            {NAV.map((item, idx) => {
              const active = idx === viewIndex;
              return (
                <Button
                  key={item.label}
                  onClick={() => handleNavClick(idx)}
                  startIcon={item.icon}
                  sx={{
                    color: active ? 'primary.main' : 'text.primary',
                    fontSize: 12,
                    fontWeight: active ? 700 : 500,
                    textTransform: 'none',
                    '&:hover': { textDecoration: 'underline' },
                  }}
                >
                  {item.label}
                </Button>
              );
            })}
          </Box>
        </Toolbar>
      </AppBar>

      {/* Mobile drawer */}
      <Box component="nav" aria-label="main navigation">
        <Drawer
          container={container}
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>
      </Box>

      {/* App bar spacer */}
      {/* <Toolbar /> */}

      {/* Main content */}
      <Box component="main" sx={{ flexGrow: 1, p: 2, width: '100%', }}>
        {/* Render the active view */}
        <ActiveView />
      </Box>
    </Box>
  );
}
