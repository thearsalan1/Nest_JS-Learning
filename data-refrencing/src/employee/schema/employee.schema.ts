import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Schema as mongoose } from "mongoose";
import { Profile } from "./profile.schema";

@Schema()
export class Employee extends Document {
  @Prop()
  name!:String

  @Prop({type:mongoose.Types.ObjectId,ref:'Profile'})
  profile!:Profile
}

export const employeeSchema = SchemaFactory.createForClass(Employee)