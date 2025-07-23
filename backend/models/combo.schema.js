import {  Schema } from "mongoose";
import mongoose from "mongoose";
import { Product } from "./product.schema.js";


const comboSchema = new Schema({
    products: [
        {
          type: Schema.Types.ObjectId,
          ref: "Product"
        }
      ],
    price:{
        type:String,
        required:true
    },
    quantity:{
        type:Number,
        required:true
    },
    images:{
        type:['String'],
        required:true
    },

},
    {
        timestamps:true
    })


export const Combo = mongoose.model("Combo",comboSchema)


