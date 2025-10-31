import { HttpError } from "@aathiraa/common/dist/middlewares/error.middleware";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import errorMessage from "../lang/error.message";
import s3Client from "../configs/s3.clint";

export default async function (storage: any) {
  const response = await s3Client.send(new PutObjectCommand(storage));
  if (response["$metadata"].httpStatusCode == 200) {
    return `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${storage.Key}`;
  } else {
    throw new HttpError(errorMessage.UPLOAD_FAILED, 401);
  }
}
