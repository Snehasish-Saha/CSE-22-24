import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Alert,
  Card,
  CardContent,
  Chip,
  IconButton,
  Tooltip,
  Stack,
} from '@mui/material';
import {
  ContentCopy,
  Delete,
  Link as LinkIcon,
  Timer,
  Visibility,
} from '@mui/icons-material';
import { URLFormData, ShortenedURL } from '../types/url';
import { urlService } from '../services/urlService';
import { loggerMiddleware } from '../services/logger';

const URLShortener: React.FC = () => {
  const [urls, setUrls] = useState<ShortenedURL[]>([]);
  const [formData, setFormData] = useState<URLFormData>({
    originalUrl: '',
    validityMinutes: 30,
    customShortCode: '',
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    loadUrls();
  }, []);

  const loadUrls = () => {
    const storedUrls = urlService.getAllUrls();
    setUrls(storedUrls);
  };

  const handleInputChange = (field: keyof URLFormData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear specific field error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    setSuccessMessage('');

    try {
      const result = urlService.shortenUrl(formData);
      
      if (result.success && result.data) {
        setSuccessMessage(`URL successfully shortened! Short code: ${result.data.shortCode}`);
        setFormData({
          originalUrl: '',
          validityMinutes: 30,
          customShortCode: '',
        });
        loadUrls();
      } else {
        setErrors({ general: result.error || 'Failed to shorten URL' });
      }
    } catch (error) {
      loggerMiddleware.error('URL shortening', error);
      setErrors({ general: 'An unexpected error occurred' });
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (shortUrl: string) => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setSuccessMessage('URL copied to clipboard!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      loggerMiddleware.error('Clipboard copy', error);
    }
  };

  const handleDelete = (id: string) => {
    if (urlService.deleteUrl(id)) {
      loadUrls();
      setSuccessMessage('URL deleted successfully');
      setTimeout(() => setSuccessMessage(''), 3000);
    }
  };

  const formatExpiryTime = (expiresAt: string): string => {
    const expiryDate = new Date(expiresAt);
    const now = new Date();
    const diffMs = expiryDate.getTime() - now.getTime();
    
    if (diffMs <= 0) {
      return 'Expired';
    }
    
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffDays > 0) {
      return `Expires in ${diffDays}d ${diffHours % 24}h`;
    } else if (diffHours > 0) {
      return `Expires in ${diffHours}h ${diffMinutes % 60}m`;
    } else {
      return `Expires in ${diffMinutes}m`;
    }
  };

  const getShortUrl = (shortCode: string): string => {
    return `${window.location.origin}/${shortCode}`;
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper elevation={0} sx={{ p: 4, mb: 4, background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' }}>
        <Box textAlign="center" mb={4}>
          <LinkIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
          <Typography variant="h2" component="h1" gutterBottom color="primary">
            URL Shortener
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Transform long URLs into short, manageable links with tracking capabilities
          </Typography>
        </Box>

        {successMessage && (
          <Alert severity="success" sx={{ mb: 3 }}>
            {successMessage}
          </Alert>
        )}

        {errors.general && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {errors.general}
          </Alert>
        )}

        <Card elevation={2}>
          <CardContent>
            <Typography variant="h5" gutterBottom color="primary">
              Create Short URL ({urls.length}/5)
            </Typography>
            
            <Box component="form" onSubmit={handleSubmit}>
              <Stack spacing={3}>
                <TextField
                  fullWidth
                  label="Original URL"
                  value={formData.originalUrl}
                  onChange={(e) => handleInputChange('originalUrl', e.target.value)}
                  error={!!errors.originalUrl}
                  helperText={errors.originalUrl || 'Enter the URL you want to shorten (must include http:// or https://)'}
                  placeholder="https://example.com/very-long-url"
                  required
                />
                
                <Box display="flex" gap={2} flexDirection={{ xs: 'column', sm: 'row' }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Validity (minutes)"
                    value={formData.validityMinutes}
                    onChange={(e) => handleInputChange('validityMinutes', parseInt(e.target.value) || 30)}
                    error={!!errors.validityMinutes}
                    helperText={errors.validityMinutes || 'How long should this URL be valid? (1-10080 minutes)'}
                    inputProps={{ min: 1, max: 10080 }}
                  />
                  
                  <TextField
                    fullWidth
                    label="Custom Short Code (Optional)"
                    value={formData.customShortCode}
                    onChange={(e) => handleInputChange('customShortCode', e.target.value)}
                    error={!!errors.customShortCode}
                    helperText={errors.customShortCode || 'Custom alphanumeric code (3-20 characters)'}
                    placeholder="mylink123"
                  />
                </Box>
                
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  disabled={loading || urls.length >= 5}
                  startIcon={<LinkIcon />}
                >
                  {loading ? 'Shortening...' : 'Shorten URL'}
                </Button>
              </Stack>
            </Box>
          </CardContent>
        </Card>
      </Paper>

      {urls.length > 0 && (
        <Paper elevation={0} sx={{ p: 4 }}>
          <Typography variant="h4" gutterBottom color="primary">
            Your Shortened URLs
          </Typography>
          
          <Stack spacing={3}>
            {urls.map((url) => (
              <Card key={url.id} elevation={1} sx={{ 
                border: url.isExpired ? '1px solid #f44336' : '1px solid #e3f2fd',
                opacity: url.isExpired ? 0.7 : 1 
              }}>
                <CardContent>
                  <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} gap={2}>
                    <Box flexGrow={1}>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Original URL:
                      </Typography>
                      <Typography 
                        variant="body1" 
                        sx={{ 
                          wordBreak: 'break-all',
                          mb: 1,
                          fontSize: '0.9rem' 
                        }}
                      >
                        {url.originalUrl}
                      </Typography>
                      
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Short URL:
                      </Typography>
                      <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
                        <Typography 
                          variant="body1" 
                          color="primary" 
                          sx={{ fontWeight: 500 }}
                        >
                          {getShortUrl(url.shortCode)}
                        </Typography>
                        <Tooltip title="Copy to clipboard">
                          <IconButton 
                            size="small" 
                            onClick={() => handleCopy(getShortUrl(url.shortCode))}
                            color="primary"
                          >
                            <ContentCopy fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </Box>
                    
                    <Box 
                      display="flex" 
                      flexDirection="column" 
                      alignItems={{ xs: 'flex-start', md: 'flex-end' }}
                      gap={2}
                      minWidth="200px"
                    >
                      <Box display="flex" gap={1} flexWrap="wrap" justifyContent={{ xs: 'flex-start', md: 'flex-end' }}>
                        <Chip
                          icon={<Timer />}
                          label={formatExpiryTime(url.expiresAt)}
                          color={url.isExpired ? 'error' : 'success'}
                          size="small"
                        />
                        <Chip
                          icon={<Visibility />}
                          label={`${url.clickCount} clicks`}
                          color="primary"
                          size="small"
                        />
                      </Box>
                      
                      <Typography variant="caption" color="text.secondary">
                        Created: {new Date(url.createdAt).toLocaleDateString()}
                      </Typography>
                      
                      <Tooltip title="Delete URL">
                        <IconButton 
                          size="small" 
                          onClick={() => handleDelete(url.id)}
                          color="error"
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Stack>
        </Paper>
      )}
    </Container>
  );
};

export default URLShortener;