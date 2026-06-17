import { FACEBOOK, INSTAGRAM, TWITTER } from "../../../config/config.js";



export const emailTemplate = ({ title, code }:{title:string , code:number}): string => {
    return `<!DOCTYPE html>
<html>
<head>
    <link rel="stylesheet" href="https://stackpath.bootstrapcdn.com/font-awesome/4.7.0/css/font-awesome.min.css">
    <style type="text/css">
        body { background-color: #88BDBF; margin: 0px; font-family: sans-serif; }
    </style>
</head>
<body style="margin:0px;">
    <table border="0" width="50%" style="margin:auto; padding:30px; background-color: #F3F3F3; border:1px solid #630E2B;">
        <tr>
            <td>
                <table border="0" width="100%">
                    <tr>
                        <td>
                            <h1>
                                <img width="100px" src="https://res.cloudinary.com/ddajommsw/image/upload/v1670702280/Group_35052_icaysu.png" alt="Logo"/>
                            </h1>
                        </td>
                        <td style="text-align: right;">
                            <p style="text-align: right;">
                                <a href="http://localhost:4200/#/" target="_blank" style="text-decoration: none;">View In Website</a>
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
        <tr>
            <td>
                <table border="0" cellpadding="0" cellspacing="0" style="text-align:center; width:100%; background-color: #fff;">
                    <tr>
                        <td style="background-color:#630E2B; height:100px; font-size:30px; color:#fff; padding: 10px;">
                            <h2>${title}</h2>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 30px 10px;">
                            <p style="font-size: 18px; color: #333;">Your verification code is:</p>
                            <h1 style="font-size: 40px; letter-spacing: 5px; color: #630E2B; margin: 10px 0;">${code}</h1>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 20px; background-color: #F3F3F3;">
                            <p style="margin: 0 0 10px 0; color: #666;">Follow us on social media:</p>
                            <a href="${FACEBOOK}" target="_blank" style="margin: 0 10px; text-decoration: none; color: #630E2B;">Facebook</a> | 
                            <a href="${INSTAGRAM}" target="_blank" style="margin: 0 10px; text-decoration: none; color: #630E2B;">Instagram</a> | 
                            <a href="${TWITTER}" target="_blank" style="margin: 0 10px; text-decoration: none; color: #630E2B;">Twitter</a>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`;
};