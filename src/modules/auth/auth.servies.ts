import { ConfirmEmailDto, LoginDto, ResendEmailDto, SignupDto } from "./auth.dto";
import { IUser } from "../../common/interfaces";
import { BadRequestException, conflicetException, NotFoundException } from "../../common/Exceptions";
import {UserRepository } from "../../DB/Repository";
import { compareHash, generateHash } from "../../common/utils/Security/hash.Security.js";
import { generateEncryption } from "../../common/utils/Security/encryption.security.js";
import { sendEmail } from "../../common/utils/email/send.email.js";
import { emailTemplate } from "../../common/utils/email/templete.email.js";
import { redisService, RedisService } from "../../common/services/redis.servies.js";
import { emailEvent } from "../../common/utils/email/envent.email.js";
import { EmailEnum } from "../../common/Enums/email.enum.js";
import { createRandomOtp } from "../../common/utils/otp.utils.js";
import { ProviderEnum } from "../../common/Enums/user.enum.js";
import { TokenService} from "../../common/services/token.servies.js";
import { CLIENT_IDS } from "../../config/config.js";
import { OAuth2Client } from "google-auth-library/build/src/auth/oauth2client.js";
import { TokenPayload } from "google-auth-library/build/src/auth/loginticket.js";


export class AuthenticationService {
    private  readonly userRepository: UserRepository<IUser>;
    private  readonly redis:RedisService;
    private readonly tokenservies:TokenService
    constructor() {
        this.userRepository = new UserRepository()
        this.tokenservies = new TokenService()
        this.redis = redisService
    }

public async login(inputs: LoginDto, issuer: string):Promise<{access_token:string, refresh_token:string}> {
    const { email, password } = inputs;
    const user = await this.userRepository.findOne({
        filter: {
            email,
            provider: ProviderEnum.SYSTEM,
           confirmEmail: { $exists: true}
        
        },
        
      
    });
    if (!user) {
      console.log({user});
        throw new  NotFoundException('Invalid login credentials');
        
    }



    if (! await compareHash({ plaintext: password, cipherText: user.password })) {
        throw new NotFoundException('Invalid login credentials');
    }

    return await this.tokenservies.createLoginCredentials(user , issuer)
}


    private async sendEmailOtp({ email, subject, title }: { email: string, subject:EmailEnum , title: string }) {
        console.log({sendEmail});
    const isBlockedTTL = await this.redis.ttl(this.redis.blockOtpKey({ email , subject }))
    if (isBlockedTTL > 0) {
        throw new BadRequestException(`Sorry we cannot request new otp while are blocked please try again after ${isBlockedTTL}`)
    }

    const remainingOtpTTL = await this.redis.ttl(this.redis.otpKey({ email  , subject}))
    if (remainingOtpTTL > 0) {
        throw new BadRequestException(`Sorry we cannot request new otp while current orp still active please try again after ${remainingOtpTTL}`)
    }


    const maxTrial = await this.redis.get(this.redis.maxAttemptOtpKey({ email, subject }))
    if (maxTrial >= 100) {
        await this.redis.set({
            key: this.redis.blockOtpKey({ email, subject }),
            value: 1,
            ttl: 60
        })
        throw new BadRequestException( `you have reached the max trial` )
    }
    const code =createRandomOtp()
await this.redis.set({
    key: this.redis.otpKey({ email, subject }),
    value: await generateHash({ plaintext: `${code}` }),
    ttl: 60*5
})

emailEvent.emit("sendEmail", async () => {
    await sendEmail({
        to: email,
          subject: "OTP Verification",
        html: emailTemplate({ code, title })
    })

    await this.redis.incr(this.redis.maxAttemptOtpKey({ email, subject }))
})
}

 public async signup({email , username ,password ,phone }: SignupDto): Promise<IUser> {
        const checkUserExist = await this.userRepository.findOne({
            filter:{email},
            projection:"email",
            options:{lean:false}
        })
        if (checkUserExist) {
           /*  checkUserExist.email="Dew"*/
            await checkUserExist.save() 
            throw new conflicetException("Email is Exsit")
            
        }
        const user = await this.userRepository.createOne({
            data:{email 
                , username
                 ,password: await generateHash({plaintext:password}),
                 phone : phone? await generateEncryption(phone):undefined
                }    
        })
        if (!user) {
            throw new BadRequestException("Fail")
        }

     
    
        // await sendEmail({to:email , subject:"confirm_email", html:emailTemplate({code:455455, title:"verify Account"})})
   
        await this.sendEmailOtp({email , subject:EmailEnum.CONFIRM_EMAIL, title:"verify Email"})
        return user.toJSON()
        
      }

    public async confirmEmail({ email, otp }: ConfirmEmailDto) {

    const hashOtp = await this.redis.get(this.redis.otpKey({ email, subject: EmailEnum.CONFIRM_EMAIL }))
    
    if (!hashOtp) {
        throw new NotFoundException("Expired otp")
    }

    const account = await this.userRepository.findOne({

     filter: { email,  confirmEmail: { $exists: false } , provider: ProviderEnum.SYSTEM }
    })
    if (!account) {
        throw new NotFoundException("Fail to find matching account" )
    }

    if (!await compareHash({ plaintext: otp, cipherText: hashOtp })) {
        throw new conflicetException("Invalid otp" )
    }

    account.confirmEmail = new Date();
    await account.save()

    await this.redis.deleteKey(await this.redis.keys(this.redis.otpKey({ email })))
    return;
}
public async resendConfirmEmail({ email }: ResendEmailDto) {

    const account = await this.userRepository.findOne({
        filter: { email, confirmEmail: { $exists: false }, provider: ProviderEnum.SYSTEM}
    })
    console.log(email);
    if (!account) {
        throw new NotFoundException("Fail to find matching account")
    } 

    await this.sendEmailOtp({ email, subject: EmailEnum.CONFIRM_EMAIL, title: "Verify Email" })

    return;
}


    private async verifyGoogleAccount(idToken: string): Promise<TokenPayload> {
  const client = new OAuth2Client();
  const ticket = await client.verifyIdToken({
    idToken,
    audience: CLIENT_IDS,
  });
  const payload = ticket.getPayload();
  if (!payload?.email_verified) {
    throw new BadRequestException("Invalid token payload")
  }
  return payload
}

async loginWithGmail(idToken: string, issuer: string) {

  const payload = await this.verifyGoogleAccount(idToken)

  const user = await this.userRepository.findOne({
    filter: {
      email: payload.email as string,
      provider: ProviderEnum.GOOGLE
    }
  })
  if (!user) {
    throw new NotFoundException("Invalid account provider or not register account")
  }

  return await this.tokenservies.createLoginCredentials(user, issuer);
}


async signupWithGmail(idToken: string, issuer: string) {

  const payload = await this.verifyGoogleAccount(idToken)
  const checkExist = await this.userRepository.findOne({
    filter: {
      email: payload.email as string
    }
  })
  
  console.log({ checkExist });
  if (checkExist) {
    if (checkExist.provider !== ProviderEnum.GOOGLE) {
      throw new conflicetException("Invalid account provider")
    }
    return { status: 200, credentials: await this.loginWithGmail(idToken, issuer) };
  }

  const account = await this.userRepository.createOne({
    data: {
      firstName: payload.given_name as string,
      lastName: payload.family_name as string,
      email: payload.email as string,
      profilePicture: payload.picture as string,
      confirmEmail: new Date(),
      provider: ProviderEnum.GOOGLE
    }
  })
  return { status: 201, credentials: await this.tokenservies.createLoginCredentials(account, issuer) };
}
    
    
    
    }

export default new AuthenticationService()


