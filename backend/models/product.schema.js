import mongoose,{Schema} from "mongoose";
import slugify from "slugify";



const variantSchema = new Schema({
    weight:{
        type:Number,
        requried:true
    },
    price:{
        type:Number,
        required:true
    },
    selling_price:{
        type:Number,
        required:true
    },
    stock:{
        type:Number,
        required:true
    }
})


const productShema= new Schema({
    title:{
        type:String,
        required:true
    },
    description:{
        type:String,
        required:true
    },
    brand:{
        type:String,
        required:true
    },
    category:{
        type:String,
        required:true
    },
    
    slug:{
        type:String,
        
    },
    sku_id:{
        type:String,
        required:true,
        unique:true
    },
    images:{
        type:['String'],
        required:true
    },
    variants:[variantSchema],
    color:{
        type:String,
        requried:true
    },
    tags:[{
        type:String,
        required:true
    }]

},{
    timestamps:true
})

productShema.pre('save',function(next){

    if(!this.isModified('title')){
        next()
    }
    this.slug=slugify(this.title,
        {
            lower:true
        }
    )+ '-' + Math.floor(Math.random()*1000)

    next()
})


export const Product = mongoose.model("Product",productShema)