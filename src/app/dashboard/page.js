'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  AppBar,
  Toolbar,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemButton,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  useTheme,
  useMediaQuery,
  Select,
  FormControl,
  Skeleton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
} from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Settings as SettingsIcon,
  BarChart as BarChartIcon,
  Logout as LogoutIcon,
  CalendarMonth,
} from '@mui/icons-material';
import Link from 'next/link';
import { logout, getCurrentUser } from '@/services/authService';
import { getOverview, getDateRange } from '@/services/analyticsService';

const drawerWidth = 220;

const menuItems = [
  { text: 'Overview', icon: <DashboardIcon />, href: '/dashboard' },
  { text: 'Users', icon: <PeopleIcon />, href: '/users' },
  // { text: 'Analytics', icon: <BarChartIcon />, href: '/analytics' },
  // { text: 'Settings', icon: <SettingsIcon />, href: '/settings' },
];

const dateRangeOptions = [
  { label: 'Past 7 Days', value: 7 },
  { label: 'Past 30 Days', value: 30 },
  { label: 'Past 90 Days', value: 90 },
  { label: 'This Year', value: 365 },
  { label: 'Custom', value: 'custom' },
];

// Metric Card Component
function MetricCard({ title, value, logoUrl, highlighted = false }) {
  return (
    <Card
      sx={{
        height: '100%',
        borderLeft: highlighted ? '4px solid' : 'none',
        borderColor: highlighted ? 'primary.main' : 'transparent',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        },
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography 
              variant="body2" 
              color="text.secondary" 
              sx={{ mb: 1, fontSize: '0.75rem' }}
            >
              {title}
            </Typography>
            <Typography 
              variant="h4" 
              sx={{ 
                fontWeight: 700,
                color: 'text.primary',
              }}
            >
              {typeof value === 'number' ? value.toLocaleString() : value}
            </Typography>
          </Box>
          {logoUrl && (
            <Box
              component="img"
              src={logoUrl}
              alt=""
              sx={{
                width: 32,
                height: 32,
                opacity: 0.8,
              }}
            />
          )}
        </Box>
      </CardContent>
    </Card>
  );
}

// Section Component for metric groups
function MetricSection({ title, children }) {
  return (
    <Box sx={{ mb: 4 }}>
      <Typography 
        variant="h6" 
        sx={{ 
          fontWeight: 600, 
          mb: 2,
          color: 'text.primary',
        }}
      >
        {title}
      </Typography>
      {children}
    </Box>
  );
}

// Loading skeleton for metrics
function MetricSkeleton() {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: 2.5 }}>
        <Skeleton variant="text" width="60%" height={20} />
        <Skeleton variant="text" width="40%" height={40} sx={{ mt: 1 }} />
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [dateRange, setDateRange] = useState(7);
  const [isCustomDateOpen, setIsCustomDateOpen] = useState(false);
  const [customDateRange, setCustomDateRange] = useState({ from: null, to: null });
  const [metrics, setMetrics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);

  // Get current user
  useEffect(() => {
    const currentUser = getCurrentUser();
    setUser(currentUser);
  }, []);

  // Fetch metrics data
  useEffect(() => {
    const fetchData = async () => {
      // Don't fetch if custom date is selected but not yet set
      if (dateRange === 'custom' && (!customDateRange.from || !customDateRange.to)) {
        return;
      }

      setLoading(true);
      setError('');
      
      try {
        let fromDate, toDate;
        
        if (dateRange === 'custom') {
          fromDate = customDateRange.from.format('YYYY-MM-DD');
          toDate = customDateRange.to.format('YYYY-MM-DD');
        } else {
          const range = getDateRange(dateRange);
          fromDate = range.fromDate;
          toDate = range.toDate;
        }

        const data = await getOverview(fromDate, toDate);
        setMetrics(data);
      } catch (err) {
        console.error('Failed to fetch metrics:', err);
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [dateRange, customDateRange]);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  // Format date for display
  const formatDateRange = () => {
    if (dateRange === 'custom') {
      if (customDateRange.from && customDateRange.to) {
        return `${customDateRange.from.format('DD MMM YYYY')} to ${customDateRange.to.format('DD MMM YYYY')}`;
      }
      return 'Custom Range';
    }
    const { fromDate, toDate } = getDateRange(dateRange);
    const from = new Date(fromDate);
    const to = new Date(toDate);
    const options = { day: 'numeric', month: 'short', year: 'numeric' };
    return `${from.toLocaleDateString('en-US', options)} to ${to.toLocaleDateString('en-US', options)}`;
  };

  const handleDateRangeChange = (e) => {
    const value = e.target.value;
    setDateRange(value);
    if (value === 'custom') {
      setIsCustomDateOpen(true);
    }
  };

  const handleCustomDateSubmit = () => {
    setIsCustomDateOpen(false);
    // Trigger fetch is handled by useEffect on customDateRange/dateRange change
  };

  const drawer = (
    <Box>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          py: 3,
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Typography
          variant="h5"
          sx={{ fontWeight: 700, color: 'primary.main' }}
        >
          Cofounder
        </Typography>
      </Box>
      <List sx={{ px: 2, py: 2 }}>
        {menuItems.map((item) => (
          <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
            <ListItemButton
              component={Link}
              href={item.href}
              selected={item.href === '/dashboard'}
              sx={{
               borderRadius: 0,
                py: 0.5,
                '&:hover': {
                  bgcolor: '#FFB1721A',
                },
                '&.Mui-selected': {
                  bgcolor: '#FFB1721A',
                  '&:hover': {
                    bgcolor: '#FFB1721A',
                  },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: '#192890' }}>{item.icon}</ListItemIcon>
              <ListItemText 
                primary={item.text} 
                primaryTypographyProps={{ 
                  fontSize: '12px', 
                  fontWeight: 600,
                  color: '#192890' 
                }} 
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );

  // Render metrics based on API response structure
  const renderMetrics = () => {
    if (loading) {
      return (
        <>
          <MetricSection title="Loading...">
            <Grid container spacing={2}>
              {[1, 2, 3, 4].map((i) => (
                <Grid item xs={12} sm={6} md={3} key={i}>
                  <MetricSkeleton />
                </Grid>
              ))}
            </Grid>
          </MetricSection>
        </>
      );
    }

    if (error) {
      return (
        <Card sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="error">{error}</Typography>
        </Card>
      );
    }

    return metrics.map((section) => {
      // Special layout for User Funnel Metrics (2 cards side by side on left, 4 small cards 2x2 on right)
      if (section.key === 'user_funnel_metrics' && Array.isArray(section.metrics[0])) {
        const primaryMetrics = section.metrics[0] || []; // First row has 2 main metrics
        const secondaryMetrics = section.metrics[1] || []; // Second row has 4 sub-metrics
        
        return (
          <MetricSection key={section.key} title={section.title}>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: { xs: 'wrap', lg: 'nowrap' } }}>
              {/* Left side - Two tall cards side by side */}
              {primaryMetrics.map((metric, index) => (
                <Card
                  key={metric.key}
                  sx={{
                    flex: { xs: '1 1 100%', sm: '1 1 45%', lg: '0 0 250px' },
                    minHeight: 180,
                    borderLeft: '4px solid',
                    borderColor: index === 0 ? '#245BFF' : '#FFB172',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    },
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
                      {metric.logoUrl && (
                        <Box
                          component="img"
                          src={metric.logoUrl}
                          alt=""
                          sx={{ width: 32, height: 32, opacity: 0.6 }}
                        />
                      )}
                    </Box>
                    <Typography 
                      variant="h3" 
                      sx={{ fontWeight: 700, color: 'text.primary', mb: 1 }}
                    >
                      {typeof metric.value === 'number' ? metric.value.toLocaleString() : metric.value}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                      {metric.title}
                    </Typography>
                  </CardContent>
                </Card>
              ))}
              
              {/* Right side - 2x2 grid of smaller cards */}
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Grid container spacing={2}>
                  {secondaryMetrics.map((metric) => (
                    <Grid item xs={6} key={metric.key}>
                      <Card
                        sx={{
                          height: '100%',
                          minHeight: 85,
                           borderLeft: '4px solid',
                           borderColor:  '#FFB172',
                          transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                          '&:hover': {
                            transform: 'translateY(-2px)',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                          },
                        }}
                      >
                        <CardContent sx={{ p: 2 }}>
                          <Typography 
                            variant="body2" 
                            color="text.secondary" 
                            sx={{ fontSize: '0.7rem', mb: 0.5 }}
                          >
                            {metric.title}
                          </Typography>
                          <Typography variant="h5" sx={{ fontWeight: 700 }}>
                            {typeof metric.value === 'number' ? metric.value.toLocaleString() : metric.value}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            </Box>
          </MetricSection>
        );
      }
      
      // Default layout for other sections (flat array of metrics)
      return (
        <MetricSection key={section.key} title={section.title}>
          <Grid container spacing={2}>
            {(Array.isArray(section.metrics[0]) ? section.metrics.flat() : section.metrics).map((metric) => (
              <Grid 
                item 
                xs={12} 
                sm={6} 
                md={3} 
                key={metric.key}
              >
                <MetricCard
                  title={metric.title}
                  value={metric.value}
                  logoUrl={metric.logoUrl}
                />
              </Grid>
            ))}
          </Grid>
        </MetricSection>
      );
    });
  };

  return (
    <Box sx={{ display: 'flex' }}>
      {/* AppBar */}
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
          bgcolor: 'background.paper',
          color: 'text.primary',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <IconButton
            color="inherit"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          
          <Box sx={{ flexGrow: 1 }} />
          
          {/* User Menu */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="body2" sx={{ display: { xs: 'none', sm: 'block' } }}>
              {user?.name || 'Admin'}
            </Typography>
            <IconButton onClick={handleMenuOpen}>
              <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36 }}>
                {user?.name?.charAt(0) || 'A'}
              </Avatar>
            </IconButton>
          </Box>
          
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          >
            <MenuItem onClick={handleMenuClose}>Profile</MenuItem>
            <MenuItem onClick={handleMenuClose}>My Account</MenuItem>
            <Divider />
            <MenuItem
              onClick={() => {
                handleMenuClose();
                logout();
              }}
            >
              <LogoutIcon fontSize="small" sx={{ mr: 1 }} />
              Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      {/* Sidebar */}
      <Box
        component="nav"
        sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: drawerWidth,
            },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: drawerWidth,
              borderRight: '1px solid',
              borderColor: 'divider',
            },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { md: `calc(100% - ${drawerWidth}px)` },
          mt: 8,
          bgcolor: '#f8f9fa',
          minHeight: '100vh',
        }}
      >
        <Container maxWidth="xl">
          {/* Header with Date Filter */}
          <Box 
            sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              mb: 4,
              flexWrap: 'wrap',
              gap: 2,
            }}
          >
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
              Overview
            </Typography>
            
            <Box sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              border: '1px solid', 
              borderColor: 'divider', 
              borderRadius: 2, 
              bgcolor: 'white',
              height: 42,
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}>
              <Select
                value={dateRange}
                onChange={handleDateRangeChange}
                variant="standard"
                disableUnderline
                displayEmpty
                renderValue={(selected) => {
                  const label = dateRangeOptions.find(opt => opt.value === selected)?.label || selected;
                  return (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CalendarMonth fontSize="small" sx={{ color: '#64748B' }} />
                      <Typography variant="body2" sx={{ color: '#64748B', fontWeight: 500, fontSize: '0.875rem' }}>
                        {label}
                      </Typography>
                    </Box>
                  );
                }}
                sx={{ 
                  minWidth: 160, 
                  height: '100%',
                  px: 2,
                  '& .MuiSelect-select': { display: 'flex', alignItems: 'center', py: 0 },
                  '& .MuiSelect-icon': { color: '#64748B' }
                }}
              >
                {dateRangeOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>

              <Divider orientation="vertical" flexItem sx={{ my: 1 }} />

              <Box 
                onClick={() => {
                  if (dateRange === 'custom') {
                    setIsCustomDateOpen(true);
                  }
                }}
                sx={{ 
                  px: 2, 
                  height: '100%', 
                  display: 'flex', 
                  alignItems: 'center',
                  cursor: dateRange === 'custom' ? 'pointer' : 'default',
                  '&:hover': { bgcolor: dateRange === 'custom' ? 'rgba(0,0,0,0.01)' : 'transparent' }
                }}
              >
                {(() => {
                  const text = formatDateRange();
                  const parts = text.includes(' to ') ? text.split(' to ') : [text];
                  
                  if (parts.length === 2) {
                     return (
                       <Typography variant="body2" sx={{ fontSize: '0.875rem', color: '#64748B' }}>
                         <Box component="span" sx={{ fontWeight: 600, color: '#1E293B' }}>{parts[0]}</Box>
                         {' to '}
                         <Box component="span" sx={{ fontWeight: 600, color: '#1E293B' }}>{parts[1]}</Box>
                       </Typography>
                     );
                  }
                  return (
                    <Typography variant="body2" sx={{ fontSize: '0.875rem', fontWeight: 600, color: '#1E293B' }}>
                      {text}
                    </Typography>
                  );
                })()}
              </Box>
            </Box>
          </Box>

          {/* Metrics Sections */}
          {renderMetrics()}
        </Container>
      </Box>

      {/* Custom Date Range Picker Dialog */}
      <Dialog open={isCustomDateOpen} onClose={() => setIsCustomDateOpen(false)}>
        <DialogTitle>Select Date Range</DialogTitle>
        <DialogContent>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
              <DatePicker
                label="From Date"
                value={customDateRange.from}
                onChange={(newValue) => setCustomDateRange(prev => ({ ...prev, from: newValue }))}
                slotProps={{ textField: { size: 'small' } }}
              />
              <DatePicker
                label="To Date"
                value={customDateRange.to}
                onChange={(newValue) => setCustomDateRange(prev => ({ ...prev, to: newValue }))}
                slotProps={{ textField: { size: 'small' } }}
              />
            </Box>
          </LocalizationProvider>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsCustomDateOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleCustomDateSubmit} 
            variant="contained"
            disabled={!customDateRange.from || !customDateRange.to}
          >
            Apply
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
