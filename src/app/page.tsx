
import {  Typography, AppBar, Toolbar } from '@mui/material';
import React from 'react';
import VideoDataBuilder from './components/VideoDataBuilder';
import DrawerAppBar from './components/appbar';

export default function Home() {
  return (
    <React.Fragment >
      <DrawerAppBar />
      {/* <AppBar position="fixed" sx={{ backgroundColor: '#4cd3ff' }}>
        <Toolbar>
          <Typography
            sx={{
              fontFamily: 'Unna',
              textAlign: 'center',
              padding: '20px 40px',
              fontSize: '35px',
              fontWeight: 'bold',
              color: 'white',
              width: '100%',
            }}
          >
            MedInteract CMS
          </Typography>
        </Toolbar>
      </AppBar> */}
 
      {/* <Toolbar /> */}
       {/* Add this to avoid AppBar overlapping content */}

    
    </React.Fragment>
  );
}

