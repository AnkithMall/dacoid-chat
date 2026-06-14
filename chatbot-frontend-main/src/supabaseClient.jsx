// src/supabaseClient.js
import { createClient } from '@supabase/supabase-js';

// Replace these with your actual values from Supabase
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabaseImgBucket = import.meta.env.VITE_SUPABASE_IMAGE_BUCKET;


export const supabase = createClient(supabaseUrl, supabaseAnonKey);
console.log("Image Bucket ",supabaseImgBucket);

const uploadImage = async (file, folderName) => {
  
    const { data, error } = await supabase.storage
      .from("bot_pictures")
      .upload(`${folderName}/${file.name}`, file, {
        cacheControl: '3600',
        upsert: true,
      });
  
    if (error) throw error;
    return data;
  };

export const handleUploadAndGetUrl = async (file, folderName) => {
    try {
      const uploadData = await uploadImage(file, folderName);
console.log("Image Bucket ",supabaseImgBucket);
      
      // Get the URL for a public bucket
      const { data } = supabase.storage.from(supabaseImgBucket).getPublicUrl(uploadData.path);
      
      return data.publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
    }
  };