'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Box,
  Container,
  Card,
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
  useTheme,
  useMediaQuery,
  Button,
  Grid,
  Divider,
  CircularProgress,
  Stack,
  TextField,
  InputAdornment,
  FormControl,
  Select,
  Tooltip,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Settings as SettingsIcon,
  BarChart as BarChartIcon,
  Logout as LogoutIcon,
  HighlightOff as CloseIcon,
  FileDownloadOutlined as ExportIcon,
  PlayCircleOutline as PlayIcon,
  Search as SearchIcon,
  NavigateNext,
  NavigateBefore,
} from '@mui/icons-material';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { logout, getCurrentUser } from '@/services/authService';
import { getUserById, getUsers, getUserMatches } from '@/services/userService';
import dayjs from 'dayjs';

const drawerWidth = 220;

const menuItems = [
  { text: 'Dashboard', icon: <DashboardIcon />, href: '/dashboard' },
  { text: 'Users', icon: <PeopleIcon />, href: '/users' },
  // { text: 'Analytics', icon: <BarChartIcon />, href: '/analytics' },
  // { text: 'Settings', icon: <SettingsIcon />, href: '/settings' },
];

export default function UserDetailPage() {
  const params = useParams();
  const id = params?.id;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const videoRef = useRef(null);
  
  // Layout State
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  
  // Data State
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('basic');
  const [totalUsers, setTotalUsers] = useState(0);

  // Match Activity State
  const [matchMetrics, setMatchMetrics] = useState([]);
  const [matches, setMatches] = useState([]);
  const [matchLoading, setMatchLoading] = useState(false);
  const [matchPage, setMatchPage] = useState(1);
  const [matchTotalPages, setMatchTotalPages] = useState(1);
  const [matchTotalRecords, setMatchTotalRecords] = useState(0);
  const [matchSearch, setMatchSearch] = useState('');
  const [matchStatus, setMatchStatus] = useState('');
  const [matchActivity, setMatchActivity] = useState('');
  const [matchLimit, setMatchLimit] = useState(20);

  useEffect(() => {
    const user = getCurrentUser();
    setCurrentUser(user);
    fetchTotalUsers();
    fetchUserData();
  }, [id]);

  useEffect(() => {
    if (activeTab === 'match') {
      fetchMatchData();
    }
  }, [id, activeTab, matchPage, matchLimit, matchStatus, matchActivity, matchSearch, userData?.userId]);

  // Debounce search for matches
  useEffect(() => {
    if (activeTab !== 'match') return;
    const timer = setTimeout(() => {
      if (matchPage !== 1) setMatchPage(1);
      else fetchMatchData();
    }, 500);
    return () => clearTimeout(timer);
  }, [matchSearch]);

  const fetchTotalUsers = async () => {
    try {
      const response = await getUsers(1, 1);
      if (response.success) {
        setTotalUsers(response.pagination.total);
      }
    } catch (err) {
      console.error('Error fetching total users:', err);
    }
  };

  const fetchUserData = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const response = await getUserById(id);
      if (response.success) {
        setUserData(response.data.data);
      } else {
        setError(response.message || 'Failed to fetch user details');
      }
    } catch (err) {
      console.error('Error fetching user data:', err);
      setError('Failed to load user details');
    } finally {
      setLoading(false);
    }
  };

  const fetchMatchData = async () => {
    // The matches API requires the UUID (userId), not the numeric ID from the URL
    // We wait for userData to load to get the UUID, unless id is already a UUID
    const targetId = userData?.userId || (id?.includes('-') ? id : null);
    if (!targetId) return;
    
    setMatchLoading(true);
    try {
      const response = await getUserMatches(targetId, matchPage, matchLimit, matchStatus === 'All' ? '' : matchStatus.toLowerCase(), matchSearch, matchActivity === 'all' ? '' : matchActivity);
      if (response.success && response.data) {
        setMatchMetrics(response.data.matchActivity || []);
        setMatches(response.data.matches || []);
        setMatchTotalPages(response.pagination?.totalPages || 1);
        setMatchTotalRecords(response.pagination?.total || 0);
      }
    } catch (err) {
      console.error('Error fetching match data:', err);
    } finally {
      setMatchLoading(false);
    }
  };

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handlePlayVideo = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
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
              selected={item.href === '/users'}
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

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !userData) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography color="error">{error || 'User not found'}</Typography>
        <Button component={Link} href="/users" sx={{ mt: 2 }}>Back to Users</Button>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex' }}>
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
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="body2" sx={{ display: { xs: 'none', sm: 'block' } }}>
              {currentUser?.name || 'Admin'}
            </Typography>
            <IconButton onClick={handleMenuOpen}>
              <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36 }}>
                {currentUser?.name?.charAt(0) || 'A'}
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
            <MenuItem onClick={() => { handleMenuClose(); logout(); }}>
              <LogoutIcon fontSize="small" sx={{ mr: 1 }} />
              Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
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

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 0,
          width: { md: `calc(100% - ${drawerWidth}px)` },
          mt: 8,
          bgcolor: '#f8f9fa',
          minHeight: '100vh',
        }}
      >
        <Container maxWidth="xl" sx={{ py: 3 }}>
          <Card sx={{ boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.05)', borderRadius: 3, overflow: 'visible', bgcolor: 'white' }}>
            {/* Header Tabs Section */}
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between',
              alignItems: 'center',
              px: 3,
              pt: 2,
              pb: 0,
              borderBottom: '1px solid', 
              borderColor: '#f1f5f9',
              bgcolor: '#f8f9fa',
              borderRadius: '12px 12px 0 0'
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                {/* All Users Tab */}
                <Box 
                  component={Link}
                  href="/users"
                  sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 1.5,
                    bgcolor: '#F1F5F9',
                    px: 3,
                    py: 1.5,
                    textDecoration: 'none',
                    borderRadius: '12px 12px 0 0',
                    border: '1px solid',
                    borderColor: '#E2E8F0',
                    borderBottom: 'none',
                    mb: -0.1,
                    position: 'relative',
                    zIndex: 1,
                    transition: 'all 0.2s',
                    '&:hover': { bgcolor: '#e2e8f0' }
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 600, color: '#64748B', fontSize: '13px' }}>
                    All Users
                  </Typography>
                  <Box 
                    sx={{ 
                      bgcolor: '#FFB172', 
                      color: 'white', 
                      borderRadius: '12px', 
                      px: 1.2, 
                      py: 0.2, 
                      fontSize: '0.7rem', 
                      fontWeight: 700 
                    }}
                  >
                    {totalUsers}
                  </Box>
                </Box>

                {/* Current User Tab */}
                <Box 
                  sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 1.5,
                    bgcolor: 'white',
                    px: 3,
                    py: 1.5,
                    borderRadius: '12px 12px 0 0',
                    border: '1px solid',
                    borderColor: '#E2E8F0',
                    borderBottom: 'none',
                    mb: -0.1,
                    position: 'relative',
                    zIndex: 2,
                    boxShadow: '0 -2px 10px rgba(0,0,0,0.02)'
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 600, color: '#1E293B', fontSize: '13px' }}>
                    {userData.name}
                  </Typography>
                  <IconButton size="small" component={Link} href="/users" sx={{ p: 0, color: '#ef4444' }}>
                    <CloseIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                </Box>
              </Box>

              {/* <Box sx={{ pb: 1.5 }}>
                <Button 
                  variant="contained" 
                  startIcon={<ExportIcon />}
                  sx={{ 
                    bgcolor: '#2563EB',
                    textTransform: 'none',
                    borderRadius: 2,
                    fontSize: '0.8rem',
                    px: 2.5,
                    py: 0.8
                  }}
                >
                  Export to Excel
                </Button>
              </Box> */}
            </Box>

            {/* Inner Tabs & Match Count */}
            <Box sx={{ px: 3, pt: 2, pb: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid', borderColor: '#f1f5f9' }}>
              <Box sx={{ display: 'flex', gap: 4 }}>
                <Typography 
                  variant="body2" 
                  onClick={() => setActiveTab('basic')}
                  sx={{ 
                    fontWeight: 600, 
                    color: activeTab === 'basic' ? '#2563EB' : '#94a3b8',
                    cursor: 'pointer',
                    pb: 1.5,
                    borderBottom: '2px solid',
                    borderColor: activeTab === 'basic' ? '#2563EB' : 'transparent',
                    transition: 'all 0.2s'
                  }}
                >
                  Basic Information
                </Typography>
                <Typography 
                  variant="body2" 
                  onClick={() => setActiveTab('match')}
                  sx={{ 
                    fontWeight: 600, 
                    color: activeTab === 'match' ? '#2563EB' : '#94a3b8',
                    cursor: 'pointer',
                    pb: 1.5,
                    borderBottom: '2px solid',
                    borderColor: activeTab === 'match' ? '#2563EB' : 'transparent',
                    transition: 'all 0.2s'
                  }}
                >
                  Match Activity
                </Typography>
              </Box>

              <Box sx={{ bgcolor: '#E0E7FF', borderRadius: '15px', px: 2, py: 0.5 }}>
                <Typography variant="caption" sx={{ fontWeight: 700, color: '#2563EB' }}>
                  2 Matches
                </Typography>
              </Box>
            </Box>

            {/* Content Area */}
            <Box sx={{ p: 3 }}>
              {activeTab === 'basic' ? (
                <Stack spacing={4}>
                  {/* Personal Details */}
                  <Box>
                    <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 2, color: '#1E293B' }}>
                      Personal Details
                    </Typography>
                    <Divider sx={{ mb: 3 }} />
                    
                    <Avatar 
                      src={userData.image} 
                      variant="rounded"
                      sx={{ width: 100, height: 100, borderRadius: 2, mb: 3 }}
                    />

                    <Grid container spacing={3}>
                      {[
                        { label: 'Unique ID', value: userData.userId, isId: true },
                        { label: 'Full Name', value: userData.name },
                        { label: 'Gender', value: userData.pronouns || 'N/A' },
                        { label: 'Email', value: userData.email },
                        { label: 'Mobile Number', value: `${userData.countryCode} ${userData.phone}` },
                        { label: 'Date of Birth', value: userData.dobYear || 'N/A' },
                        { label: 'Pin Code/Post Code', value: userData.pinCode },
                        { label: 'City', value: userData.city },
                        { label: 'State', value: userData.state },
                        { label: 'Country', value: userData.country },
                        { label: 'LinkedIn URL', value: userData.linkedInProfile, isLink: true, shortLink: userData.linkedInProfile?.includes('linkedin.com/in/') ? userData.linkedInProfile.split('linkedin.com/in/')[1] : null },
                        { label: 'Scheduling URL', value: userData.schedulingUrl, isLink: true, shortLink: userData.schedulingUrl?.includes('loremipsum.com/in/') ? userData.schedulingUrl.split('loremipsum.com/in/')[1] : null },
                      ].map((item, idx) => (
                        <Grid item xs={12} sm={6} md={3} key={idx}>
                          <Typography variant="caption" sx={{ color: '#94a3b8', display: 'block', mb: 0.5, fontWeight: 500 }}>
                            {item.label}
                          </Typography>
                          {item.isLink ? (
                            <Typography 
                              variant="body2" 
                              sx={{ 
                                color: item.value ? '#2563EB' : '#1e293b', 
                                fontWeight: 500,
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                cursor: item.value ? 'pointer' : 'default',
                                '&:hover': { textDecoration: item.value ? 'underline' : 'none' },
                                fontSize: '13px'
                              }}
                              component={item.value ? 'a' : 'span'}
                              href={item.value}
                              target="_blank"
                            >
                              {item.shortLink || item.value || 'N/A'}
                            </Typography>
                          ) : item.isId ? (
                            <Tooltip title={item.value} arrow placement="top">
                              <Typography 
                                variant="body2" 
                                sx={{ color: '#1e293b', fontWeight: 500, fontSize: '13px', cursor: 'default', display: 'inline-block' }}
                              >
                                {item.value?.substring(0, 4)}...
                              </Typography>
                            </Tooltip>
                          ) : (
                            <Typography variant="body2" sx={{ color: '#1e293b', fontWeight: 500, fontSize: '13px' }}>
                              {item.value || 'N/A'}
                            </Typography>
                          )}
                        </Grid>
                      ))}
                    </Grid>
                  </Box>

                  {/* Self Pitch */}
                  <Box>
                    <Typography variant="subtitle2" sx={{ mb: 2, color: '#1E293B', fontWeight: 700 }}>
                      Self Pitch
                    </Typography>
                    <Divider sx={{ mb: 3 }} />
                    
                    {/* Look for video answer in pitch type questions or special logic */}
                    {userData.onboardingQuestionnaire?.[0]?.questions?.find(q => q.type === 'pitch')?.answers?.[0] ? (
                      <Box sx={{ position: 'relative', width: 'fit-content', borderRadius: 3, overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                        <video 
                          ref={videoRef}
                          poster={userData.onboardingQuestionnaire?.[0]?.questions?.find(q => q.type === 'pitch')?.answers?.[0]?.thumbnailUrl}
                          style={{ maxWidth: '100%', maxHeight: '450px', display: 'block', borderRadius: '12px', cursor: 'pointer' }}
                          controls
                          onPlay={() => setIsPlaying(true)}
                          onPause={() => setIsPlaying(false)}
                          onClick={handlePlayVideo}
                        >
                          <source src={userData.onboardingQuestionnaire?.[0]?.questions?.find(q => q.type === 'pitch')?.answers?.[0]?.answer?.value} type="video/mp4" />
                        </video>
                        {!isPlaying && (
                          <Box 
                            onClick={(e) => { e.stopPropagation(); handlePlayVideo(); }}
                            sx={{ 
                              position: 'absolute', 
                              top: 0, left: 0, right: 0, bottom: 0, 
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              bgcolor: 'rgba(0,0,0,0.15)',
                              cursor: 'pointer',
                              '&:hover': { bgcolor: 'rgba(0,0,0,0.25)' },
                              zIndex: 1,
                              pointerEvents: 'none' // Allow click to pass through to video or handle it specifically
                            }}
                          >
                            <Box sx={{ bgcolor: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)', borderRadius: '50%', p: 2, display: 'flex', pointerEvents: 'auto' }}>
                              <PlayIcon sx={{ fontSize: 48, color: 'white' }} />
                            </Box>
                          </Box>
                        )}
                      </Box>
                    ) : (
                      <Typography variant="body2" color="text.secondary">No pitch video available</Typography>
                    )}
                  </Box>

                  {/* Questionnaire */}
                  <Box>
                    <Typography variant="subtitle2" sx={{ mb: 2, color: '#1E293B', fontWeight: 700 }}>
                      Questionnaire
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                    
                    {userData.onboardingQuestionnaire?.map((section) => (
                      <Box key={section.id} sx={{ mt: 2 }}>
                        {section.questions.filter(q => q.type !== 'pitch').map((q, qIdx) => (
                          <Box key={q.id} sx={{ mb: 3 }}>
                            <Typography variant="body2" sx={{ mb: 1, color: '#1e2990', fontWeight: 600 }}>
                              {qIdx + 1}. {q.label}
                            </Typography>
                            <Typography variant="body2" sx={{ color: '#64748b', lineHeight: 1.6, fontSize: '13px' }}>
                              {q.answers?.[0]?.answer?.value || (q.answers?.[0]?.answer?.label ? q.answers[0].answer.label : 'No answer provided')}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    ))}
                  </Box>
                </Stack>
              ) : (
                <Stack spacing={4}>
                  {/* Match Metrics Cards */}
                  <Box>
                    <Typography variant="subtitle2" sx={{ mb: 2, color: '#1E293B', fontWeight: 700 }}>
                      Match Activity Metrics
                    </Typography>
                    <Grid container spacing={3}>
                      {matchLoading && matchMetrics.length === 0 ? (
                        [1, 2, 3].map((i) => (
                          <Grid item xs={12} sm={4} key={i}>
                            <Card sx={{ p: 2.5, borderRadius: 3, boxShadow: 'none', border: '1px solid #f1f5f9', minHeight: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <CircularProgress size={20} color="inherit" sx={{ opacity: 0.3 }} />
                            </Card>
                          </Grid>
                        ))
                      ) : matchMetrics.length > 0 ? (
                        matchMetrics.map((metric) => (
                          <Grid item xs={12} sm={4} key={metric.key}>
                            <Card 
                              onClick={() => {
                                const activityMap = {
                                  'matchRequestsSent': 'Request sent',
                                  'matchRequestsReceived': 'Request received',
                                  'totalAcceptedMatches': 'all'
                                };
                                const newActivity = activityMap[metric.key];
                                setMatchActivity(prev => prev === newActivity ? '' : newActivity);
                                setMatchPage(1);
                              }}
                              sx={{ 
                                p: 2.5, 
                                borderRadius: 3, 
                                boxShadow: '0 2px 12px rgba(0,0,0,0.06)', 
                                border: '1px solid', 
                                borderColor: matchActivity === (metric.key === 'matchRequestsSent' ? 'Request sent' : metric.key === 'matchRequestsReceived' ? 'Request received' : 'all')
                                  ? '#2563EB' 
                                  : '#f1f5f9',
                                bgcolor: matchActivity === (metric.key === 'matchRequestsSent' ? 'Request sent' : metric.key === 'matchRequestsReceived' ? 'Request received' : 'all')
                                  ? '#F8FAFF'
                                  : 'white',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                '&:hover': { borderColor: '#2563EB', transform: 'translateY(-2px)' }
                              }}
                            >
                              <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600, display: 'block', mb: 1 }}>
                                {metric.title}
                              </Typography>
                              <Typography variant="h4" sx={{ fontWeight: 700, color: '#1E293B' }}>
                                {metric.value}
                              </Typography>
                            </Card>
                          </Grid>
                        ))
                      ) : (
                        [1, 2, 3].map((i) => (
                          <Grid item xs={12} sm={4} key={i}>
                            <Card sx={{ p: 2.5, borderRadius: 3, boxShadow: 'none', border: '1px solid #f1f5f9', bgcolor: '#f8f9fa' }}>
                              <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 600, display: 'block', mb: 1 }}>
                                No Data
                              </Typography>
                              <Typography variant="h4" sx={{ fontWeight: 700, color: '#e2e8f0' }}>
                                0
                              </Typography>
                            </Card>
                          </Grid>
                        ))
                      )}
                    </Grid>
                  </Box>

                  {/* Matches Table Section */}
                  <Card sx={{ border: '1px solid #f1f5f9', boxShadow: 'none', borderRadius: 3 }}>
                    {/* Filters Row */}
                    <Box sx={{ p: 2, display: 'flex', gap: 2, alignItems: 'center' }}>
                      <TextField
                        placeholder="Search by user's name"
                        size="small"
                        value={matchSearch}
                        onChange={(e) => setMatchSearch(e.target.value)}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <SearchIcon color="action" fontSize="small" />
                            </InputAdornment>
                          ),
                        }}
                        sx={{ flexGrow: 1, maxWidth: 300, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                      />
                      <FormControl size="small" sx={{ minWidth: 150 }}>
                        <Select
                          value={matchStatus || 'All'}
                          onChange={(e) => setMatchStatus(e.target.value)}
                          sx={{ borderRadius: 2, fontSize: '0.875rem' }}
                        >
                          <MenuItem value="All">Status: All</MenuItem>
                          <MenuItem value="Accepted">Accepted</MenuItem>
                          <MenuItem value="Pending">Pending</MenuItem>
                          <MenuItem value="Rejected">Rejected</MenuItem>
                        </Select>
                      </FormControl>
                    </Box>

                    {/* Table */}
                    <Box sx={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ backgroundColor: '#E0E7FF' }}>
                          <tr>
                            <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#1E293B', fontSize: '13px' }}>Sr. No</th>
                            <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#1E293B', fontSize: '13px' }}>Applicant Name</th>
                            <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#1E293B', fontSize: '13px' }}>Phone Number</th>
                            <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#1E293B', fontSize: '13px' }}>Date</th>
                            <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#1E293B', fontSize: '13px' }}>Activity</th>
                            <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#1E293B', fontSize: '13px' }}>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {matchLoading ? (
                            <tr>
                              <td colSpan={6} style={{ padding: '40px', textAlign: 'center' }}>
                                <CircularProgress size={24} />
                              </td>
                            </tr>
                          ) : matches.length === 0 ? (
                            <tr>
                              <td colSpan={6} style={{ padding: '40px', textAlign: 'center', color: '#64748B' }}>
                                No match activity found
                              </td>
                            </tr>
                          ) : (
                            matches.map((match, index) => (
                              <tr key={match.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                <td style={{ padding: '12px 16px', fontSize: '13px', color: '#64748B' }}>
                                  {String((matchPage - 1) * matchLimit + index + 1).padStart(2, '0')}
                                </td>
                                <td style={{ padding: '12px 16px', fontSize: '13px', color: '#2563EB', fontWeight: 600 }}>
                                  {match.name}
                                </td>
                                <td style={{ padding: '12px 16px', fontSize: '13px', color: '#64748B' }}>
                                  {match.phone || 'N/A'}
                                </td>
                                <td style={{ padding: '12px 16px', fontSize: '13px', color: '#64748B' }}>
                                  {dayjs(match.createdAt).format('DD/MM/YYYY')}
                                </td>
                                <td style={{ padding: '12px 16px', fontSize: '13px', color: '#64748B' }}>
                                  {match.activityType || 'Match Request'}
                                </td>
                                <td style={{ padding: '12px 16px' }}>
                                  <Box 
                                    sx={{ 
                                      display: 'inline-block',
                                      px: 1.5, py: 0.5, 
                                      borderRadius: '16px', 
                                      fontSize: '11px', 
                                      fontWeight: 600,
                                      border: '1px solid',
                                      bgcolor: match.status?.toLowerCase() === 'accepted' ? '#ECFDF5' : match.status?.toLowerCase() === 'pending' ? '#EFF6FF' : '#FEF2F2',
                                      color: match.status?.toLowerCase() === 'accepted' ? '#10B981' : match.status?.toLowerCase() === 'pending' ? '#3B82F6' : '#EF4444',
                                      borderColor: match.status?.toLowerCase() === 'accepted' ? '#10B981' : match.status?.toLowerCase() === 'pending' ? '#3B82F6' : '#EF4444'
                                    }}
                                  >
                                    {match.status}
                                  </Box>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </Box>

                    {/* Pagination */}
                    <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9' }}>
                      <FormControl size="small">
                        <Select
                          value={matchLimit}
                          onChange={(e) => setMatchLimit(e.target.value)}
                          sx={{ height: 32, fontSize: '0.75rem', borderRadius: 2 }}
                        >
                          <MenuItem value={15}>15</MenuItem>
                          <MenuItem value={20}>20</MenuItem>
                          <MenuItem value={50}>50</MenuItem>
                        </Select>
                      </FormControl>
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <IconButton 
                            size="small" 
                            disabled={matchPage === 1} 
                            onClick={() => setMatchPage(prev => prev - 1)}
                            sx={{ border: '1px solid #e2e8f0', p: 0.5 }}
                          >
                            <NavigateBefore fontSize="small" />
                          </IconButton>
                          <Typography variant="caption" sx={{ color: '#64748B' }}>
                            Results <b>{matches.length > 0 ? (matchPage - 1) * matchLimit + 1 : 0}</b> - <b>{Math.min(matchPage * matchLimit, matchTotalRecords)}</b> of <b>{matchTotalRecords}</b>
                          </Typography>
                          <IconButton 
                            size="small" 
                            disabled={matchPage === matchTotalPages} 
                            onClick={() => setMatchPage(prev => prev + 1)}
                            sx={{ border: '1px solid #e2e8f0', p: 0.5 }}
                          >
                            <NavigateNext fontSize="small" />
                          </IconButton>
                        </Box>
                        
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="caption" sx={{ color: '#64748B' }}>Go to page:</Typography>
                          <TextField
                            size="small"
                            value={matchPage}
                            onChange={(e) => {
                              const v = parseInt(e.target.value);
                              if (v > 0 && v <= matchTotalPages) setMatchPage(v);
                            }}
                            sx={{ width: 40, '& .MuiInputBase-input': { p: '4px 8px', fontSize: '0.75' } }}
                          />
                        </Box>
                      </Box>
                    </Box>
                  </Card>
                </Stack>
              )}
            </Box>
          </Card>
        </Container>
      </Box>
    </Box>
  );
}
