import { Product } from "../models/product.schema.js";
import {v2 as cloudinary} from 'cloudinary'
import fs from 'fs'

const addProduct=async(req,res)=>{

   try {
     const {title,description,brand,stock,category,sku_id,variants,color,tags}= req.body
     console.log("TGGGGGGG",tags);
     console.log(req.files.prodImg);

     const variantss = JSON.parse(req.body.variants)
     const uploadedImgs=[]
     

     const {prodImg}= req.files
 
     if(!title||!description||!brand||!category ||!sku_id ){
         return res.status(400).json({message:"Fields cannot be empty"})
     }
 
     if(!prodImg){
         return res.status(400).json({message:"Images are required"})
     }
 
     const { filename, path, mimetype, size } = req.files.prodImg[0];
     const prodPath= req.files.prodImg[0].path
     console.log(prodPath);
 
     
     for(const file of req.files.prodImg){
        const filePath = file.path
         const imgs= await cloudinary.uploader.upload(filePath,{
             folder:'products'
            })

            uploadedImgs.push(imgs.secure_url)
            console.log("HERE IS THE ALL IMGS",uploadedImgs);
    
            
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
              } else {
                console.warn("File not found, skipping delete:", filePath);
              }
        }



     const prod = await Product.find({sku_id})
     console.log(prod);
     
 
     if(prod.length>0){
         return res.status(400).json({message:"product already exists or you are adding duplicate sku_id"})
     }
 
     const product = await Product.create({
         title,
         description,
         brand,
         stock,
         category,
         variants:variantss,
         images:uploadedImgs,
         sku_id,
         color,
         tags
         
     })
 
 
     if(!product){
         return res.status(400).json({message:"Unable to create product"})
     }
 
     return res.status(200).json({message:"Product is created",product})
   } catch (error) {
    console.log(error.message);
    
    return res.status(404).json({message:"Somthing is not working",error})
    
   }


}

const getAllProducts=async(req,res)=>{
    const prods= await Product.find()
    console.log(prods);
    
    
    if(!prods){
        return res.status(400).json({message:"Unable to fetch"})
    }

    console.log(prods);

    return res.status(200).json({message:"Products fetched",prods})
    

}

const getLimitedProducts = async(req,res)=>{
  const prods = await Product.find().sort({ createdAt: -1 }).limit(4);
    
  if(!prods){
      return res.status(400).json({message:"Unable to fetch"})
  }

  console.log(prods);

  return res.status(200).json({message:"Products fetched",prods})
  

}

const deleteProduct = async(req,res)=>{
    const {prodId} = req.body

    if(!prodId){
        return res.status(400).json({message:"Product id is needed for deletion"})
    }

    const cdel=await Product.findById(prodId)

    await Promise.all(
        cdel.images.map((url) => {
          const uploadIndex = url.indexOf('/upload/');
          const publicIdWithExt = url.slice(uploadIndex + 8); // skips "/upload/"
          
          // Remove version and extension
          const parts = publicIdWithExt.split('/');
          if (parts[0].startsWith('v')) {
            parts.shift(); // remove "v123456"
          }
          const fullPath = parts.join('/');
          const publicId = fullPath.substring(0, fullPath.lastIndexOf('.'));
      
          console.log("Deleting image with public_id:", publicId);
      
          return cloudinary.uploader.destroy(publicId);
        })
      );
      
    
    const pd= await Product.findByIdAndDelete(prodId)

    if(!pd){
        return res.status(400).json({message:"Wrong or invalid product id"})
    }

    return res.status(200).json({message:"Product deletion successful"})

    
    // const update = await Banner.findOneAndUpdate(
    //     {},
    //     {
    //         $pull:{ url:url}
    //     },
    //     { new:true}
    // )

    // if(!update){
    //     return res.status(404).json({ message: "Document not found" });
    // }

    // 

    // 

    // return res.status(200).json({message:"Deletion success",update})

}


const editProduct = async (req, res) => {
  try {
      let { title, description, brand, variants, sku_id, _id, category,color,tags } = req.body;
      // Parse variants if sent as string (FormData)
      console.log("COLOR AGYA JIII ", color);
      
      if (typeof variants === 'string') {
        variants = JSON.parse(variants);
      }
      
      console.log("Edit product request:", { title, description, brand, variants, sku_id, _id, category });
      
      // Validation
      if (!_id) {
          return res.status(400).json({ message: "ID is required (MongoDB ObjectId)" });
      }

      if (!title || !description || !brand || !category) {
          return res.status(400).json({ message: "Required fields cannot be empty" });
      }

      // Validate variants
      if (!variants || !Array.isArray(variants) || variants.length === 0) {
          return res.status(400).json({ message: "At least one variant is required" });
      }

      // Validate each variant
      for (const variant of variants) {
          if (!variant.weight || !variant.price || !variant.selling_price || variant.stock === undefined) {
              return res.status(400).json({ message: "All variant fields are required" });
          }
      }

      // Prepare update data
      const updateData = {
          title,
          description,
          brand,
          category,
          sku_id,
          variants, // Replace entire variants array
          color,
          tags
      };

      // Handle image uploads if present
      const prodImgs = req.files?.prodImg || [];
      const uploadedImgs = [];

      if (prodImgs.length > 0) {
          // Delete old images from Cloudinary
          const product = await Product.findById(_id);
          if (product && product.images && product.images.length > 0) {
            await Promise.all(
              product.images.map((url) => {
                const uploadIndex = url.indexOf('/upload/');
                const publicIdWithExt = url.slice(uploadIndex + 8); // skips "/upload/"
                // Remove version and extension
                const parts = publicIdWithExt.split('/');
                if (parts[0].startsWith('v')) {
                  parts.shift(); // remove "v123456"
                }
                const fullPath = parts.join('/');
                const publicId = fullPath.substring(0, fullPath.lastIndexOf('.'));
                return cloudinary.uploader.destroy(publicId);
              })
            );
          }
          // Upload new images
          for (const file of prodImgs) {
              const result = await cloudinary.uploader.upload(file.path, {
                  folder: "products"
              });
              uploadedImgs.push(result.secure_url);

              // Clean up local file
              if (fs.existsSync(file.path)) {
                  fs.unlinkSync(file.path);
              }
          }

          // Only update images if new ones are uploaded
          updateData.images = uploadedImgs;
      }

      console.log("Update data:", updateData);

      // Update the product - FIXED: Remove the nested updateData object
      const updatedProduct = await Product.findByIdAndUpdate(
          _id, 
          updateData, // Direct update data, not nested
          { new: true, runValidators: true }
      );

      console.log("Updated product:", updatedProduct);

      if (!updatedProduct) {
          return res.status(404).json({ message: "No product found with that ID" });
      }

      return res.status(200).json({ 
          message: "Product updated successfully", 
          product: updatedProduct // Changed from updatedProduct to product for consistency
      });

  } catch (error) {
      console.error("Edit product error:", error);
      return res.status(500).json({ 
          message: "Something went wrong", 
          error: error.message 
      });
  }
};


const updateProductStock = async (items) => {
  try {
    console.log("Updating stock for items:", items);
    
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        console.error(`Product not found: ${item.productId}`);
        throw new Error(`Product not found: ${item.productId}`);
      }

      console.log(`Processing product: ${product.title}, Item weight: ${item.weight}, Item quantity: ${item.quantity}`);

      // If product has variants, update the specific variant
      if (product.variants && product.variants.length > 0) {
        let variantToUpdate = null;
        
        if (item.weight) {
          // Try to find variant with matching weight
          // Handle both string and number formats
          const itemWeight = typeof item.weight === 'string' ? parseFloat(item.weight) : item.weight;
          variantToUpdate = product.variants.find(v => {
            const variantWeight = typeof v.weight === 'string' ? parseFloat(v.weight) : v.weight;
            return variantWeight === itemWeight;
          });
          console.log(`Looking for variant with weight ${itemWeight}, found:`, variantToUpdate);
        }
        
        // If no matching variant found by weight, use the first variant
        if (!variantToUpdate) {
          variantToUpdate = product.variants[0];
          console.log(`No matching variant found, using first variant:`, variantToUpdate);
        }

        // Update stock for the variant
        if (variantToUpdate.stock >= item.quantity) {
          const oldStock = variantToUpdate.stock;
          variantToUpdate.stock -= item.quantity;
          console.log(`Updated stock for variant ${variantToUpdate.weight}g: ${oldStock} -> ${variantToUpdate.stock} (-${item.quantity})`);
        } else {
          throw new Error(`Insufficient stock for product ${product.title} (${variantToUpdate.weight}g). Available: ${variantToUpdate.stock}, Requested: ${item.quantity}`);
        }
      } else {
        // Legacy product without variants - update main stock
        if (product.stock >= item.quantity) {
          const oldStock = product.stock;
          product.stock -= item.quantity;
          console.log(`Updated stock for legacy product ${product.title}: ${oldStock} -> ${product.stock} (-${item.quantity})`);
        } else {
          throw new Error(`Insufficient stock for product ${product.title}. Available: ${product.stock}, Requested: ${item.quantity}`);
        }
      }

      await product.save();
      console.log(`Stock updated successfully for product ${product.title}`);
    }
    
    console.log("All product stocks updated successfully");
    return true;
  } catch (error) {
    console.error('Error updating product stock:', error);
    throw error;
  }
};


export {
    addProduct,
    getAllProducts,
    deleteProduct,
    editProduct,
    getLimitedProducts,
    updateProductStock
}