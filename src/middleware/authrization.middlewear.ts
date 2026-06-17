import { NextFunction, Request, Response } from "express"
import { RoleEnum } from "../common/Enums";
import { ForbiddenException } from "../common/Exceptions";

export const authorization = (accessRoles: RoleEnum[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!accessRoles.includes(req.user.role)) {
            throw new ForbiddenException("Not authorized account")
        }
        return next()
    }
}