import mongoose from 'mongoose';
import Post from '../models/Post.js';
import { uploadBufferToCloudinary } from '../config/cloudinary.js';

/**
 * GET /api/posts?page=1&limit=10
 * Returns a paginated public feed sorted newest first.
 */
export const getPosts = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 30);
    const skip = (page - 1) * limit;

    const [posts, totalPosts] = await Promise.all([
      Post.find({})
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('author text imageUrl likes likesCount comments commentsCount createdAt updatedAt')
        .lean(),
      Post.countDocuments({}),
    ]);

    const totalPages = Math.max(Math.ceil(totalPosts / limit), 1);
    const hasMore = page < totalPages;

    return res.status(200).json({
      success: true,
      data: {
        posts,
        page,
        totalPages,
        hasMore,
      },
      message: 'Posts fetched successfully.',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/posts
 * Creates a new post with text and/or an uploaded image.
 */
export const createPost = async (req, res, next) => {
  try {
    const rawText = typeof req.body.text === 'string' ? req.body.text.trim() : '';
    const hasFile = Boolean(req.file);

    if (!rawText && !hasFile) {
      return res.status(400).json({
        success: false,
        data: null,
        message: 'A post must contain text, an image, or both.',
      });
    }

    if (rawText.length > 1000) {
      return res.status(400).json({
        success: false,
        data: null,
        message: 'Post text cannot exceed 1000 characters.',
      });
    }

    let imageUrl = '';
    if (hasFile) {
      const uploadResult = await uploadBufferToCloudinary(req.file.buffer);
      imageUrl = uploadResult.secure_url;
    }

    const post = await Post.create({
      author: {
        userId: req.user._id,
        username: req.user.username,
      },
      text: rawText,
      imageUrl,
    });

    return res.status(201).json({
      success: true,
      data: { post },
      message: 'Post created successfully.',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/posts/:id/like
 * Atomically toggles the current user's like on a post.
 * Uses conditional $pull / $push + $inc to prevent duplicate likes and race conditions.
 */
export const toggleLike = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const username = req.user.username;

    // 1. Attempt atomic unlike if user already liked this post
    const unlikedPost = await Post.findOneAndUpdate(
      { _id: id, 'likes.userId': userId },
      {
        $pull: { likes: { userId } },
        $inc: { likesCount: -1 },
      },
      { new: true, select: 'likes likesCount' }
    ).lean();

    if (unlikedPost) {
      return res.status(200).json({
        success: true,
        data: {
          liked: false,
          likes: unlikedPost.likes,
          likesCount: unlikedPost.likesCount,
        },
        message: 'Post unliked.',
      });
    }

    // 2. Otherwise atomically add like only if userId is still absent
    const likedPost = await Post.findOneAndUpdate(
      { _id: id, 'likes.userId': { $ne: userId } },
      {
        $push: { likes: { userId, username, createdAt: new Date() } },
        $inc: { likesCount: 1 },
      },
      { new: true, select: 'likes likesCount' }
    ).lean();

    if (likedPost) {
      return res.status(200).json({
        success: true,
        data: {
          liked: true,
          likes: likedPost.likes,
          likesCount: likedPost.likesCount,
        },
        message: 'Post liked.',
      });
    }

    // 3. Neither matched: post does not exist
    return res.status(404).json({
      success: false,
      data: null,
      message: 'Post not found.',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/posts/:id/comments
 * Atomically appends a comment and increments commentsCount.
 */
export const addComment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const text = req.body.text.trim();

    const newComment = {
      _id: new mongoose.Types.ObjectId(),
      userId: req.user._id,
      username: req.user.username,
      text,
      createdAt: new Date(),
    };

    const updatedPost = await Post.findByIdAndUpdate(
      id,
      {
        $push: { comments: newComment },
        $inc: { commentsCount: 1 },
      },
      { new: true, select: 'commentsCount' }
    ).lean();

    if (!updatedPost) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Post not found.',
      });
    }

    return res.status(201).json({
      success: true,
      data: {
        comment: newComment,
        commentsCount: updatedPost.commentsCount,
      },
      message: 'Comment added successfully.',
    });
  } catch (err) {
    next(err);
  }
};

