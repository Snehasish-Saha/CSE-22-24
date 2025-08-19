import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Container,
} from '@mui/material';
import {
  Link as LinkIcon,
  Analytics,
} from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router-dom';

const Navigation: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleNavigation = (path: string) => {
    navigate(path);
  };

  return (
    <AppBar 
      position="static" 
      elevation={0}
      sx={{ 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        mb: 4
      }}
    >
      <Container maxWidth="lg">
        <Toolbar sx={{ px: 0 }}>
          <Box display="flex" alignItems="center" flexGrow={1}>
            <LinkIcon sx={{ mr: 2, fontSize: 28 }} />
            <Typography 
              variant="h5" 
              component="div" 
              fontWeight="bold"
              sx={{ cursor: 'pointer' }}
              onClick={() => handleNavigation('/')}
            >
              Link Crafter
            </Typography>
          </Box>
          
          <Box display="flex" gap={2}>
            <Button
              color="inherit"
              startIcon={<LinkIcon />}
              onClick={() => handleNavigation('/')}
              sx={{
                fontWeight: location.pathname === '/' ? 'bold' : 'normal',
                backgroundColor: location.pathname === '/' ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                },
              }}
            >
              URL Shortener
            </Button>
            
            <Button
              color="inherit"
              startIcon={<Analytics />}
              onClick={() => handleNavigation('/statistics')}
              sx={{
                fontWeight: location.pathname === '/statistics' ? 'bold' : 'normal',
                backgroundColor: location.pathname === '/statistics' ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                },
              }}
            >
              Statistics
            </Button>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Navigation;