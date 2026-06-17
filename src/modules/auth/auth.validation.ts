import {  z } from 'zod';
import { genaralValidationFieldes } from '../../common/Validation/genaral.Validation.js';





export const resendConfirmEmail = {
    body: z.strictObject({
        email: genaralValidationFieldes.email,
    })
}

export const confirmEmail = {
    body: resendConfirmEmail.body.extend({
        email: genaralValidationFieldes.email,
      otp: genaralValidationFieldes.otp,
    })
}

export const login = {
    body: z.strictObject({
        password:genaralValidationFieldes.password ,
        email:genaralValidationFieldes.email
    })
}


export const signup = {
    body: login.body.extend({
        username:genaralValidationFieldes.username ,
        phone:genaralValidationFieldes.phone.optional() ,
        confirmPassword:genaralValidationFieldes.confirmPassword
    }).refine((data) => {
        return data.password === data.confirmPassword
    }, { message: 'password mismatch with confirm password' })

    .superRefine((data, ctx) => {
        if (data.confirmPassword !== data.password) {
            ctx.addIssue({
                path: ['confirmPassword'],
                message: "password mismatch with confirm password",
                code: "custom"
            })
           
        }

    })
}