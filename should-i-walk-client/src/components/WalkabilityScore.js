import React from 'react';
import { Box, Typography } from '@mui/material';

export default function WalkabilityScore({ score, description, color, factors }) {
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (score / 100) * circumference;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 2 }}>
      <Box sx={{ position: 'relative', width: 140, height: 140 }}>
        <svg width="140" height="140" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" fill="none" stroke="#e0e0e0" strokeWidth="8" />
          <circle
            cx="60" cy="60" r="54"
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform="rotate(-90 60 60)"
            style={{ transition: 'stroke-dashoffset 1s ease, stroke 0.5s ease' }}
          />
        </svg>
        <Box sx={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
        }}>
          <Typography variant="h3" sx={{ fontWeight: 700, color: color, lineHeight: 1 }}>
            {score}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>Walk Score</Typography>
        </Box>
      </Box>
      <Typography variant="h6" sx={{ mt: 1, fontWeight: 600, color: color }}>
        {description}
      </Typography>
      {factors && factors.length > 0 && (
        <Box sx={{ mt: 1, px: 2 }}>
          {factors.map((f, i) => (
            <Typography key={i} variant="body2" sx={{ color: 'text.secondary', textAlign: 'center' }}>
              {f}
            </Typography>
          ))}
        </Box>
      )}
    </Box>
  );
}
