import React, { useState, useEffect } from 'react';
import {
  List, ListItem, ListItemText, ListItemIcon, IconButton,
  Typography, Box, Paper, Dialog, DialogTitle, DialogContent,
  DialogActions, Button, TextField, Snackbar, Alert
} from '@mui/material';
import { Star, StarBorder, Delete, MyLocation, Add } from '@mui/icons-material';
import { locationApi } from '../services/api';

export default function SavedLocations({ onSelect }) {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newLat, setNewLat] = useState('');
  const [newLng, setNewLng] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, msg: '', severity: 'success' });

  useEffect(() => {
    loadLocations();
  }, []);

  const loadLocations = async () => {
    try {
      const { data } = await locationApi.getAll();
      setLocations(data);
    } catch {
      setSnackbar({ open: true, msg: 'Failed to load locations', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    if (!newName || !newLat || !newLng) return;
    try {
      await locationApi.create({
        name: newName,
        latitude: parseFloat(newLat),
        longitude: parseFloat(newLng),
      });
      setAddOpen(false);
      setNewName('');
      setNewLat('');
      setNewLng('');
      loadLocations();
      setSnackbar({ open: true, msg: 'Location added', severity: 'success' });
    } catch {
      setSnackbar({ open: true, msg: 'Failed to add location', severity: 'error' });
    }
  };

  const handleDelete = async (id) => {
    try {
      await locationApi.delete(id);
      loadLocations();
      setSnackbar({ open: true, msg: 'Location removed', severity: 'success' });
    } catch {
      setSnackbar({ open: true, msg: 'Failed to delete', severity: 'error' });
    }
  };

  const handleToggleFavorite = async (id) => {
    try {
      await locationApi.toggleFavorite(id);
      loadLocations();
    } catch {
      setSnackbar({ open: true, msg: 'Failed to update', severity: 'error' });
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>Saved Locations</Typography>
        <IconButton onClick={() => setAddOpen(true)} color="primary">
          <Add />
        </IconButton>
      </Box>

      {loading ? (
        <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center', py: 2 }}>
          Loading...
        </Typography>
      ) : locations.length === 0 ? (
        <Paper sx={{ p: 3, textAlign: 'center', borderRadius: 3 }}>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            No saved locations yet. Add one with the + button.
          </Typography>
        </Paper>
      ) : (
        <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <List dense>
            {locations.map((loc) => (
              <ListItem
                key={loc.id}
                button
                onClick={() => onSelect({ name: loc.name, latitude: loc.latitude, longitude: loc.longitude })}
                secondaryAction={
                  <Box>
                    <IconButton size="small" onClick={(e) => { e.stopPropagation(); handleToggleFavorite(loc.id); }}>
                      {loc.isFavorite ? <Star fontSize="small" color="warning" /> : <StarBorder fontSize="small" />}
                    </IconButton>
                    <IconButton size="small" onClick={(e) => { e.stopPropagation(); handleDelete(loc.id); }}>
                      <Delete fontSize="small" />
                    </IconButton>
                  </Box>
                }
              >
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <MyLocation fontSize="small" />
                </ListItemIcon>
                <ListItemText primary={loc.name} secondary={`${loc.latitude.toFixed(4)}, ${loc.longitude.toFixed(4)}`} />
              </ListItem>
            ))}
          </List>
        </Paper>
      )}

      <Dialog open={addOpen} onClose={() => setAddOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Add Location</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '16px !important' }}>
          <TextField label="Name" value={newName} onChange={(e) => setNewName(e.target.value)} fullWidth />
          <TextField label="Latitude" type="number" value={newLat} onChange={(e) => setNewLat(e.target.value)} fullWidth />
          <TextField label="Longitude" type="number" value={newLng} onChange={(e) => setNewLng(e.target.value)} fullWidth />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAdd}>Add</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}
