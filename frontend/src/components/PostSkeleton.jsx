import { Box, Card, CardContent, Skeleton, Stack } from '@mui/material';

const SingleSkeletonCard = () => (
  <Card>
    <CardContent sx={{ p: 2 }}>
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.5 }}>
        <Skeleton variant="circular" width={42} height={42} />
        <Box sx={{ flex: 1 }}>
          <Skeleton variant="text" width="35%" height={20} />
          <Skeleton variant="text" width="20%" height={16} />
        </Box>
      </Stack>
      <Skeleton variant="text" width="95%" height={20} />
      <Skeleton variant="text" width="75%" height={20} sx={{ mb: 1.5 }} />
      <Skeleton
        variant="rectangular"
        height={220}
        sx={{ borderRadius: (theme) => `${theme.palette.custom.mediaRadius}px` }}
      />
      <Stack direction="row" justifyContent="space-around" sx={{ mt: 2 }}>
        <Skeleton variant="rounded" width={80} height={28} />
        <Skeleton variant="rounded" width={96} height={28} />
      </Stack>
    </CardContent>
  </Card>
);

const PostSkeleton = ({ count = 3 }) => (
  <Stack spacing={1.75}>
    {Array.from({ length: count }).map((_, index) => (
      <SingleSkeletonCard key={index} />
    ))}
  </Stack>
);

export default PostSkeleton;

