import { CompleteMultipartUploadCommand, CompleteMultipartUploadCommandInput, DeleteObjectCommand, DeleteObjectCommandOutput, DeleteObjectsCommand, DeleteObjectsCommandOutput, GetObjectCommand, GetObjectCommandOutput, ObjectCannedACL, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import {
    APPLICATION_NAME,
    AWS_ACCESS_KEY_ID,
    AWS_BUCKET_NAME,
    AWS_EXPIRES_IN,
    AWS_REGION,
    AWS_SECRET_ACCESS_KEY
} from "../../config/config";
import { randomUUID } from "crypto";
import { BadRequestException } from "../Exceptions/doemin.exception.js";
import { StorageApproachEnum } from "../Enums/multer.enum.js";
import { createReadStream } from "fs";
import { Upload } from "@aws-sdk/lib-storage";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import path from "path";
import { object } from "zod";

export class S3Service {

    private client: S3Client;

    constructor() {
        this.client = new S3Client({
            region: AWS_REGION,
            credentials: {
                accessKeyId: AWS_ACCESS_KEY_ID,
                secretAccessKey: AWS_SECRET_ACCESS_KEY
            }
        });
    }

    async uploadAsset({
          storageApproach=StorageApproachEnum.MEMMORY,
        Bucket = AWS_BUCKET_NAME,
        path = "general",
        file,
        ACL = ObjectCannedACL.private,
        ContentType
    }: {
          storageApproach?:StorageApproachEnum,
        Bucket?: string,
        path?: string,
        file: Express.Multer.File,
        ACL?: ObjectCannedACL,
        ContentType?: string
    }) {

        const command = new PutObjectCommand({
            Bucket,
            Key: `${APPLICATION_NAME}/${path}/${randomUUID()}__${file.originalname}`,
            ACL,
            Body:storageApproach ===  StorageApproachEnum.MEMMORY? file.buffer :createReadStream(file.path),
            ContentType: file.mimetype || ContentType
        });

        if (!command.input?.Key) {
            throw new BadRequestException("Fail to upload this asset");
        }

        console.log(command);

        await this.client.send(command);

        return command.input.Key;
    }


    async uploadLargeAsset({
          storageApproach=StorageApproachEnum.DISK,
        Bucket = AWS_BUCKET_NAME,
        path = "general",
        file,
        ACL = ObjectCannedACL.private,
        ContentType
    }: {
          storageApproach?:StorageApproachEnum,
        Bucket?: string,
        path?: string,
        file: Express.Multer.File,
        ACL?: ObjectCannedACL,
        ContentType?: string
    }):Promise<CompleteMultipartUploadCommandInput>{

       const UploadFile = new Upload({
      client:this.client,
      params:{
         Bucket,
            Key: `${APPLICATION_NAME}/${path}/${randomUUID()}__${file.originalname}`,
            ACL,
            Body:storageApproach ===  StorageApproachEnum.MEMMORY? file.buffer :createReadStream(file.path),
            ContentType: file.mimetype || ContentType
      }
       })


      UploadFile.on("httpUploadProgress", (progress) => {
    console.log(progress);
    console.log(`File Upload is ${((progress.loaded as number) / (progress.total as number)) * 100 }%`);
})

      return  await UploadFile.done()
    }
    async uploadAssets({
    storageApproach = StorageApproachEnum.MEMMORY,
    Bucket = AWS_BUCKET_NAME,
    path = "general",
    files,
    ACL = ObjectCannedACL.private,
    ContentType
}: {
    storageApproach?: StorageApproachEnum,
    Bucket?: string,
    path?: string,
    files: Express.Multer.File[],
    ACL?: ObjectCannedACL,
    ContentType?: string
}): Promise<string[]> {

    const urls = await Promise.all(
        files.map(async (file) => {
            return await this.uploadAsset({ Bucket, path, file, ACL, ContentType });
        })
    )

    return urls
}


async createPreSignedUploadLink({
    Bucket = AWS_BUCKET_NAME,
    path = "general",
    expiresIn = AWS_EXPIRES_IN,
    ContentType,
    Originalname
}: {
    Bucket?: string,
    path?: string,
    expiresIn?: number,
    ContentType: string,
    Originalname: string
}): Promise<{ url: string, Key: string }> {

    const command = new PutObjectCommand({
        Bucket,
        Key: `${APPLICATION_NAME}/${path}/${randomUUID()}__${Originalname}`,
        ContentType
    })

    if (!command.input?.Key) {
        throw new BadRequestException("Fail to upload this asset")
    }
    const url = await getSignedUrl(this.client, command, { expiresIn })
    
    return { url, Key: command.input.Key as string }
}



async createPreSignedFetchLink({
    Bucket = AWS_BUCKET_NAME,
    key ,  
    expiresIn = AWS_EXPIRES_IN,
    fileName,
    download
    
}: {
    Bucket?: string,
     key:string
    expiresIn?: number,
     fileName?:string,
    download:string
 
}): Promise<string> {

    const command = new GetObjectCommand({
        Bucket,
        Key,
        ResponseContentDisposition:download === "true" ? `"attachment"; filename = "${fileName || key.split ("/" ).pope()
        }" ` : undefined
        
    })

    const url = await getSignedUrl(this.client, command, { expiresIn })
    
    return url
}

async getAsset({
    Bucket = AWS_BUCKET_NAME,
    Key
}: {
    Bucket?: string,
    Key: string,
}): Promise<GetObjectCommandOutput> {

    const command = new GetObjectCommand({
        Bucket,
        Key,
    })

    return await this.client.send(command);
}


async deleteAsset({
    Bucket = AWS_BUCKET_NAME,
    Key
}: {
    Bucket?: string,
    Key: string,
}): Promise<DeleteObjectCommandOutput> {

    const command = new DeleteObjectCommand({
        Bucket,
        Key,
    })

    return await this.client.send(command);
}



async deleteAssets({
    Bucket = AWS_BUCKET_NAME,
    Key
}: {
    Bucket?: string,
    Key:{key:string},
}): Promise<DeleteObjectsCommandOutput> {

    const command = new DeleteObjectsCommand({
        Bucket,
        Delete:{
            objects:Key,
            quiet:false
        },
    })

    return await this.client.send(command);
}

}

export const s3servies = new S3Service();