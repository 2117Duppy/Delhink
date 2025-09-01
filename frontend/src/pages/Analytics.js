import React, { useState, useEffect } from 'react';
import { Typography, Box, Paper, Grid, CircularProgress, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

function Analytics() {
  const { setSnackbar } = useAuth();
  const [opdLoad, setOpdLoad] = useState(null);
  const [bedOccupancy, setBedOccupancy] = useState(null);
  const [inventoryTrends, setInventoryTrends] = useState([]);
  const [admissionTrends, setAdmissionTrends] = useState([]);
  const [loading, setLoading] = useState(true);

  const hospitalId = 'hospital123'; // Placeholder

  useEffect(() => {
    const fetchAnalyticsData = async () => {
      try {
        setLoading(true);

        // Fetch OPD Load
        const opdRes = await axios.get(`http://localhost:3000/api/analytics/opd-load?hospitalId=${hospitalId}`);
        setOpdLoad(opdRes.data.opdLoad);

        // Fetch Bed Occupancy
        const bedRes = await axios.get(`http://localhost:3000/api/analytics/bed-occupancy?hospitalId=${hospitalId}`);
        setBedOccupancy(bedRes.data);

        // Fetch Inventory Usage Trends (simplified)
        const inventoryRes = await axios.get(`http://localhost:3000/api/analytics/inventory-usage-trends?hospitalId=${hospitalId}`);
        setInventoryTrends(inventoryRes.data);

        // Fetch Admission Trends
        const admissionRes = await axios.get(`http://localhost:3000/api/analytics/admission-trends?hospitalId=${hospitalId}`);
        setAdmissionTrends(admissionRes.data);

        setSnackbar({ open: true, message: 'Analytics data loaded successfully!', severity: 'success' });

      } catch (err) {
        console.error('Error fetching analytics data:', err);
        setSnackbar({ open: true, message: 'Failed to load analytics data.', severity: 'error' });
      } finally {
        setLoading(false);
      }
    };

    fetchAnalyticsData();
    const interval = setInterval(fetchAnalyticsData, 15000); // Refresh every 15 seconds
    return () => clearInterval(interval);
  }, [hospitalId, setSnackbar]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <CircularProgress />
        <Typography variant="h6" sx={{ ml: 2 }}>Loading Analytics...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ my: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Analytics & Reporting
      </Typography>

      <Grid container spacing={3}>
        {/* OPD Load */}
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>Current OPD Load</Typography>
            <Typography variant="h3" color="primary">{opdLoad !== null ? opdLoad : 'N/A'}</Typography>
            <Typography variant="body2">Patients currently in OPD queue (waiting/in-progress)</Typography>
          </Paper>
        </Grid>

        {/* Bed Occupancy */}
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>Bed Occupancy Rate</Typography>
            <Typography variant="h3" color="primary">{bedOccupancy ? `${bedOccupancy.occupancyRate}%` : 'N/A'}</Typography>
            <Typography variant="body2">{bedOccupancy ? `(${bedOccupancy.occupiedBeds} occupied out of ${bedOccupancy.totalBeds} total beds)` : ''}</Typography>
          </Paper>
        </Grid>

        {/* Inventory Usage Trends (Simplified) */}
        <Grid item xs={12}>
          <Paper elevation={3} sx={{ p: 3, mt: 3 }}>
            <Typography variant="h5" gutterBottom>Inventory Usage Trends (Current Stock)</Typography>
            {inventoryTrends.length === 0 ? (
              <Typography>No inventory data available.</Typography>
            ) : (
              <Grid container spacing={2}>
                {inventoryTrends.map((item) => (
                  <Grid item xs={12} sm={6} md={4} key={item._id}>
                    <Paper sx={{ p: 2, border: '1px solid #eee' }}>
                      <Typography variant="subtitle1">{item.itemName}</Typography>
                      <Typography variant="body2">Type: {item.itemType}</Typography>
                      <Typography variant="body2">Quantity: {item.quantity} {item.unit}</Typography>
                    </Paper>
                  </Grid>
                ))
              }
              </Grid>
            )}
          </Paper>
        </Grid>

        {/* Admission Trends */}
        <Grid item xs={12}>
          <Paper elevation={3} sx={{ p: 3, mt: 3 }}>
            <Typography variant="h5" gutterBottom>Patient Admission Trends (Daily)</Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Date</TableCell>
                    <TableCell>Admissions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {admissionTrends.length === 0 ? (
                    <TableRow><TableCell colSpan={2}>No admission data available.</TableCell></TableRow>
                  ) : (
                    admissionTrends.map((trend, index) => (
                      <TableRow key={index}>
                        <TableCell>{new Date(trend.admission_day).toLocaleDateString()}</TableCell>
                        <TableCell>{trend.daily_admissions}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

export default Analytics;