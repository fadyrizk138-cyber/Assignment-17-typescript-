
import { z} from 'zod'

export const genaralValidationFieldes = {
        email: z.email(),
        phone:z.string().regex(/^01[0125][0-9]{8}$/),
        otp:z.string({error:"otp is requerd"}).regex(/^[0-9]{6}$/),
        password: z.string().regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,16}$/, { message: "weak password" }),
           username: z.string({ error: "username is mandatory" }).min(2, { message: "min is 2 char" }).max(25, { message: "max is 25" }),
        confirmPassword: z.string()
    }
