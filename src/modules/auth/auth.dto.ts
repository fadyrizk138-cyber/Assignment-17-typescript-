import {z} from "zod"
import { confirmEmail, login, resendConfirmEmail, signup} from "./auth.validation"

/* export interface  IloginDto {
    email:string , 
    password:string
}
export interface ISignupDto extends IloginDto  {
    username:string , 
    password:string
} */

export type loginDto = z.infer<typeof login.body>
export type ConfirmEmailDto = z.infer<typeof confirmEmail.body>
export type ResendEmailDto = z.infer<typeof resendConfirmEmail.body>
export type SignupDto = z.infer<typeof signup.body>



