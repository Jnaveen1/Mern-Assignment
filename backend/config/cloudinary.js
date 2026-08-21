const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');

const isCloudinaryConfigured = () => {
  return (
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET &&
    process.env.CLOUDINARY_CLOUD_NAME !== 'your_cloud_name'
  );
};

const saveLocalFile = (file) => {
  const uploadDir = path.join(__dirname, '..', 'uploads');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const filename = `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`;
  const filepath = path.join(uploadDir, filename);
  fs.writeFileSync(filepath, file.buffer);

  return `/uploads/${filename}`;
};

/**
 * Uploads file buffer to Cloudinary with graceful fallback to local storage on error.
 * @param {Object} file Multer file object
 * @returns {Promise<string>} File URL string
 */
const uploadFile = async (file) => {
  if (!file) return null;

  if (isCloudinaryConfigured()) {
    try {
      cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
      });

      const url = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          { folder: 'task_attachments', resource_type: 'auto' },
          (error, result) => {
            if (error) return reject(error);
            resolve(result.secure_url);
          }
        );
        uploadStream.end(file.buffer);
      });

      return url;
    } catch (error) {
      console.warn(`Cloudinary Upload Warning (${error.message}). Falling back to local file storage.`);
      return saveLocalFile(file);
    }
  }

  return saveLocalFile(file);
};

module.exports = { cloudinary, isCloudinaryConfigured, uploadFile };
