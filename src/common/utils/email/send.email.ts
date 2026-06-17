import nodemailer from 'nodemailer';
import Mail from 'nodemailer/lib/mailer/index.js';
import { BadRequestException } from '../../Exceptions/doemin.exception.js';

import { APP_EMAIL, APP_EMAIL_PASSWORD, APPLICATION_NAME } from '../../../config/config';



export const sendEmail = async ({
    to,
    cc,
    bcc,
    html,
    subject,
    attachments = []
}: Mail.Options): Promise<void> => {

   
    if (!to && !cc && !bcc) {
        throw new BadRequestException("Invalid recipient");
    }

    if (!(html as string)?.length && !attachments?.length) {
        throw new BadRequestException("Invalid mail content");

    }
    console.log("APP_EMAIL =", APP_EMAIL);
console.log("APP_EMAIL_PASSWORD =", APP_EMAIL_PASSWORD);
    
    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: APP_EMAIL,
            pass: APP_EMAIL_PASSWORD, 
        },
    });

 
    const info = await transporter.sendMail({
    
        from: `"${APPLICATION_NAME}"<${APP_EMAIL}>`,
        to,
        cc,
        bcc,
        subject,
        html,
        attachments
    });


    console.log("message_Send" , info.messageId);

     
}