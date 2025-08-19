import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  CircularProgress,
  Box,
  Button,
  Alert,
} from '@mui/material';
import {
  Error as ErrorIcon,
  Launch,
  Home,
} from '@mui/icons-material';
import { urlService } from '../services/urlService';
import { loggerMiddleware } from '../services/logger';

const RedirectHandler: React.FC = () => {
  const { shortCode } = useParams<{ shortCode: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [redirectUrl, setRedirectUrl] = useState<string>('');

  useEffect(() => {
    if (!shortCode) {
      setError('Invalid short URL');
      setLoading(false);
      return;
    }

    handleRedirect();
  }, [shortCode]);

  const handleRedirect = async () => {
    try {
      const referrer = document.referrer || '';
      const result = urlService.accessUrl(shortCode!, referrer);

      if (result.success && result.url) {
        setRedirectUrl(result.url);
        // Redirect after a short delay to show loading state
        setTimeout(() => {
          window.location.href = result.url!;
        }, 1500);
      } else {
        setError(result.error || 'Failed to redirect');
      }
    } catch (error) {
      loggerMiddleware.error('URL redirect', error);
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleGoHome = () => {
    navigate('/');
  };

  const handleTryAgain = () => {
    setLoading(true);
    setError('');
    handleRedirect();
  };

  if (loading) {
    return (
      <Container maxWidth="sm" sx={{ py: 8 }}>
        <Paper elevation={2} sx={{ p: 6, textAlign: 'center' }}>
          <CircularProgress size={64} sx={{ mb: 3 }} />
          <Typography variant="h5" gutterBottom>
            Redirecting...
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Please wait while we redirect you to your destination
          </Typography>
          {redirectUrl && (
            <Box mt={3}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Redirecting to:
              </Typography>
              <Typography 
                variant="body1" 
                color="primary" 
                sx={{ 
                  wordBreak: 'break-all',
                  fontSize: '0.9rem' 
                }}
              >
                {redirectUrl}
              </Typography>
            </Box>
          )}
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Paper elevation={2} sx={{ p: 6, textAlign: 'center' }}>
        <ErrorIcon sx={{ fontSize: 64, color: 'error.main', mb: 3 }} />
        
        <Typography variant="h4" gutterBottom color="error">
          Redirect Failed
        </Typography>
        
        <Alert severity="error" sx={{ mb: 3, textAlign: 'left' }}>
          {error}
        </Alert>

        <Typography variant="body1" color="text.secondary" paragraph>
          The short URL you're trying to access might be expired, invalid, or have been removed.
        </Typography>

        <Box display="flex" gap={2} justifyContent="center" flexWrap="wrap">
          <Button
            variant="contained"
            startIcon={<Home />}
            onClick={handleGoHome}
          >
            Go to Home
          </Button>
          
          <Button
            variant="outlined"
            startIcon={<Launch />}
            onClick={handleTryAgain}
          >
            Try Again
          </Button>
        </Box>

        <Box mt={4} p={2} bgcolor="grey.50" borderRadius={2}>
          <Typography variant="body2" color="text.secondary">
            <strong>Short Code:</strong> {shortCode}
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};

export default RedirectHandler;