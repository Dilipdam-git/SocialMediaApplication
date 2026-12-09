
const asyncHandler = require('express-async-handler');
const multer = require('multer');
const User = require('../models/User');
const cloudinary = require('../config/cloudinary');

// Multer memory storage
const storage = multer.memoryStorage();

const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024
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

// POST /api/users/profile/upload

const uploadProfilePicture = [
    upload.single('profilePicture'),

    asyncHandler(async (req, res) => {
        try {
            console.log("1. Profile upload request received");

            console.log("2. File information:", req.file ? {
                filename: req.file.originalname,
                mimetype: req.file.mimetype,
                size: req.file.size
            } : "No file received");

            const user = await User.findById(req.user._id);

            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            if (!req.file) {
                return res.status(400).json({
                    message: "Please select a profile picture"
                });
            }

            console.log("3. Starting Cloudinary upload");

            const result = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream(
                    {
                        folder: 'social-media/profiles',
                        resource_type: 'image'
                    },
                    (error, result) => {
                        if (error) {
                            console.error("Cloudinary error:", error);
                            reject(error);
                        } else {
                            console.log("4. Cloudinary upload successful");
                            resolve(result);
                        }
                    }
                );

                stream.end(req.file.buffer);
            });

            user.profilePicture = result.secure_url;

            await user.save();

            console.log("5. Profile picture saved in MongoDB");

            res.json({
                profilePicture: user.profilePicture
            });

        } catch (error) {
            console.error("PROFILE UPLOAD ERROR:", error);

            res.status(500).json({
                message: error.message
            });
        }
    })
];


        // Upload image to Cloudinary
        const result = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    folder: 'social-media/profiles',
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

        // Save Cloudinary URL in MongoDB
        user.profilePicture = result.secure_url;

        await user.save();

        res.json({
            profilePicture: user.profilePicture
        });
    })
];

// GET /api/users/profile
const getUserProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id)
        .populate('followers following')
        .select('-password');

    if (user) {
        res.json(user);
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

// PUT /api/users/profile
const updateUserProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);

    if (user) {
        user.username = req.body.username || user.username;
        user.email = req.body.email || user.email;

        if (req.body.password) {
            user.password = req.body.password;
        }

        const updatedUser = await user.save();

        res.json({
            _id: updatedUser._id,
            username: updatedUser.username,
            email: updatedUser.email,
            profilePicture: updatedUser.profilePicture,
            followers: updatedUser.followers,
            following: updatedUser.following
        });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

// GET /api/users/search
const searchUsers = asyncHandler(async (req, res) => {
    const keyword = req.query.keyword
        ? {
              username: {
                  $regex: req.query.keyword,
                  $options: 'i'
              }
          }
        : {};

    const users = await User.find({ ...keyword }).select('-password');
    res.json(users);
});

// POST /api/users/follow/:id
const followUser = asyncHandler(async (req, res) => {
    const userToFollow = await User.findById(req.params.id);
    const currentUser = await User.findById(req.user._id);

    if (userToFollow && currentUser) {
        if (userToFollow._id.toString() === currentUser._id.toString()) {
            res.status(400);
            throw new Error('You cannot follow yourself');
        } else if (!currentUser.following.includes(userToFollow._id)) {
            currentUser.following.push(userToFollow._id);
            userToFollow.followers.push(currentUser._id);

            await currentUser.save();
            await userToFollow.save();

            res.json({ message: 'User Followed' });
        } else {
            res.json({ message: 'Already following this user' });
        }
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

// POST /api/users/unfollow/:id
const unfollowUser = asyncHandler(async (req, res) => {
    const userToUnFollow = await User.findById(req.params.id);
    const currentUser = await User.findById(req.user._id);

    if (userToUnFollow && currentUser) {
        if (userToUnFollow._id.toString() === currentUser._id.toString()) {
            res.status(400);
            throw new Error('You cannot unfollow yourself');
        } else if (currentUser.following.includes(userToUnFollow._id)) {
            currentUser.following = currentUser.following.filter(
                followId =>
                    followId.toString() !== userToUnFollow._id.toString()
            );

            userToUnFollow.followers = userToUnFollow.followers.filter(
                followId =>
                    followId.toString() !== currentUser._id.toString()
            );

            await currentUser.save();
            await userToUnFollow.save();

            res.json({ message: 'User Unfollowed' });
        } else {
            res.json({ message: 'Not following this user' });
        }
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

module.exports = {
    uploadProfilePicture,
    getUserProfile,
    updateUserProfile,
    searchUsers,
    followUser,
    unfollowUser
};
