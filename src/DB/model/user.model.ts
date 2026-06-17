import { model, models ,Schema } from "mongoose"
import { GenderEnum, ProviderEnum, RoleEnum } from "../../common/Enums/user.enum.js"
import { IUser } from "../../common/interfaces/user.interfaces"
import { BadRequestException } from "../../common/Exceptions/doemin.exception.js"
import { generateHash } from "../../common/utils/Security/hash.Security.js"
import { generateEncryption } from "../../common/utils/Security/encryption.security.js"
import { string } from "zod"




const userSchema = new Schema<IUser>({
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    slug: { type: String, required: true },

    email: { type: String, required: true, unique: true },
    password: {
        type: String,
        required: function () {
            return this.provider== ProviderEnum.SYSTEM
        }
    },

    phone: { type: String },
    profilePicture: { type: String },
    profileCoverPictures: { type: [String] },

    gender: { type: Number, enum: GenderEnum, default: GenderEnum.MALE },
    role: { type: Number, enum: RoleEnum, default: RoleEnum.USER },
    provider: { type: Number, enum: ProviderEnum, default: ProviderEnum.SYSTEM },

    changeCredentialsTime: { type: Date },
    DOB: { type: Date },
    deletedAt: { type: Date },
    restoredAt: { type: Date },
    confirmEmail: { type: Date },
      extra:{
        name:string 
      }
},{
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
    strict: true,
    strictQuery: true,
    collection: "SOCIAL_APP_USERS"
})


userSchema.virtual("username").set(function (value: string) {
    const [firstName, lastName] = value.split(" ") || []
    this.firstName = firstName as string;
    this.lastName = lastName as string;
    this.slug=value.replaceAll(/\s+/g , "-")
}).get(function(){
    return `${this.firstName} ${this.lastName}`
})
/* 
userSchema.pre("save", async function () {
  console.log("Pre one ", this); */
  //console.log(this.modifiedPaths(), this.isModified("password"));
 // console.log(this.directModifiedPaths());
  //console.log(this.isSelected("extra.name"));
 // console.log(this.isInitinit("email"));
 // console.log(this.isInit("gender"));

  /* if (this.isModified("password")) {
    this.password = await generateHash({ plaintext: this.password })
  }
  if (this.phone && this.isModified("phone")) {
    this.phone = await generateEncryption(this.phone)
  }
})

userSchema.post("save", async function () {
  console.log("post one ", this);
})
 */

/* 
userSchema.pre("save", function () {
  console.log("Pre two ", this);
})

userSchema.post("save", function (doc, next) {
  console.log("POST SAVE ", this);
  next()

})
userSchema.post("validate", function (doc, next) {
  console.log("pre validate ");
})

userSchema.post("save", function () {
  console.log("POST SAVE 2");

})


userSchema.pre("validate", function () {
  console.log("Pre one ", this);
   if (this.password && this.provider==ProviderEnum.GOOGLE) {
    throw new BadRequestException("google acount not hoad password") 
 }
})


userSchema.post("validate", function () {
  console.log("Post validate  ", this);
  if (!this.slug || this.slug.includes(" ")) {
    throw new BadRequestException("invalid slug format")
    
  }
}) */

 
  userSchema.pre("findOne",function(){
    console.log(this);   
      console.log(this.getFilter());
      console.log(this.getQuery());
      
  })   

export const UserModel = models.User || model<IUser>("User", userSchema)