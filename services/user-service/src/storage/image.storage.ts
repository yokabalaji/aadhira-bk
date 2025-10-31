export default class ImageStorage {
    private Bucket;
    private Key;
    private Body;
    private ContentType;
    constructor(file: any, Folder: string) {
      this.Bucket = process.env.AWS_BUCKET_NAME || "default-bucket";
      this.Key = `${Folder}/${Date.now().toString()}.webp`;
      this.Body = file;
      this.ContentType = "image/webp";
    }
  }
  