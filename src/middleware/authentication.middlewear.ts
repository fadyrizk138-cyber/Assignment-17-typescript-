import { type NextFunction, type Request, type Response } from "express"
import { UnauthorizedException } from "../common/Exceptions";
import { TokenService } from "../common/services";
import { TokenTypeEnum } from "../common/Enums";



export const authentication = (tokenType: TokenTypeEnum = TokenTypeEnum.ACCESS) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        const tokenService = new TokenService()
        console.log(req.headers.authorization);
        const [key, credential] = req.headers?.authorization?.split(" ") || [];
        console.log({ key, credential });
      if (!key || !credential) {
          throw new UnauthorizedException('Missing authorization')
        }
        switch (key) {
            case 'Basic':
                break;
            default:
             const{ decoded ,user}  = await tokenService.decodeToken({ token: credential, tokenType })
             req.user = user,
             req.decoded = decoded
                break;
        }

        next()
    }
}