import { applicationException } from "./application.exception.js"


export class BadRequestException  extends applicationException {
    constructor(message:string = "BadRequest" , cause?:unknown){
        super(message , 400, cause )
    }
   
}
export class conflicetException  extends applicationException {
    constructor(message:string = "conflicet" , cause?:unknown){
        super(message , 409, cause)
    }
   
}
export class NotFoundException  extends applicationException {
    constructor(message:string = "NotFoundException" , cause?:unknown){
        super(message , 404, cause)
    }
   
}
export class UnauthorizedException  extends applicationException {
    constructor(message:string = "UnauthorizedException" , cause?:unknown){
        super(message , 401, cause)
    }
   
}
export class ForbiddenException  extends applicationException {
    constructor(message:string = "ForbiddenException" , cause?:unknown){
        super(message , 403, cause)
    }
   
}