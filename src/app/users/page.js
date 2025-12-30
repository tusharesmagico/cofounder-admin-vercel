'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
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
  TextField,
  InputAdornment,
  Button,
  Select,
  FormControl,
  Chip,
  Pagination,
  CircularProgress,
  Tooltip,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Settings as SettingsIcon,
  BarChart as BarChartIcon,
  Logout as LogoutIcon,
  Search as SearchIcon,
  FilterList as FilterListIcon,
  KeyboardArrowDown as ArrowDownIcon,
  NavigateNext,
  NavigateBefore,
} from '@mui/icons-material';
import Link from 'next/link';
import { logout, getCurrentUser } from '@/services/authService';
import { getUsers } from '@/services/userService';
import dayjs from 'dayjs';

const drawerWidth = 220;

const menuItems = [
  { text: 'Dashboard', icon: <DashboardIcon />, href: '/dashboard' },
  { text: 'Users', icon: <PeopleIcon />, href: '/users' },
  // { text: 'Analytics', icon: <BarChartIcon />, href: '/analytics' },
  // { text: 'Settings', icon: <SettingsIcon />, href: '/settings' },
];

export default function UsersPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [user, setUser] = useState(null);
  
  // Data State
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [limit, setLimit] = useState(20);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData();
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm, page, limit, statusFilter]);

  useEffect(() => {
    const currentUser = getCurrentUser();
    setUser(currentUser);
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await getUsers(page, limit, statusFilter === 'All' ? '' : statusFilter, searchTerm);
      if (response.success) {
        setUsers(response.data);
        setTotalPages(response.pagination.totalPages);
        setTotalRecords(response.pagination.total);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
      setError('Failed to load users');
    } finally {
      setLoading(false);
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

  const handlePageChange = (event, value) => {
    setPage(value);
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
            <MenuItem onClick={() => { handleMenuClose(); logout(); }}>
              <LogoutIcon fontSize="small" sx={{ mr: 1 }} />
              Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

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
          minHeight: '70vh',
        }}
      >
        <Container  maxWidth="xl">
          {/* Main Content Card */}
          <Card sx={{ boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.05)', borderRadius: 3, overflow: 'visible' }}>
            
            {/* Header / Tabs */}
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between',
              alignItems: 'center',
              p: 2, 
              borderBottom: '1px solid', 
              borderColor: 'divider',
              bgcolor: 'white',
              borderRadius: '12px 12px 0 0'
            }}>
              <Box 
                sx={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: 1.5,
                  bgcolor: 'white',
                  border: '1px solid',
                  borderColor: 'divider',
                  borderBottom: 'none',
                  borderRadius: '12px 12px 0 0',
                  px: 3,
                  py: 1.5,
                  mb: -2.1, // Push it down to cover the bottom border
                  position: 'relative',
                  zIndex: 1,
                  boxShadow: '0 -2px 10px rgba(0,0,0,0.02)'
                }}
              >
                <Typography variant="subtitle1" fontWeight={600} color="text.primary">
                  All Users
                </Typography>
                <Box 
                  sx={{ 
                    bgcolor: '#FFB172', 
                    color: 'white', 
                    borderRadius: '12px', 
                    px: 1.5, 
                    py: 0.25, 
                    fontSize: '0.75rem', 
                    fontWeight: 700 
                  }}
                >
                  {totalRecords}
                </Box>
              </Box>

              {/* <Button 
                variant="contained" 
                startIcon={<BarChartIcon />} // Placeholder for Export icon
                sx={{ 
                  bgcolor: '#2563EB',
                  textTransform: 'none',
                  borderRadius: 2,
                  px: 3
                }}
              >
                Export to Excel
              </Button> */}
            </Box>

            {/* Filters Row */}
            <Box sx={{ p: 3, display: 'flex', gap: 2, alignItems: 'center', bgcolor: 'white' }}>
              <TextField
                placeholder="Search by user's name, number or email"
                size="small"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="action" />
                    </InputAdornment>
                  ),
                }}
                sx={{ flexGrow: 1, maxWidth: 400, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              />
              
              <FormControl size="small" sx={{ minWidth: 200 }}>
                <Select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  displayEmpty
                  renderValue={(selected) => `Status: ${selected}`}
                  sx={{ borderRadius: 2 }}
                >
                  <MenuItem value="All">All</MenuItem>
                  <MenuItem value="Completed">Completed</MenuItem>
                  <MenuItem value="Incomplete">Incomplete</MenuItem>
                </Select>
              </FormControl>
            </Box>

            {/* Users Table */}
            <TableContainer>
              <Table>
                <TableHead sx={{ bgcolor: '#E0E7FF' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600, color: '#1E293B', py: 1.5, fontSize: '13px' }}>Sr. No</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#1E293B', py: 1.5, fontSize: '13px' }}>Unique ID</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#1E293B', py: 1.5, fontSize: '13px' }}>Applicant Name</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#1E293B', py: 1.5, fontSize: '13px' }}>Email</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#1E293B', py: 1.5, fontSize: '13px' }}>Phone Number</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#1E293B', py: 1.5, fontSize: '13px' }}>Registered</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#1E293B', py: 1.5, fontSize: '13px' }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#1E293B', py: 1.5, fontSize: '13px', textAlign: 'center' }}>Matches</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#1E293B', py: 1.5, fontSize: '13px' }}>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={9} align="center" sx={{ py: 8 }}>
                        <CircularProgress />
                      </TableCell>
                    </TableRow>
                  ) : users.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} align="center" sx={{ py: 8 }}>
                        <Typography color="text.secondary">No users found</Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    users.map((row, index) => (
                      <TableRow key={row.id} hover sx={{ '& td': { py: 0.75, borderColor: '#F1F5F9', fontSize: '13px' } }}>
                        <TableCell color="text.secondary">
                          {(page - 1) * limit + index + 1 < 10 ? `0${(page - 1) * limit + index + 1}` : (page - 1) * limit + index + 1}
                        </TableCell>
                        <TableCell sx={{ color: '#64748B' }}>
                          <Tooltip title={row.id} arrow placement="top">
                            <Box component="span" sx={{ cursor: 'default' }}>
                              {row.id.substring(0, 4)}
                            </Box>
                          </Tooltip>
                        </TableCell>
                        <TableCell>
                          <Tooltip title={row.name} arrow placement="top">
                             <Box component={Link} href={`/users/${row.id}`} sx={{ color: '#2563EB', textDecoration: 'none', fontWeight: 600, display: 'block', maxWidth: 150, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                               {row.name}
                             </Box>
                          </Tooltip>
                        </TableCell>
                        <TableCell sx={{ color: '#64748B' }}>
                          <Tooltip title={row.email} arrow placement="top">
                             <Box component="span" sx={{ display: 'block', maxWidth: 180, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                               {row.email}
                             </Box>
                          </Tooltip>
                        </TableCell>
                        <TableCell sx={{ color: '#64748B' }}>{row.phone}</TableCell>
                        <TableCell sx={{ color: '#64748B' }}>{dayjs(row.registeredAt).format('MM/DD/YYYY')}</TableCell>
                        <TableCell>
                          <Box
                            sx={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              border: '1px solid',
                              borderColor: row.status === 'completed' ? '#22C55E' : '#FFB172',
                              color: row.status === 'completed' ? '#22C55E' : '#FFB172',
                              borderRadius: '20px',
                              px: 2,
                              py: 0.25,
                              fontSize: '0.7rem',
                              fontWeight: 600,
                              minWidth: 90
                            }}
                          >
                            {row.status.charAt(0).toUpperCase() + row.status.slice(1)}
                          </Box>
                        </TableCell>
                        <TableCell align="center" sx={{ color: '#64748B' }}>{row.totalAcceptedMatches}</TableCell>
                        <TableCell>
                          <Link href={`/users/${row.id}`} style={{ color: '#2563EB', textDecoration: 'none', fontWeight: 600, fontSize: '0.8rem' }}>
                            View Details
                          </Link>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Custom Footer */}
            <Box 
              sx={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                p: 2,
                borderTop: '1px solid',
                borderColor: 'divider',
                bgcolor: 'white',
                borderRadius: '0 0 12px 12px'
              }}
            >
              {/* Left: Rows Per Page & Total */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <FormControl size="small" sx={{ minWidth: 70 }}>
                  <Select
                    value={limit}
                    onChange={(e) => {
                      setLimit(e.target.value);
                      setPage(1);
                    }}
                    sx={{ 
                      height: 36, 
                      bgcolor: '#F3F4F6', 
                      borderRadius: 1,
                      '.MuiOutlinedInput-notchedOutline': { border: 'none' },
                      fontWeight: 600
                    }}
                  >
                    <MenuItem value={10}>10</MenuItem>
                    <MenuItem value={15}>15</MenuItem>
                    <MenuItem value={20}>20</MenuItem>
                    <MenuItem value={50}>50</MenuItem>
                  </Select>
                </FormControl>
                <Typography variant="body2" color="text.secondary">
                  Total Records: <Box component="span" fontWeight={600} color="text.primary">{totalRecords}</Box>
                </Typography>
              </Box>
              
              {/* Center: Navigation */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <IconButton 
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  sx={{ bgcolor: '#F3F4F6', '&:hover': { bgcolor: '#E5E7EB' } }}
                  size="small"
                >
                  <NavigateBefore />
                </IconButton>
                <Typography variant="body2" color="text.secondary">
                  Page {page} of {totalPages}
                </Typography>
                <IconButton 
                  onClick={() => setPage(Math.min(totalPages, page + 1))}
                  disabled={page === totalPages || totalPages === 0}
                  sx={{ bgcolor: '#F3F4F6', '&:hover': { bgcolor: '#E5E7EB' } }}
                  size="small"
                >
                  <NavigateNext />
                </IconButton>
              </Box>
              
              {/* Right: Go to Page */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="body2" color="text.secondary">Go to page:</Typography>
                <TextField
                  type="number"
                  variant="outlined"
                  value={page}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    if (val > 0 && val <= totalPages) setPage(val);
                  }}
                  sx={{ 
                    width: 60, 
                    '& .MuiInputBase-root': { 
                      height: 36, 
                      bgcolor: '#F3F4F6',
                      borderRadius: 1
                    },
                    '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
                    '& input': { p: 1, textAlign: 'center', fontWeight: 600 },
                    // Hide spin buttons
                    '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': {
                      '-webkit-appearance': 'none',
                      margin: 0,
                    },
                    '& input[type=number]': {
                      '-moz-appearance': 'textfield',
                    },
                  }}
                />
              </Box>
            </Box>
          </Card>
        </Container>
      </Box>
    </Box>
  );
}
