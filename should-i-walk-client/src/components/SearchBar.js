import React, { useState, useCallback } from 'react';
import { TextField, List, ListItem, ListItemText, Paper, Box, CircularProgress } from '@mui/material';
import { weatherApi } from '../services/api';

export default function SearchBar({ onSelect }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const search = useCallback(async (value) => {
    setQuery(value);
    if (value.length < 2) {
      setResults([]);
      setShowResults(false);
      return;
    }

    setLoading(true);
    try {
      const { data } = await weatherApi.geocode(value);
      setResults(data);
      setShowResults(true);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSelect = (result) => {
    setQuery(result.name);
    setShowResults(false);
    onSelect(result);
  };

  return (
    <Box sx={{ position: 'relative' }}>
      <TextField
        fullWidth
        size="small"
        placeholder="Search city or place..."
        value={query}
        onChange={(e) => search(e.target.value)}
        onFocus={() => results.length > 0 && setShowResults(true)}
        InputProps={{
          startAdornment: loading ? <CircularProgress size={20} sx={{ mr: 1 }} /> : null,
        }}
        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
      />
      {showResults && results.length > 0 && (
        <Paper sx={{ position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 10, mt: 0.5, maxHeight: 240, overflow: 'auto' }}>
          <List dense>
            {results.map((r, i) => (
              <ListItem key={i} button onClick={() => handleSelect(r)}>
                <ListItemText
                  primary={r.name}
                  secondary={[r.state, r.country].filter(Boolean).join(', ')}
                />
              </ListItem>
            ))}
          </List>
        </Paper>
      )}
    </Box>
  );
}
