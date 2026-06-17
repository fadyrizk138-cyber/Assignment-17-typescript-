
import  { Request , Response ,NextFunction ,Router } from "express";
import authServies from "./auth.servies";
import { successResponse } from "../../common/Response/Response.success";

import * as validators from "./auth.validation"
import { validation } from "../../middleware/validiation.middleware.js";









const router = Router()
router.post ("/login",validation(validators.login), 
async(req:Request ,res:Response, next:NextFunction ):Promise<Response>=>{  
    const data = await authServies.login(req.body, `S{req.protocol}://${req.host }`)
    return successResponse<{access_token:string  , refresh_token:string}>({res,data})
})



router.post ("/signup",
       validation(validators.signup),
        async(req:Request ,res:Response, next:NextFunction ): Promises<Response>=>{

        const data = await authServies.signup(req.body)
       return successResponse<any>({res, status: 201, data})
    
})

router.patch(
    "/confirm-email",
    validation(validators.confirmEmail),
    async (req, res, next) => {
        await authServies.confirmEmail(req.body)
        return successResponse({ res })
    }
)

router.patch(
    "/resend-confirm-email",
    validation(validators.resendConfirmEmail),
    async (req, res, next) => {
        await authServies.resendConfirmEmail(req.body)
        return successResponse({ res })
    })

    router.post("/signup/gmail", async (req, res, next) => {
  console.log(req.body);
  const { status, credentials } = await authServies.signupWithGmail(req.body.idToken, `${req.protocol}://${req.get('host')}`)
  return successResponse({ res, status, data: { credentials } })
})



export default router