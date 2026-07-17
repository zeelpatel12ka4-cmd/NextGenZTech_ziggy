import React, { useState, useEffect } from "react";
import API from "../utils/api";
import Sidebar from "../components/Sidebar";
import { Plus, Edit2, Trash2, X, Image, AlertCircle, CheckCircle, PlusCircle } from "lucide-react";

const MenuManagement = () => {
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null); // null means adding
  
  // Form states
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [foodImageFile, setFoodImageFile] = useState(null);
  const [foodImagePreview, setFoodImagePreview] = useState("");
  
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchMenu = async () => {
    setLoading(true);
    try {
      const res = await API.get("/food/my-menu");
      if (res.data.success) {
        setMenu(res.data.menu);
      }
    } catch (err) {
      console.error("Error loading partner menu:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenu();
  }, []);

  const openAddModal = () => {
    setEditingItem(null);
    setName("");
    setDescription("");
    setPrice("");
    setCategory("");
    setFoodImageFile(null);
    setFoodImagePreview("");
    setFormError("");
    setFormSuccess("");
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setName(item.name);
    setDescription(item.description);
    setPrice(item.price.toString());
    setCategory(item.category);
    setFoodImageFile(null);
    setFoodImagePreview(`https://nextgenztech-ziggy-1.onrender.com/uploads/${item.image}`);
    setFormError("");
    setFormSuccess("");
    setIsModalOpen(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFoodImageFile(file);
      setFoodImagePreview(URL.createObjectURL(file));
    }
  };

  const handleDelete = async (foodId) => {
    if (window.confirm("Are you sure you want to delete this menu item?")) {
      try {
        const res = await API.delete(`/food/delete/${foodId}`);
        if (res.data.success) {
          fetchMenu();
        }
      } catch (err) {
        console.error("Error deleting food item:", err);
        alert(err.response?.data?.message || "Failed to delete item");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");
    setSubmitting(true);

    if (!editingItem && !foodImageFile) {
      setFormError("Please upload a food item image");
      setSubmitting(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("description", description);
      formData.append("price", price);
      formData.append("category", category);
      if (foodImageFile) {
        formData.append("image", foodImageFile);
      }

      let res;
      if (editingItem) {
        // Edit food
        res = await API.put(`/food/edit/${editingItem._id}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        // Add food
        res = await API.post("/food/add", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      if (res.data.success) {
        setFormSuccess(editingItem ? "Food item updated!" : "Food item added successfully!");
        setTimeout(() => {
          setIsModalOpen(false);
          fetchMenu();
        }, 1500);
      }
    } catch (err) {
      console.error("Form submit error:", err);
      setFormError(err.response?.data?.message || "Failed to save menu item");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex bg-slate-50 min-h-screen">
      <Sidebar />

      <div className="flex-grow p-6 sm:p-8 overflow-y-auto max-w-7xl relative">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-heading tracking-tight">
              Menu Management
            </h1>
            <p className="text-xs text-slate-body font-semibold mt-1">
              Add new meals, adjust prices, and remove items from your customer menu.
            </p>
          </div>
          
          <button
            onClick={openAddModal}
            className="self-start sm:self-center flex items-center gap-1.5 px-5 py-3 bg-brand text-white rounded-full text-xs font-bold shadow-md hover:bg-brand-hover hover:shadow-lg transition-all"
          >
            <Plus size={16} />
            <span>Add Menu Item</span>
          </button>
        </div>

        {/* Content Listing */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-3xl p-4 border border-slate-100 shadow-sm animate-pulse h-48"></div>
            ))}
          </div>
        ) : menu.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-150 shadow-sm max-w-md mx-auto mt-6">
            <div className="w-16 h-16 bg-brand/10 text-brand rounded-full flex items-center justify-center mx-auto mb-4">
              <PlusCircle size={28} />
            </div>
            <h3 className="text-lg font-black text-slate-heading">No food items added</h3>
            <p className="text-sm text-slate-body font-semibold mt-1 px-8">
              Your kitchen's menu is currently empty. Click the button above to add your first delicious dish!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {menu.map((food) => (
              <div
                key={food._id}
                className="bg-white rounded-3xl p-4 border border-slate-150 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Food Image */}
                  <div className="aspect-video w-full bg-slate-50 rounded-2xl overflow-hidden border border-slate-100 mb-4">
                    <img
                      src={`https://nextgenztech-ziggy-1.onrender.com/uploads/${food.image}`}
                      alt={food.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop";
                      }}
                    />
                  </div>

                  {/* Header info */}
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-black text-slate-heading line-clamp-1">{food.name}</h3>
                    <span className="bg-brand-light text-brand text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                      ₹{food.price}
                    </span>
                  </div>
                  
                  <p className="text-xs text-slate-body font-semibold uppercase mt-1 tracking-wider">
                    {food.category}
                  </p>

                  <p className="text-xs text-slate-body font-medium mt-2 line-clamp-2 leading-relaxed">
                    {food.description}
                  </p>
                </div>

                {/* Actions row */}
                <div className="flex gap-2.5 mt-5 border-t border-slate-100 pt-3">
                  <button
                    onClick={() => openEditModal(food)}
                    className="flex-1 py-2 bg-slate-50 border border-slate-200 text-slate-heading hover:bg-slate-100 transition-colors rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Edit2 size={13} />
                    <span>Edit</span>
                  </button>

                  <button
                    onClick={() => handleDelete(food._id)}
                    className="py-2 px-3 border border-red-100 bg-red-50 text-red-655 hover:bg-red-100 transition-colors rounded-xl text-xs font-bold flex items-center justify-center"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}

        {/* Reusable Add / Edit Popup Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="bg-white rounded-3xl shadow-xl w-full max-w-lg overflow-hidden border border-slate-100 animate-slide-up">
              
              {/* Modal Header */}
              <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-base font-black text-slate-heading">
                  {editingItem ? "Edit Menu Item" : "Add Menu Item"}
                </h2>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 rounded-full text-slate-400 hover:text-slate-650 hover:bg-slate-200 transition-all"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Form Content */}
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                
                {formError && (
                  <div className="flex items-start gap-2 bg-red-50 text-red-600 text-xs font-semibold p-3.5 rounded-xl border border-red-100">
                    <AlertCircle size={15} className="flex-shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {formSuccess && (
                  <div className="flex items-start gap-2 bg-emerald-50 text-emerald-600 text-xs font-semibold p-3.5 rounded-xl border border-emerald-105">
                    <CheckCircle size={15} className="text-emerald-500 flex-shrink-0" />
                    <span>{formSuccess}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-heading mb-1.5">
                      Food Title
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Butter Chicken"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand text-slate-heading"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-heading mb-1.5">
                      Price (INR)
                    </label>
                    <input
                      type="number"
                      required
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="299"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand text-slate-heading"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-heading mb-1.5">
                      Category
                    </label>
                    <select
                      required
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand text-slate-heading"
                    >
                      <option value="">Select Category</option>
                      <option value="Starters">Starters</option>
                      <option value="Main Course">Main Course</option>
                      <option value="Rice & Biryani">Rice & Biryani</option>
                      <option value="Pizza & Burger">Pizza & Burger</option>
                      <option value="Desserts">Desserts</option>
                      <option value="Beverages">Beverages</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-heading mb-1.5">
                      Food Image
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      id="food-img-upload"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                    <label
                      htmlFor="food-img-upload"
                      className="w-full cursor-pointer inline-flex px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-heading hover:bg-slate-100 transition-colors shadow-sm justify-center items-center gap-1.5"
                    >
                      <Image size={14} />
                      <span>{foodImageFile ? "Change Image" : "Upload Image"}</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-heading mb-1.5">
                    Description
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe flavor notes, ingredients, allergen info..."
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand text-slate-heading"
                  ></textarea>
                </div>

                {foodImagePreview && (
                  <div className="aspect-video w-full rounded-2xl overflow-hidden border border-slate-100 shadow-inner">
                    <img src={foodImagePreview} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}

                {/* Footer buttons */}
                <div className="flex gap-3 pt-3 border-t border-slate-100">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-grow py-3 bg-brand text-white font-bold rounded-full hover:bg-brand-hover shadow-md transition-all text-sm disabled:opacity-50"
                  >
                    {submitting ? "Saving..." : editingItem ? "Update Food" : "Add Food"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="py-3 px-6 bg-slate-100 hover:bg-slate-200 text-slate-heading font-extrabold text-sm rounded-full border border-slate-200 transition-all"
                  >
                    Cancel
                  </button>
                </div>

              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default MenuManagement;
