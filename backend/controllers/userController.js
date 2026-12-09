
const asyncHandler = require('express-async-handler');
const multer = require('multer');
const User = require('../models/User');
const cloudinary = require('../config/cloudinary');

// Multer configuration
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

// Profile picture upload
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
                            console.error('Cloudinary error:', error);
                            reject(error);
                        } else {
                            resolve(result);
                        }
                    }
                );

                stream.end(req.file.buffer);
            });

            console.log('4. Cloudinary upload successful');

            user.profilePicture = result.secure_url;
            await user.save();

            console.log('5. Profile picture saved in MongoDB');

            return res.json({
                profilePicture: user.profilePicture
            });

        } catch (error) {
            console.error('PROFILE UPLOAD ERROR:', error);

            return res.status(500).json({
                message: error.message
            });
        }
    })
];

// Keep your existing functions below:
// getUserProfile
// updateUserProfile
// searchUsers
// followUser
// unfollowUser

// Keep your existing module.exports at the bottom.
