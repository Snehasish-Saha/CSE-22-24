import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Stack,
} from '@mui/material';
import {
  Analytics,
  ExpandMore,
  Schedule,
  LocationOn,
  OpenInNew,
  Visibility,
  Link as LinkIcon,
} from '@mui/icons-material';
import { ShortenedURL, ClickData } from '../types/url';
import { urlService } from '../services/urlService';

const Statistics: React.FC = () => {
  const [urls, setUrls] = useState<ShortenedURL[]>([]);

  useEffect(() => {
    loadUrls();
  }, []);

  const loadUrls = () => {
    const storedUrls = urlService.getAllUrls();
    setUrls(storedUrls);
  };

  const totalClicks = urls.reduce((sum, url) => sum + url.clickCount, 0);
  const activeUrls = urls.filter(url => !url.isExpired);
  const expiredUrls = urls.filter(url => url.isExpired);

  const formatDateTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const formatTimeAgo = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) {
      return `${diffDays}d ago`;
    } else if (diffHours > 0) {
      return `${diffHours}h ago`;
    } else if (diffMinutes > 0) {
      return `${diffMinutes}m ago`;
    } else {
      return 'Just now';
    }
  };

  const getShortUrl = (shortCode: string): string => {
    return `${window.location.origin}/${shortCode}`;
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper elevation={0} sx={{ p: 4, mb: 4, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
        <Box textAlign="center" mb={4}>
          <Analytics sx={{ fontSize: 48, color: 'white', mb: 2 }} />
          <Typography variant="h2" component="h1" gutterBottom color="white">
            URL Statistics
          </Typography>
          <Typography variant="h6" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
            Detailed analytics and click tracking for your shortened URLs
          </Typography>
        </Box>

        <Box display="flex" gap={3} flexDirection={{ xs: 'column', sm: 'row' }}>
          <Card elevation={2} sx={{ flex: 1 }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <LinkIcon sx={{ fontSize: 32, color: 'primary.main', mb: 1 }} />
              <Typography variant="h4" color="primary" fontWeight="bold">
                {urls.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total URLs
              </Typography>
            </CardContent>
          </Card>
          
          <Card elevation={2} sx={{ flex: 1 }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Visibility sx={{ fontSize: 32, color: 'success.main', mb: 1 }} />
              <Typography variant="h4" color="success.main" fontWeight="bold">
                {totalClicks}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Clicks
              </Typography>
            </CardContent>
          </Card>
          
          <Card elevation={2} sx={{ flex: 1 }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Schedule sx={{ fontSize: 32, color: 'warning.main', mb: 1 }} />
              <Typography variant="h4" color="warning.main" fontWeight="bold">
                {activeUrls.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Active URLs
              </Typography>
            </CardContent>
          </Card>
        </Box>
      </Paper>

      {urls.length === 0 ? (
        <Paper elevation={1} sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary">
            No URLs have been created yet. Go to the URL Shortener to create your first short URL!
          </Typography>
        </Paper>
      ) : (
        <Stack spacing={3}>
          {urls.map((url) => (
            <Paper key={url.id} elevation={1} sx={{ p: 3 }}>
              <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} gap={3}>
                <Box flexGrow={1}>
                  <Box display="flex" alignItems="center" gap={1} mb={2}>
                    <Typography variant="h6" color="primary" fontWeight="bold">
                      {url.shortCode}
                    </Typography>
                    <Chip
                      label={url.isExpired ? 'Expired' : 'Active'}
                      color={url.isExpired ? 'error' : 'success'}
                      size="small"
                    />
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Short URL:
                  </Typography>
                  <Typography 
                    variant="body1" 
                    color="primary" 
                    sx={{ fontWeight: 500, mb: 2 }}
                  >
                    {getShortUrl(url.shortCode)}
                  </Typography>
                  
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Original URL:
                  </Typography>
                  <Typography 
                    variant="body1" 
                    sx={{ 
                      wordBreak: 'break-all',
                      fontSize: '0.9rem',
                      mb: 2 
                    }}
                  >
                    {url.originalUrl}
                  </Typography>
                </Box>
                
                <Box display="flex" flexDirection="column" gap={2} minWidth="200px">
                  <Card variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="h4" color="primary" fontWeight="bold">
                      {url.clickCount}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Clicks
                    </Typography>
                  </Card>
                  
                  <Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Created: {formatDateTime(url.createdAt)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Expires: {formatDateTime(url.expiresAt)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Validity: {url.validityMinutes} minutes
                    </Typography>
                  </Box>
                </Box>
              </Box>

              {url.clicks.length > 0 && (
                <Box mt={3}>
                  <Accordion>
                    <AccordionSummary expandIcon={<ExpandMore />}>
                      <Typography variant="h6">
                        Click Details ({url.clicks.length} clicks)
                      </Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      <TableContainer>
                        <Table size="small">
                          <TableHead>
                            <TableRow>
                              <TableCell>Timestamp</TableCell>
                              <TableCell>Time Ago</TableCell>
                              <TableCell>Referrer</TableCell>
                              <TableCell>Location</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {url.clicks.slice().reverse().map((click: ClickData, index) => (
                              <TableRow key={click.id}>
                                <TableCell>
                                  <Typography variant="body2">
                                    {formatDateTime(click.timestamp)}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Chip
                                    label={formatTimeAgo(click.timestamp)}
                                    size="small"
                                    variant="outlined"
                                  />
                                </TableCell>
                                <TableCell>
                                  <Box display="flex" alignItems="center" gap={1}>
                                    {click.referrer === 'Direct' ? (
                                      <Typography variant="body2">
                                        Direct
                                      </Typography>
                                    ) : (
                                      <>
                                        <OpenInNew fontSize="small" color="action" />
                                        <Typography variant="body2">
                                          {click.referrer}
                                        </Typography>
                                      </>
                                    )}
                                  </Box>
                                </TableCell>
                                <TableCell>
                                  <Box display="flex" alignItems="center" gap={1}>
                                    <LocationOn fontSize="small" color="action" />
                                    <Typography variant="body2">
                                      {click.location}
                                    </Typography>
                                  </Box>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </AccordionDetails>
                  </Accordion>
                </Box>
              )}
            </Paper>
          ))}
        </Stack>
      )}
    </Container>
  );
};

export default Statistics;