 import express from 'express'
import { authRouter, userRouter } from './modules/index.js';
import { globalErrorHandling } from './middleware/error.middleware.js';
import { PORT } from './config/config.js';
import connectDB from './DB/connection.database.js';
import { redisService } from './common/services/redis.servies.js';
import { successResponse } from './common/Response/Response.success.js';
import { s3servies } from './common/services/s3.servies.js';
import {pipeline} from 'node:stream'
import {promisify} from 'node:util'

const s3writeStream = promisify(pipeline)

const bootstrap = async():Promise<void> =>{
    console.log("Application bootstrap successfuly❤️");
   const app : express.Express= express()


     app.use(express.json())

     app.get("/" , (req:express.Request , res:express.Response ,next:express.NextFunction)=>{
      res.status(200).json({message:`lanf page`}) 
     })



     app.use("/auth" , authRouter)
     app.use("/user" , userRouter)

     app.get("/uploads/*path", async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const { download, fileName } = req.query as { download: string, fileName: string }
    const { path } = req.params as { path: string[] }
    const Key = path.join("/")
    
    const { Body, ContentType } = await s3servies.getAsset({ Key })
    console.log({ Body, ContentType });
    
    res.setHeader(
        "Content-Type",
        ContentType || "application/octet-stream"
    );
    
    res.set("Cross-Origin-Resource-Policy", "cross-origin");
    
    if (download === "true") {
        res.setHeader("Content-Disposition", `attachment; filename="${fileName || Key.split("/").pop()}"`); // only apply it for download
    }
    
    return await s3writeStream(Body as NodeJS.ReadableStream, res)
})



    app.get("/pre-signed/*path", async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const { download, fileName } = req.query as { download: string, fileName: string }
    const { path } = req.params as { path: string[] }
    const url = await s3servies.createPreSignedFetchLink({key,download , fileName })
    const Key = path.join("/")
     
    return successResponse({res , date:{url}})
})




     app.get("/*dummy" , (req:express.Request , res:express.Response ,next:express.NextFunction)=>{
      res.status(404).json({message:`invalid application`} ) 
     })
   
     app.use(globalErrorHandling)

     await connectDB()
     await redisService.connect()


   /*   try {
             const user = await new UserModel({
  username: "fady rizk",
  password: "867687",
  email: `${Date.now()}@gmail.com`,
  phone:"01278565293",
    extra:{
        name:"lol lol " 
    }
  //provider:ProviderEnum.GOOGLE
}).save({validateBeforeSave:true})
        
     } catch (error) {
        console.log(error);
        
     } */

 /*        
try {
  const userRepository = new UserRepository()
  const user = await userRepository.findOne({filter: {gender:GenderEnum.MALE,
    isDleted:{$exists:false} */
 paranoid:false
 // },})
//} catch (error) {
  //console.log(error);
//}
     


    app.listen(PORT,()=>{
        console.log(`server is running on ${PORT}`); 
    })
}


export default bootstrap