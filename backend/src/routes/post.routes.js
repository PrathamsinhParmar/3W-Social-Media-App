import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  getPosts,
  createPost,
  toggleLike,
  addComment,
} from '../controllers/post.controller.js';
import { protect } from '../middleware/auth.js';
import upload from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get('/', getPosts);

router.post('/', protect, upload.single('image'), createPost);

router.post(
  '/:id/like',
  protect,
  [param('id').isMongoId().withMessage('Invalid post ID.')],
  validate,
  toggleLike
);

router.post(
  '/:id/comments',
  protect,
  [
    param('id').isMongoId().withMessage('Invalid post ID.'),
    body('text')
      .trim()
      .notEmpty()
      .withMessage('Comment text cannot be empty.')
      .isLength({ max: 500 })
      .withMessage('Comment cannot exceed 500 characters.'),
  ],
  validate,
  addComment
);

export default router;

