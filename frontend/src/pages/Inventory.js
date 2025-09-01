import React, { useState, useEffect } from 'react';
import { Typography, Box, TextField, Button, Paper, Grid, MenuItem, Select, InputLabel, FormControl, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, CircularProgress } from '@mui/material';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

function Inventory() {
  const { setSnackbar } = useAuth();
  const [hospitalId, setHospitalId] = useState('hospital123'); // Placeholder
  const [itemName, setItemName] = useState('');
  const [itemType, setItemType] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [supplier, setSupplier] = useState('');
  const [inventoryList, setInventoryList] = useState([]);
  const [selectedItemId, setSelectedItemId] = useState('');
  const [quantityChange, setQuantityChange] = useState('');
  const [expiringItems, setExpiringItems] = useState([]);
  const [loading, setLoading] = useState(false);

  // Validation states for Add Item
  const [addItemNameError, setAddItemNameError] = useState(false);
  const [addItemTypeError, setAddItemTypeError] = useState(false);
  const [addItemQuantityError, setAddItemQuantityError] = useState(false);
  const [addItemUnitError, setAddItemUnitError] = useState(false);

  // Validation states for Update Quantity
  const [updateQuantityItemIdError, setUpdateQuantityItemIdError] = useState(false);
  const [updateQuantityChangeError, setUpdateQuantityChangeError] = useState(false);

  const itemTypes = ['medicine', 'consumable', 'medical_device'];

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:3000/api/inventory?hospitalId=${hospitalId}`);
      setInventoryList(response.data);
    } catch (error) {
      console.error('Error fetching inventory:', error);
      setSnackbar({ open: true, message: 'Failed to fetch inventory.', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const fetchExpiringItems = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:3000/api/inventory/expiring?hospitalId=${hospitalId}`);
      setExpiringItems(response.data);
    } catch (error) {
      console.error('Error fetching expiring items:', error);
      setSnackbar({ open: true, message: 'Failed to fetch expiring items.', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
    fetchExpiringItems();
    const inventoryInterval = setInterval(fetchInventory, 10000); // Refresh every 10 seconds
    const expiringInterval = setInterval(fetchExpiringItems, 60000); // Refresh every minute
    return () => {
      clearInterval(inventoryInterval);
      clearInterval(expiringInterval);
    };
  }, [hospitalId]);

  const handleAddItem = async () => {
    // Client-side validation
    let isValid = true;
    if (!itemName.trim()) { setAddItemNameError(true); isValid = false; } else { setAddItemNameError(false); }
    if (!itemType) { setAddItemTypeError(true); isValid = false; } else { setAddItemTypeError(false); }
    if (!quantity || parseInt(quantity) <= 0) { setAddItemQuantityError(true); isValid = false; } else { setAddItemQuantityError(false); }
    if (!unit.trim()) { setAddItemUnitError(true); isValid = false; } else { setAddItemUnitError(false); }

    if (!isValid) {
      setSnackbar({ open: true, message: 'Please fill in all required fields correctly for adding item.', severity: 'warning' });
      return;
    }

    try {
      setLoading(true);
      await axios.post('http://localhost:3000/api/inventory/add', {
        hospitalId,
        itemName,
        itemType,
        quantity: parseInt(quantity),
        unit,
        expiryDate: expiryDate || null,
        supplier,
      });
      setSnackbar({ open: true, message: 'Item added successfully!', severity: 'success' });
      setItemName('');
      setItemType('');
      setQuantity('');
      setUnit('');
      setExpiryDate('');
      setSupplier('');
      fetchInventory();
    } catch (error) {
      console.error('Error adding item:', error);
      setSnackbar({ open: true, message: 'Failed to add item.', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateQuantity = async () => {
    // Client-side validation
    let isValid = true;
    if (!selectedItemId) { setUpdateQuantityItemIdError(true); isValid = false; } else { setUpdateQuantityItemIdError(false); }
    if (!quantityChange || isNaN(parseInt(quantityChange))) { setUpdateQuantityChangeError(true); isValid = false; } else { setUpdateQuantityChangeError(false); }

    if (!isValid) {
      setSnackbar({ open: true, message: 'Please select an item and enter a valid quantity change.', severity: 'warning' });
      return;
    }

    try {
      setLoading(true);
      await axios.put('http://localhost:3000/api/inventory/update-quantity', {
        id: selectedItemId,
        quantityChange: parseInt(quantityChange),
      });
      setSnackbar({ open: true, message: 'Quantity updated successfully!', severity: 'success' });
      setSelectedItemId('');
      setQuantityChange('');
      fetchInventory();
      fetchExpiringItems();
    } catch (error) {
      console.error('Error updating quantity:', error);
      setSnackbar({ open: true, message: error.response?.data?.msg || 'Failed to update quantity.', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ my: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Medicine & Inventory Management
      </Typography>

      <Grid container spacing={3}>
        {/* Add Item Section */}
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>Add New Inventory Item</Typography>
            <TextField
              label="Item Name"
              fullWidth
              margin="normal"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              error={addItemNameError}
              helperText={addItemNameError ? 'Item Name is required' : ''}
            />
            <FormControl fullWidth margin="normal" error={addItemTypeError}>
              <InputLabel>Item Type</InputLabel>
              <Select
                value={itemType}
                label="Item Type"
                onChange={(e) => setItemType(e.target.value)}
              >
                {itemTypes.map((type) => (
                  <MenuItem key={type} value={type}>{type}</MenuItem>
                ))}
              </Select>
              {addItemTypeError && <Typography variant="caption" color="error">Item Type is required</Typography>}
            </FormControl>
            <TextField
              label="Quantity"
              fullWidth
              margin="normal"
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              error={addItemQuantityError}
              helperText={addItemQuantityError ? 'Quantity must be a positive number' : ''}
            />
            <TextField
              label="Unit (e.g., pcs, ml, mg)"
              fullWidth
              margin="normal"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              error={addItemUnitError}
              helperText={addItemUnitError ? 'Unit is required' : ''}
            />
            <TextField
              label="Expiry Date (YYYY-MM-DD)"
              fullWidth
              margin="normal"
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              InputLabelProps={{
                shrink: true,
              }}
            />
            <TextField
              label="Supplier"
              fullWidth
              margin="normal"
              value={supplier}
              onChange={(e) => setSupplier(e.target.value)}
            />
            <Button variant="contained" color="primary" onClick={handleAddItem} sx={{ mt: 2 }} disabled={loading}>
              {loading ? <CircularProgress size={24} /> : 'Add Item'}
            </Button>
          </Paper>
        </Grid>

        {/* Update Quantity Section */}
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>Update Item Quantity</Typography>
            <FormControl fullWidth margin="normal" error={updateQuantityItemIdError}>
              <InputLabel>Select Item</InputLabel>
              <Select
                value={selectedItemId}
                label="Select Item"
                onChange={(e) => setSelectedItemId(e.target.value)}
              >
                {inventoryList.map((item) => (
                  <MenuItem key={item._id} value={item._id}>{item.itemName} ({item.quantity} {item.unit})</MenuItem>
                ))}
              </Select>
              {updateQuantityItemIdError && <Typography variant="caption" color="error">Please select an item</Typography>}
            </FormControl>
            <TextField
              label="Quantity Change (e.g., -5 for dispense, 10 for receive)"
              fullWidth
              margin="normal"
              type="number"
              value={quantityChange}
              onChange={(e) => setQuantityChange(e.target.value)}
              error={updateQuantityChangeError}
              helperText={updateQuantityChangeError ? 'Quantity change is required and must be a number' : ''}
            />
            <Button variant="contained" color="secondary" onClick={handleUpdateQuantity} sx={{ mt: 2 }} disabled={loading}>
              {loading ? <CircularProgress size={24} /> : 'Update Quantity'}
            </Button>
          </Paper>
        </Grid>

        {/* Current Inventory List */}
        <Grid item xs={12}>
          <Paper elevation={3} sx={{ p: 3, mt: 3 }}>
            <Typography variant="h5" gutterBottom>Current Inventory</Typography>
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center' }}><CircularProgress /></Box>
            ) : inventoryList.length === 0 ? (
              <Typography>No inventory items found.</Typography>
            ) : (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Item Name</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell>Quantity</TableCell>
                      <TableCell>Unit</TableCell>
                      <TableCell>Expiry Date</TableCell>
                      <TableCell>Supplier</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {inventoryList.map((item) => (
                      <TableRow key={item._id}>
                        <TableCell>{item.itemName}</TableCell>
                        <TableCell>{item.itemType}</TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell>{item.unit}</TableCell>
                        <TableCell>{item.expiryDate ? new Date(item.expiryDate).toLocaleDateString() : 'N/A'}</TableCell>
                        <TableCell>{item.supplier || 'N/A'}</TableCell>
                      </TableRow>
                    ))
                    }
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </Grid>

        {/* Expiring Items List */}
        <Grid item xs={12}>
          <Paper elevation={3} sx={{ p: 3, mt: 3 }}>
            <Typography variant="h5" gutterBottom>Items Nearing Expiry (within 30 days)</Typography>
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center' }}><CircularProgress /></Box>
            ) : expiringItems.length === 0 ? (
              <Typography>No expiring items found.</Typography>
            ) : (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Item Name</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell>Quantity</TableCell>
                      <TableCell>Expiry Date</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {expiringItems.map((item) => (
                      <TableRow key={item._id} sx={{ backgroundColor: '#fff3e0' }}> {/* Light orange background for expiring items */}
                        <TableCell>{item.itemName}</TableCell>
                        <TableCell>{item.itemType}</TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell>{new Date(item.expiryDate).toLocaleDateString()}</TableCell>
                      </TableRow>
                    ))
                    }
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

export default Inventory;
