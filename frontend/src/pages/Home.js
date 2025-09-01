import React from 'react';
import { Typography, Box } from '@mui/material';

function Home() {
  return (
    <Box sx={{ my: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Welcome to Delhi HealthTech Solution
      </Typography>
      <Typography variant="body1">
        Your comprehensive platform for real-time hospital management and city-wide health integration.
      </Typography>
    </Box>
  );
}

export default Home;
