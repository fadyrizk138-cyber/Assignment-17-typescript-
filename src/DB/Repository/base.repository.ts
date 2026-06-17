
import { AnyKeys, CreateOptions, DeleteResult, FlattenMaps, HydratedDocument, Model,  PopulateOptions, ProjectionType,  QueryFilter, QueryOptions, ReturnsNewDoc, Types, UpdateQuery, UpdateResult, UpdateWithAggregationPipeline } from "mongoose";
import { IUser } from "../../common/interfaces/user.interfaces.js";


export  abstract class DatabaseRepository<TRowDoc> {

    constructor(protected readonly model: Model<TRowDoc>) { }

    async create({
        data
       
    }: {
        data:AnyKeys<TRowDoc>[],
    }): Promise<HydratedDocument<TRowDoc>[]> 
       
    
    async create({
        data,
        options
    }: {
        data:AnyKeys<TRowDoc>[],
        options?: CreateOptions | undefined
    }): Promise<HydratedDocument<TRowDoc>[]> 
 
    async create({
        data,
        options
    }: {
        data:AnyKeys<TRowDoc>[],
        options?: CreateOptions | undefined
    }): Promise<HydratedDocument<TRowDoc>[]> {
        return await this.model.create(data as any, options)
    }


//createone
async createOne({
    data
}: {
    data: AnyKeys<TRowDoc>
}): Promise<HydratedDocument<TRowDoc>>

async createOne({
    data,
    options
}: {
    data: AnyKeys<TRowDoc>,
    options?: CreateOptions
}): Promise<HydratedDocument<TRowDoc>>

async createOne({
    data,
    options
}: {
    data: AnyKeys<TRowDoc>,
    options?: CreateOptions
}): Promise<HydratedDocument<TRowDoc>> {
    const doc = await this.model.create(data as any, options)
    return doc as HydratedDocument<TRowDoc>
}


     async insertMany({
        data,
    }: {
        data:AnyKeys<TRowDoc>[],
    }): Promise<HydratedDocument<TRowDoc>[]> {
        return await this.model.insertMany(data as any,) as HydratedDocument<TRowDoc>[]
    }

//Find
async findOne({
    filter,
    projection,
    options 
}:{
    filter?:QueryFilter<TRowDoc>,
    projection?:ProjectionType<TRowDoc> | null | undefined,
    options?:QueryOptions<TRowDoc> & {lean:false} | null | undefined,
}):Promise<HydratedDocument<IUser> | null >


async findOne({
    filter,
    projection,
    options 
}:{
    filter?:QueryFilter<TRowDoc>,
    projection?:ProjectionType<TRowDoc> | null | undefined,
    options?:QueryOptions<TRowDoc> &{lean:true}| null | undefined,
}):Promise<null | FlattenMaps<IUser>> 


async findOne({
    filter,
    projection,
    options 
}:{
    filter?:QueryFilter<TRowDoc>,
    projection?:ProjectionType<TRowDoc> | null | undefined,
    options?:QueryOptions<TRowDoc> | null | undefined,
}):Promise<any> {
    const doc = this.model.findOne(filter , projection)
    if(options?.populate) doc.populate(options.populate as PopulateOptions[])
    if(options?.lean) doc.lean(options.lean)
        return await doc.exec() 
}

//find



async find({
    filter,
    projection,
    options 
}:{
    filter?:QueryFilter<TRowDoc>,
    projection?:ProjectionType<TRowDoc> | null | undefined,
    options?:QueryOptions<TRowDoc> | null | undefined,
}):Promise<HydratedDocument<TRowDoc> >{
    const doc = this.model.find(filter , projection)
    if(options?.populate) doc.populate(options.populate as PopulateOptions[])
    if(options?.lean) doc.lean(options.lean)
        return await doc.exec() 
}

//find _id
async findId({
    _id,
    projection,
    options 
}:{
    _id?:Types.ObjectId,
    projection?:ProjectionType<TRowDoc> | null | undefined,
    options?:QueryOptions<TRowDoc> & {lean:false} | null | undefined,
}):Promise<HydratedDocument<IUser> | null >


async  findId({
    _id,
    projection,
    options 
}:{
        _id?:Types.ObjectId,
    projection?:ProjectionType<TRowDoc> | null | undefined,
    options?:QueryOptions<TRowDoc> &{lean:true}| null | undefined,
}):Promise<null | FlattenMaps<IUser>> 


async  findId({
    _id,
    projection,
    options 
}:{
        _id?:Types.ObjectId,
    projection?:ProjectionType<TRowDoc> | null | undefined,
    options?:QueryOptions<TRowDoc> | null | undefined,
}):Promise<any> {
    const doc = this.model.findById(_id , projection)
    if(options?.populate) doc.populate(options.populate as PopulateOptions[])
    if(options?.lean) doc.lean(options.lean)
        return await doc.exec() 
}






 //Update
 async findOneAndUpdate({
    filter,
    update,
    options={new:true}
}: {
    filter: QueryFilter<TRowDoc>,
    update: UpdateQuery<TRowDoc> | UpdateWithAggregationPipeline,
    options?: QueryOptions<TRowDoc> & ReturnsNewDoc | null
}): Promise<HydratedDocument <TRowDoc> | null> {
    return await this.model.findOneAndUpdate(filter, update, options)
}


 async findByIdAndUpdate({
    _id,
    update,
    options={new:true}
}: {
    _id: Types.ObjectId,
    update: UpdateQuery<TRowDoc> | UpdateWithAggregationPipeline,
    options?: QueryOptions<TRowDoc> & ReturnsNewDoc | null
}): Promise<HydratedDocument <TRowDoc> | null> {
    return await this.model.findByIdAndDelete(_id, update, options)
}


async updateOne({
    filter,
    update,
    options
}: {
    filter: QueryFilter<TRawDoc>,
    update: UpdateQuery<TRawDoc> | UpdateWithAggregationPipeline,
    options?: UpdateOptions | null
}): Promise<UpdateResult> {
    return await this.model.updateOne(filter, update, options)
}

async updateMany({
    filter,
    update,
    options
}: {
    filter: QueryFilter<TRowDoc>,
    update: UpdateQuery<TRowDoc> | UpdateWithAggregationPipeline,
    options?: UpdateOptions | null
}): Promise<UpdateResult> {
    return await this.model.updateMany(filter, update, options)
}




//delete

 async findOneAndDelete({
    filter,
}: {
    filter: QueryFilter<TRowDoc>
}): Promise<HydratedDocument <TRowDoc> | null> {
    return await this.model.findOneAndDelete(filter)
}

 async findByIdAndDelete({
    _id,
}: {
    _id: Types.ObjectId
}): Promise<HydratedDocument <TRowDoc> | null> {
    return await this.model.findByIdAndDelete(_id)
}


async deleteOne({
    filter, 
}: {
    filter: QueryFilter<TRowDoc>,
   
}): Promise<DeleteResult> {
    return await this.model.deleteOne(filter)
}

async deleteMany({
    filter,
  
}: {
    filter: QueryFilter<TRowDoc>,
   
}): Promise<DeleteResult> {
    return await this.model.deleteOne(filter)
}


} 