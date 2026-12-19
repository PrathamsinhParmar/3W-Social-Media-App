import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Divider,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import { useAuth } from '../context/AuthContext';
import { useThemeMode } from '../context/ThemeContext';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { mode, toggleTheme } = useThemeMode();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);

  const menuOpen = Boolean(anchorEl);

  const handleOpenMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleCloseMenu();
    logout();
    navigate('/');
  };

  const initial = user?.username ? user.username.charAt(0).toUpperCase() : '?';

  return (
    <AppBar position="sticky" elevation={0} sx={{ width: '100%' }}>
      <Toolbar
        sx={{
          maxWidth: 435,
          width: '100%',
          mx: 'auto',
          px: { xs: 1.5, sm: 0 },
          minHeight: '54px !important',
          justifyContent: 'space-between',
        }}
      >
        <Typography
          component={RouterLink}
          to="/"
          variant="h5"
          sx={{
            fontSize: '1.375rem',
            fontWeight: 900,
            color: 'text.primary',
            textDecoration: 'none',
            letterSpacing: '-0.02em',
          }}
        >
          Social
        </Typography>

        {isAuthenticated ? (
          <Stack direction="row" alignItems="center" spacing={0.75}>
            <Tooltip
              title={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              <IconButton
                size="small"
                onClick={toggleTheme}
                aria-label="Toggle light or dark theme"
                sx={{
                  color: mode === 'dark' ? '#FACC15' : 'primary.main',
                  minWidth: 36,
                  minHeight: 36,
                }}
              >
                {mode === 'dark' ? (
                  <LightModeOutlinedIcon fontSize="small" />
                ) : (
                  <DarkModeOutlinedIcon fontSize="small" />
                )}
              </IconButton>
            </Tooltip>

            <Tooltip title={`@${user.username}`}>
              <IconButton
                onClick={handleOpenMenu}
                aria-label="Open account menu"
                aria-controls={menuOpen ? 'account-menu' : undefined}
                aria-haspopup="true"
                aria-expanded={menuOpen ? 'true' : undefined}
                sx={{ p: 0.25, minWidth: 36, minHeight: 36 }}
              >
                <Avatar
                  src="/Profile.jxl"
                  alt={user.username}
                  sx={{
                    width: 32,
                    height: 32,
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    background: (theme) => theme.palette.custom.avatarGradient,
                    border: '2px solid',
                    borderColor: 'success.main',
                  }}
                >
                  {initial}
                </Avatar>
              </IconButton>
            </Tooltip>

            <Menu
              id="account-menu"
              anchorEl={anchorEl}
              open={menuOpen}
              onClose={handleCloseMenu}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              slotProps={{
                paper: {
                  sx: { minWidth: 190, mt: 0.75 },
                },
              }}
            >
              <MenuItem disabled sx={{ opacity: '1 !important', py: 1 }}>
                <ListItemIcon>
                  <PersonOutlineRoundedIcon fontSize="small" />
                </ListItemIcon>
                <Box>
                  <Typography variant="subtitle2" lineHeight={1.2}>
                    @{user.username}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {user.email}
                  </Typography>
                </Box>
              </MenuItem>
              <Divider />
              <MenuItem onClick={handleLogout} sx={{ py: 1 }}>
                <ListItemIcon>
                  <LogoutRoundedIcon fontSize="small" color="error" />
                </ListItemIcon>
                <Typography variant="body2" color="error.main" fontWeight={600}>
                  Log out
                </Typography>
              </MenuItem>
            </Menu>
          </Stack>
        ) : (
          <Stack direction="row" alignItems="center" spacing={0.75}>
            <Tooltip
              title={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              <IconButton
                size="small"
                onClick={toggleTheme}
                aria-label="Toggle light or dark theme"
                sx={{
                  color: mode === 'dark' ? '#FACC15' : 'primary.main',
                  minWidth: 36,
                  minHeight: 36,
                }}
              >
                {mode === 'dark' ? (
                  <LightModeOutlinedIcon fontSize="small" />
                ) : (
                  <DarkModeOutlinedIcon fontSize="small" />
                )}
              </IconButton>
            </Tooltip>
            <Button
              component={RouterLink}
              to="/login"
              variant="text"
              size="small"
              sx={{ minHeight: 34, px: 1.25 }}
            >
              Log in
            </Button>
            <Button
              component={RouterLink}
              to="/signup"
              variant="contained"
              size="small"
              sx={{ minHeight: 34, px: 1.75 }}
            >
              Sign up
            </Button>
          </Stack>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
