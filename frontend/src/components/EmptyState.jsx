import { Box, Button, Card, CardContent, Typography } from '@mui/material';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import { Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const EmptyState = ({ onCreateClick }) => {
  const { isAuthenticated } = useAuth();

  return (
    <Card>
      <CardContent sx={{ py: 6, px: 3, textAlign: 'center' }}>
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            bgcolor: 'primary.light',
            color: 'primary.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mx: 'auto',
            mb: 2,
          }}
        >
          <ChatBubbleOutlineRoundedIcon fontSize="medium" />
        </Box>
        <Typography variant="h6" fontWeight={700} gutterBottom>
          No posts yet
        </Typography>
        <Typography variant="body2" sx={{ maxWidth: 320, mx: 'auto', mb: 3 }}>
          Be the first to share an update, thought, or photo with the community.
        </Typography>
        {isAuthenticated ? (
          <Button variant="contained" onClick={onCreateClick}>
            Create first post
          </Button>
        ) : (
          <Button component={RouterLink} to="/signup" variant="contained">
            Join to post
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

export default EmptyState;

