import axios from 'axios';
import React, { useState } from 'react';

function AddProduct() {
  const [product, setProduct] = useState({
    title: '',
    description: '',
    price:'',
    brand:'',
    selling_price: '',
    stock: '',
    category: '',
    images: [],
    sku_id:''
  });

  const handleInputChange = (e) => {
    setProduct({ ...product, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    const fileURLs = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setProduct((prev) => ({
      ...prev,
      images: [...prev.images, ...fileURLs],
    }));
  };

  const removeImage = (index) => {
    const newImages = [...product.images];
    URL.revokeObjectURL(newImages[index].preview);
    newImages.splice(index, 1);
    setProduct({ ...product, images: newImages });
  };

  const handleSubmit = async(e) => {
    e.preventDefault();

    // Construct FormData for API submission if needed
    const formData = new FormData();
  formData.append('title', product.title);
  formData.append('brand', brand);
  formData.append('description', product.description);
  formData.append('price', product.price);
  formData.append('selling_price', product.selling_price);
  formData.append('stock', product.stock);
  formData.append('category', product.category);
  formData.append('sku_id', product.sku_id);

  product.images.forEach((img) => {
    formData.append('prodImg', img.file); // ✅ Must match multer field name
  });
    // TODO: Send formData to your backend via fetch/axios




    const res = await axios.post('/api/v1/product/addproduct', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    console.log(res);
    

    alert('Product submitted!');
  };

  return (
    
    <div className="max-w-4xl mx-auto p-6 bg-white shadow-md rounded-lg">
      <h2 className="text-2xl font-bold mb-6">Add New Product</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title */}
        <input
          type="text"
          name="title"
          placeholder="Product Title"
          value={product.title}
          onChange={handleInputChange}
          className="w-full text-black border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring"
          required
        />

        {/* Description */}
        <textarea
          name="description"
          placeholder="Product Description"
          value={product.description}
          onChange={handleInputChange}
          rows={4}
          className="w-full text-black border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring"
          required
        />

        {/* Price and Stock */}
        <div className="flex gap-4">
          <input
            type="number"
            name="price"

            placeholder="Price (₹)"
            value={product.price}
            onChange={handleInputChange}
            className="w-1/2 text-black border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring"
            required
          />
          <input
            type="number"
            name="stock"

            placeholder="Stock"
            value={product.stock}
            onChange={handleInputChange}
            className="w-1/2 border text-black border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring"
            required
          />
        </div>

        {/* Category */}
        <input
          type="text"
          name="category"
          placeholder="Category"
          value={product.category}
          onChange={handleInputChange}
          className="w-full border text-black border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring"
          required
        />

        {/* Upload Images */}
        <div>
          <label className="block  text-sm font-medium text-gray-700 mb-1">
            Upload Images
          </label>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleImageChange}
            className="block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-md file:border-0
              file:text-sm file:font-semibold
              file:bg-indigo-50 file:text-indigo-700
              hover:file:bg-indigo-100"
          />

          {/* Image Preview */}
          <div className="flex flex-wrap gap-4 mt-4">
            {product.images.map((img, index) => (
              <div key={index} className="relative">
                <img
                  src={img.preview}
                  alt={`Product ${index}`}
                  className="w-24 h-24 object-cover rounded border"
                />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 text-xs hover:bg-red-600"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="bg-indigo-600 text-white px-6 py-2 rounded hover:bg-indigo-700 transition"
        >
          Submit Product
        </button>
      </form>
    </div>
  );
}

export default AddProduct;
