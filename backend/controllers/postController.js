
const asyncHandler = require('express-async-handler');
const multer = require('multer');
const Post = require('../models/Post');
const cloudinary = require('../config/cloudinary');

// Multer memory storage
const storage = multer.memoryStorage();

const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5 MB
    },
    fileFilter(req, file, cb) {
        if (
            ['image/jpeg', 'image/png', 'image/jpg'].includes(file.mimetype)
        ) {
            cb(null, true);
        } else {
            cb(new Error('Only JPEG, JPG and PNG images are allowed.'));
        }
    }
});

// Create a new post
// POST /api/posts

const createPost = [
    upload.single('image'),

    asyncHandler(async (req, res) => {
        const { content } = req.body;

        // Post image is optional
        let image = null;

        if (req.file) {
            const result = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream(
                    {
                        folder: 'social-media/posts',
                        resource_type: 'image'
                    },
                    (error, result) => {
                        if (error) {
                            reject(error);
                        } else {
                            resolve(result);
                        }
                    }
                );

                stream.end(req.file.buffer);
            });

            image = result.secure_url;
        }

        const post = new Post({
            user: req.user._id,
            content,
            image
        });

        const createdPost = await post.save();

        res.status(201).json(createdPost);
    })
];

// Get posts from followed users or own posts
const getPosts = asyncHandler(async (req, res) => {
    const user = req.user;

    const posts = await Post.find({
        $or: [
            { user: { $in: user.following } },
            { user: user._id }
        ]
    })
        .populate('user', 'username profilePicture')
        .populate('comments.user', 'username profilePicture');

    res.json(posts);
});

// Create a new comment
const createComment = asyncHandler(async (req, res) => {
    const { content } = req.body;
    const post = await Post.findById(req.params.id);

    if (post) {
        const comment = {
            user: req.user._id,
            content
        };

        post.comments.push(comment);
        await post.save();

        res.status(201).json({ message: 'Comment Added' });
    } else {
        res.status(404);
        throw new Error('Post not found');
    }
});

// Get post by ID
const getPostById = asyncHandler(async (req, res) => {
    const post = await Post.findById(req.params.id)
        .populate('user', 'username profilePicture')
        .populate('comments.user', 'username profilePicture');

    if (post) {
        res.json(post);
    } else {
        res.status(404);
        throw new Error('Post not found');
    }
});

// Get user's posts
const getUserPosts = asyncHandler(async (req, res) => {
    const posts = await Post.find({ user: req.params.userId })
        .populate('user', 'username profilePicture')
        .populate('comments.user', 'username');

    res.json(posts);
});

// Delete post
const deletePost = asyncHandler(async (req, res) => {
    const post = await Post.findById(req.params.id);

    if (post) {
        if (post.user.toString() !== req.user._id.toString()) {
            res.status(401);
            throw new Error('You are not authorized to delete this post');
        }

        await Post.deleteOne({ _id: req.params.id });

        res.json({ message: 'Post removed' });
    } else {
        res.status(404);
        throw new Error('Post not found');
    }
});

module.exports = {
    createPost,
    getPosts,
    createComment,
    getPostById,
    getUserPosts,
    deletePost
};
