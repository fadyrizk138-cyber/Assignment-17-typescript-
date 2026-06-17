import { HydratedDocument } from "mongoose";
import { IUser } from "../../common/interfaces/user.interfaces.js";
import { redisService, RedisService } from "../../common/services/redis.servies.js";
import { TokenService } from "../../common/services/token.servies.js";
import { LogoutEnum } from "../../common/Enums/token.enum.js";
import { ACCESS_TOKEN_EXPIRES_IN, REFRESH_TOKEN_EXPIRES_IN } from "../../config/config.js";
import { conflicetException } from "../../common/Exceptions/doemin.exception.js";
import { S3Service, s3servies } from "../../common/services/s3.servies.js";
import { StorageApproachEnum } from "../../common/Enums/multer.enum.js";



class  Userservies{

    private readonly redis = RedisService
    private readonly tokenservies=TokenService
    private readonly   s3:S3Service
    constructor(){   
        this.redis = redisService
        this.tokenservies = new TokenService()
        this.s3=s3servies
    }
     


    async profileCoverImages(files: Express.Multer.File[], user: HydratedDocument<IUser>) {
    const oldUrls = user.profileCoverPictures
    
    const urls = await this.s3.uploadAssets({
        files,
        path: `Users/${user._id.toString()}/Profile/Cover`,
        storageApproach: StorageApproachEnum.DISK,
        uploadApproach: UploadApproachEnum.SMALL
    })
    
    user.profileCoverPictures = urls
    await user.save()
    
    if (oldUrls?.length) {
        await this.s3.deleteAssets({
            Keys: oldUrls.map(ele => { return { Key: ele } })
        })
    }
    
    return user.toJSON()
}
  
async profileImage({ ContentType, Originalname }: { ContentType: string, Originalname: string }, user: HydratedDocument<IUser>) {
    const oldPic = user.profilePicture
    
    const { url, Key } = await this.s3.createPreSignedUploadLink({
        path: `Users/${user._id.toString()}/Profile`,
        ContentType,
        Originalname
    })
    
    user.profilePicture = Key as string
    await user.save()
    
    if (oldPic) {
        await this.s3.deleteAsset({ Key: oldPic }) 
    }
    
    return { user, url }
}


       
  
    async profile(user:HydratedDocument<IUser>):Promise<any>{
        return user.toJSON() 
    }

    async logout({ flag }: { flag: LogoutEnum }, user: HydratedDocument<IUser>, { jti, iat, sub }: { jti: string, iat: number, sub: string }): Promise<number> {
  let status = 200
  switch (flag) {
    case LogoutEnum.ALL:
      user.changeCredentialsTime = new Date()
      await user.save()
      await this.redis.deleteKey(await this.redis.keys(this.redis.baseRevokeTokenKey(sub)))
      break;
    default:
      await this.tokenservies.createRevokeToken({
        userId: sub,
        jti,
        ttl: iat + REFRESH_TOKEN_EXPIRES_IN
      })
      status = 201
      break;
  }

  return status
}


async rotateToken(user: HydratedDocument<IUser>, { sub, jti, iat }: { jti: string, iat: number, sub: string }, issuer: string) {

  if ((iat + ACCESS_TOKEN_EXPIRES_IN) * 1000 >= Date.now() + (30000)) {
    throw new conflicetException("Current access token still valid")
  }
  
  await this.tokenservies.createRevokeToken({
    userId: sub,
    jti,
    ttl: iat + REFRESH_TOKEN_EXPIRES_IN
  })
  
  return await this.tokenservies.createLoginCredentials(user, issuer)
}
    
}

export default new Userservies()