import { useNavigate } from 'react-router-dom';
import {
  BottomNavigation,
  BottomNavigationAction,
  Paper,
} from '@mui/material';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import LanguageRoundedIcon from '@mui/icons-material/LanguageRounded';
import AddCircleOutlineRoundedIcon from '@mui/icons-material/AddCircleOutlineRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import { useAuth } from '../context/AuthContext';

/**
 * Solid TaskPlanet-blue mobile bottom navigation bar.
 * Hidden on desktop (>= 600px).
 */
const BottomNav = ({ onCreateClick, onPromptAuth }) => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleNavChange = (_, newValue) => {
    if (newValue === 'home' || newValue === 'social') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (newValue === 'create') {
      if (!isAuthenticated) {
        onPromptAuth?.('Log in to create a post.');
        return;
      }
      onCreateClick?.();
    } else if (newValue === 'profile') {
      if (!isAuthenticated) {
        navigate('/login');
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  return (
    <Paper
      elevation={6}
      sx={{
        position: 'sticky',
        bottom: 0,
        maxWidth: 440,
        width: '100%',
        mx: 'auto',
        zIndex: (theme) => theme.zIndex.appBar,
        borderRadius: 0,
      }}
    >
      <BottomNavigation
        value="social"
        onChange={handleNavChange}
        showLabels
        sx={{
          '& .MuiBottomNavigationAction-root': {
            color: 'rgba(255, 255, 255, 0.78)',
            minWidth: 56,
            py: 0.75,
          },
          '& .Mui-selected': {
            color: '#FFFFFF !important',
            '& .MuiBottomNavigationAction-label': {
              fontWeight: 700,
              fontSize: '0.72rem',
            },
          },
          '& .MuiBottomNavigationAction-label': {
            fontSize: '0.7rem',
            mt: 0.25,
          },
        }}
      >
        <BottomNavigationAction
          label="Home"
          value="home"
          icon={<HomeRoundedIcon fontSize="small" />}
          aria-label="Home feed"
        />
        <BottomNavigationAction
          label="Social"
          value="social"
          icon={<LanguageRoundedIcon fontSize="small" />}
          aria-label="Social feed"
        />
        <BottomNavigationAction
          label="Post"
          value="create"
          icon={<AddCircleOutlineRoundedIcon fontSize="small" />}
          aria-label="Create new post"
        />
        <BottomNavigationAction
          label={isAuthenticated ? 'Account' : 'Log in'}
          value="profile"
          icon={<PersonOutlineRoundedIcon fontSize="small" />}
          aria-label={isAuthenticated ? 'Account' : 'Log in'}
        />
      </BottomNavigation>
    </Paper>
  );
};

export default BottomNav;
