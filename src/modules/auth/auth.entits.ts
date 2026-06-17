

export interface IloginResponse {email:string  , password:string}
export interface ISignupResponse extends IloginResponse {username:string  , _id:string}