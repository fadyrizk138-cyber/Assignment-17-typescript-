import type { Request } from "express"
import multer from "multer"
import { randomUUID } from "node:crypto"
import { tmpdir } from "node:os"
import { StorageApproachEnum } from "../../Enums"
import { fileFilter } from "./validateion.multer.js"
import { number } from "zod"


export const cloudFileUpload = ({
    storageApproach = StorageApproachEnum.MEMMORY,
    validation,
    maxSize=2 
}: {
    storageApproach?: StorageApproachEnum,
    validation?:string[],
    mixSize?:number
}) => {
   // const storage = multer.memoryStorage()
    const storage = storageApproach == StorageApproachEnum.MEMMORY ? multer.memoryStorage() : multer.diskStorage({
        destination: function (req: Request, file: Express.Multer.File, callback: (error: Error | null, destination: string) => void) {
            callback(null, tmpdir())
        },
        filename: function (req: Request, file: Express.Multer.File, callback: (error: Error | null, filename: string) => void) {
            callback(null, `${randomUUID()}__${file.originalname}`)
        },
    })
    return multer({ fileFilter:fileFilter(validation),storage ,limits:{fileSize:maxSize * 1024 *1024})
}