import { GenderEnum, ProviderEnum, RoleEnum } from "../Enums"

export interface IUser {
    firstName: string;
    lastName: string;
    slug:string
    username?: string;
    email: string;
    password?: string;

    phone?: string;
    profilePicture?: string;
    profileCoverPictures?: string[];

    gender: GenderEnum;
    role: RoleEnum;
    provider: ProviderEnum;

    changeCredentialsTime?: Date;
    DOB?: Date;
    confirmEmail?: Date;

    createdAt?: Date;
    updatedAt?: Date;
    deletedAt?: Date;
    restoredAt?: Date;
    

    extra:{
        name:string  
    }
}