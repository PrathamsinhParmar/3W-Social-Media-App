import { v2 as cloudinary } from 'cloudinary';

/**
 * Configures Cloudinary SDK from environment variables and provides
 * a stream upload helper for multer memory buffers.
 */
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Uploads an in-memory image buffer to Cloudinary using upload_stream.
 * @param {Buffer} buffer - File buffer from multer memoryStorage
 * @param {string} folder - Destination Cloudinary folder
 * @returns {Promise<{ secure_url: string, public_id: string }>}
 */
export const uploadBufferToCloudinary = (buffer, folder = 'mini-social/posts') => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    stream.end(buffer);
  });
};

export default cloudinary;

