import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: "medcon-dam",
  api_key: "754889869584893",
  api_secret: "RhkGtH-1C8vUkjCDPIJDLgi9PF0",
});

export async function POST(req) {
  const { video } = await req.json();

  try {
    const result = await cloudinary.uploader.upload(video, {
      resource_type: 'video',
      folder: 'MedInteract',
    });

    return Response.json({ url: result.secure_url });
  } catch (error) {
    console.error(error);
    return Response.json({ error: 'Upload failed' }, { status: 500 });
  }
}
