import { Combo } from "../models/combo.schema.js";
import {v2 as cloudinary} from 'cloudinary' 
import fs from 'fs'
import { Product } from "../models/product.schema.js";



const createCombo =async(req,res)=>{
    const {product,price,quantity} = req.body
    console.log("sqfhoqsdg :: ",product)

  try {
      
      if(!product || !price || !quantity){
          return res.status(400).json({message:"Fields cannot be empty"})
        }
        
        console.log("trying...",product);
  
      const {comboImg}= req.files
   
       if(!comboImg){
           return res.status(400).json({message:"Images are required"})
       }
   
       const { filename, path, mimetype, size } = req.files.comboImg[0];
       const prodPath= req.files.comboImg[0].path
       console.log(prodPath);
   
       const uploadedImgs = [];
       for(const file of req.files.comboImg){
          const filePath = file.path
           const imgs= await cloudinary.uploader.upload(filePath,{
               folder:'combos'
              })
              console.log("COMBOOOO",imgs );
              
  
              uploadedImgs.push(imgs.secure_url)
              console.log("HERE IS THE ALL COMBO IMGS",uploadedImgs);
      
              
              if (fs.existsSync(filePath)) {
                  fs.unlinkSync(filePath);
                } else {
                  console.warn("File not found, skipping delete:", filePath);
                }
          }
  
  
  
  const exiting = await Product.findById(product)

  if(!exiting){
    return res.status(400).json({message:"No product with this id"})
  }

      const combo = await Combo.create({
          products:product,
          price,
          quantity,
          images:uploadedImgs
      })
  
      if(!combo){
          return res.status(400).json({message:"Unable to crate a combo"})
      }
  
      res.status(200).json({message:"Combo created successfully",combo})
  
  } catch (error) {
    res.status(400).json({message:"SOME ERROR ERRR :: ",error})
  }
}


const editCombo = async (req, res) => {
    const { comboId, price, quantity } = req.body;
  
    if (!price || !quantity) {
      return res.status(400).json({ message: "Fields cannot be empty" });
    }
  
    const prodImgs = req.files?.comboImg || [];
    const uploadedImgs = [];
  
    if (prodImgs.length > 0) {
      const product = await Combo.findById(comboId);
      if (product?.images?.length > 0) {
        await Promise.all(
          product.images.map((url) => {
            const uploadIndex = url.indexOf('/upload/');
            const publicIdWithExt = url.slice(uploadIndex + 8);
            const parts = publicIdWithExt.split('/');
            if (parts[0].startsWith('v')) parts.shift();
            const fullPath = parts.join('/');
            const publicId = fullPath.substring(0, fullPath.lastIndexOf('.'));
            return cloudinary.uploader.destroy(publicId);
          })
        );
      }
  
      for (const file of prodImgs) {
        const result = await cloudinary.uploader.upload(file.path, {
          folder: "combos"
        });
        uploadedImgs.push(result.secure_url);
  
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      }
    }
  
    const updateData = {
      price,
      quantity,
    };
  
    if (uploadedImgs.length > 0) {
      updateData.images = uploadedImgs;
    }
  
    const updatedCombo = await Combo.findByIdAndUpdate(
      comboId,
      { $set: updateData },
      { new: true }
    );
  
    if (!updatedCombo) {
      return res.status(400).json({ message: "Unable to update combo" });
    }
  
    return res.status(200).json({ message: "Combo Updated successfully", updatedCombo });
  };
  
const deleteCombo = async(req,res)=>{

    const {comboId} = req.body

    if(!comboId){
        return res.status(400).json({message:"Unable to find comboid"})
    }

    const cdel=await Combo.findById(comboId)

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

   const comdel =  await Combo.findByIdAndDelete(comboId)

   if(!comdel){
    return res.status(400).json({message:"Unable to delete"})
   }

    return res.status(200).json({message:"Combo deleted successfully"})

}

const getAllCombos = async(req,res)=>{

    const allCombos = await Combo.find()

    return res.status(400).json({message:"Fetched all Combos",allCombos})

}




export{
    createCombo,
    editCombo,
    deleteCombo,
    getAllCombos
}

