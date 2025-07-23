import React, { useState } from 'react'
import { Plus, Edit3, Trash2, Search, Filter, X, Check, AlertTriangle, Package, Tag, DollarSign, Archive } from 'lucide-react';
import { useForm } from 'react-hook-form';

function Combo() {
    const [searchTerm, setSearchTerm] = useState('');
    const { register, handleSubmit, reset, setValue, watch } = useForm();
    const [product, setProduct] = useState([]);
    const [category, setCategory] = useState([]);
    const [editProduct, setEditProduct] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [loading, setLoading] = useState(false);
    const [currentImageIndex, setCurrentImageIndex] = useState({});
    const [del, setDel] = useState(false);
    const [variants, setVariants] = useState([
      { weight: '', price: '', selling_price: '', stock: '' }
    ]);
    const [editVariants, setEditVariants] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const productsPerPage = 12;
    const [editImages, setEditImages] = useState([]);
  return (
    <div>
        <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Combos</h1>
            <p className="text-gray-600 mt-1">Manage your Combos</p>
          </div>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Combo
          </button>
        </div>

        {/* Search and Filter */}
        <div className="mt-6 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search combos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
         
        </div>
      </div>
    </div>
  )
}

export default Combo
