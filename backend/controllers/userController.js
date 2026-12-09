
const asyncHandler = require('express-async-handler');
const multer = require('multer');
const User = require('../models/User');
const cloudinary = require('../config/cloudinary');

// ======================================
// MULTER CONFIGURATION
// ======================================

const storage = multer.memoryStorage();

const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter(req, file, cb) {
        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/jpg'
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Only JPEG, JPG and PNG images are allowed.'));
        }
    }
});

// ======================================
// UPLOAD PROFILE PICTURE
// ======================================

const uploadProfilePicture = [
    upload.single('profilePicture'),

    asyncHandler(async (req, res) => {
        try {
            console.log('1. Profile upload request received');

            console.log('2. File information:', req.file ? {
                filename: req.file.originalname,
                mimetype: req.file.mimetype,
                size: req.file.size
            } : 'No file received');

            const user = await User.findById(req.user._id);

            if (!user) {
                return res.status(404).json({
                    message: 'User not found'
                });
            }

            if (!req.file) {
                return res.status(400).json({
                    message: 'Please select a profile picture'
                });
            }

            console.log('3. Starting Cloudinary upload');

            const result = await new Promise((resolve, reject) => {

                const stream = cloudinary.uploader.upload_stream(
                    {
                        folder: 'social-media/profiles',
                        resource_type: 'image'
                    },

                    (error, result) => {
                        if (error) {
                            console.error('CLOUDINARY UPLOAD FAILED:', {
                                message: error.message,
                                http_code: error.http_code,
                                name: error.name
                            });

                            return reject(error);
                        }

                        resolve(result);
                    }
                );

                stream.end(req.file.buffer);
            });

            console.log('4. Cloudinary upload successful');

            user.profilePicture = result.secure_url;

            await user.save();

            console.log('5. Profile picture saved in MongoDB');

            return res.status(200).json({
                message: 'Profile picture uploaded successfully',
                profilePicture: user.profilePicture
            });

        } catch (error) {
            console.error('PROFILE UPLOAD ERROR:', error);

            return res.status(500).json({
                message: error.message || 'Profile upload failed'
            });
        }
    })
];

// ======================================
// GET USER PROFILE
// ======================================

const getUserProfile = asyncHandler(async (req, res) => {

    const user = await User.findById(req.user._id)
        .populate('followers following')
        .select('-password');

    if (!user) {
        return res.status(404).json({
            message: 'User not found'
        });
    }

    return res.json(user);
});

// ======================================
// UPDATE USER PROFILE
// ======================================

const updateUserProfile = asyncHandler(async (req, res) => {

    const user = await User.findById(req.user._id);

    if (!user) {
        return res.status(404).json({
            message: 'User not found'
        });
    }

    user.username = req.body.username || user.username;
    user.email = req.body.email || user.email;

    if (req.body.password) {
        user.password = req.body.password;
    }

    const updatedUser = await user.save();

    return res.json({
        _id: updatedUser._id,
        username: updatedUser.username,
        email: updatedUser.email,
        profilePicture: updatedUser.profilePicture,
        followers: updatedUser.followers,
        following: updatedUser.following
    });
});

// ======================================
// SEARCH USERS
// ======================================

const searchUsers = asyncHandler(async (req, res) => {

    const keyword = req.query.keyword
        ? {
            username: {
                $regex: req.query.keyword,
                $options: 'i'
            }
        }
        : {};

    const users = await User.find(keyword).select('-password');

    return res.json(users);
});

// ======================================
// FOLLOW USER
// ======================================

const followUser = asyncHandler(async (req, res) => {

    const userToFollow = await User.findById(req.params.id);
    const currentUser = await User.findById(req.user._id);

    if (!userToFollow || !currentUser) {
        return res.status(404).json({
            message: 'User not found'
        });
    }

    if (userToFollow._id.toString() === currentUser._id.toString()) {
        return res.status(400).json({
            message: 'You cannot follow yourself'
        });
    }

    const alreadyFollowing = currentUser.following.some(
        id => id.toString() === userToFollow._id.toString()
    );

    if (!alreadyFollowing) {

        currentUser.following.push(userToFollow._id);
        userToFollow.followers.push(currentUser._id);

        await currentUser.save();
        await userToFollow.save();

        return res.json({
            message: 'User Followed'
        });
    }

    return res.json({
        message: 'Already following this user'
    });
});

// ======================================
// UNFOLLOW USER
// ======================================

const unfollowUser = asyncHandler(async (req, res) => {

    const userToUnFollow = await User.findById(req.params.id);
    const currentUser = await User.findById(req.user._id);

    if (!userToUnFollow || !currentUser) {
        return res.status(404).json({
            message: 'User not found'
        });
    }

    if (userToUnFollow._id.toString() === currentUser._id.toString()) {
        return res.status(400).json({
            message: 'You cannot unfollow yourself'
        });
    }

    currentUser.following = currentUser.following.filter(
        id => id.toString() !== userToUnFollow._id.toString()
    );

    userToUnFollow.followers = userToUnFollow.followers.filter(
        id => id.toString() !== currentUser._id.toString()
    );

    await currentUser.save();
    await userToUnFollow.save();

    return res.json({
        message: 'User Unfollowed'
    });
});

// ======================================
// EXPORT ALL CONTROLLERS
// KEEP THIS AT THE VERY BOTTOM
// ======================================

module.exports = {
    uploadProfilePicture,
    getUserProfile,
    updateUserProfile,
    searchUsers,
    followUser,
    unfollowUser
};
