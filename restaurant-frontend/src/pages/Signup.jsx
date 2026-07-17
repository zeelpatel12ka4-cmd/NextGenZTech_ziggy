import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../utils/api";
import { User, Mail, Lock, Store, Utensils, MapPin, Image, AlertCircle, CheckCircle } from "lucide-react";

const Signup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [restaurantName, setRestaurantName] = useState("");
  const [cuisineType, setCuisineType] = useState("");
  const [address, setAddress] = useState("");
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    if (!logoFile) {
      setError("Please select a restaurant logo image");
      setSubmitting(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("email", email);
      formData.append("password", password);
      formData.append("restaurantName", restaurantName);
      formData.append("cuisineType", cuisineType);
      formData.append("address", address);
      formData.append("logoImage", logoFile);

      const res = await API.post("/restaurant/apply", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (res.data.success) {
        setSuccess("Your restaurant application has been submitted successfully!");
        // Reset form
        setName("");
        setEmail("");
        setPassword("");
        setRestaurantName("");
        setCuisineType("");
        setAddress("");
        setLogoFile(null);
        setLogoPreview("");
        
        setTimeout(() => {
          navigate("/login");
        }, 3000);
      }
    } catch (err) {
      console.error("Signup submission error:", err);
      setError(err.response?.data?.message || "Registration failed. Verify input details.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 py-12 px-4 sm:px-6">
      <div className="max-w-xl w-full bg-white rounded-3xl shadow-xl p-8 border border-slate-100">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold tracking-tight text-brand">
            Become a Partner<span className="text-slate-heading">.</span>
          </h2>
          <p className="mt-2 text-sm text-slate-body font-semibold">
            Register your kitchen and start receiving orders from customers.
          </p>
        </div>

        {/* Error / Success Alerts */}
        {error && (
          <div className="mb-6 flex items-start gap-2 bg-red-50 text-red-600 text-xs font-semibold p-4 rounded-xl border border-red-100">
            <AlertCircle size={16} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-start gap-2 bg-emerald-50 text-emerald-600 text-xs font-semibold p-4 rounded-xl border border-emerald-105">
            <CheckCircle size={16} className="text-emerald-500 flex-shrink-0" />
            <span>{success} Redirecting to login portal...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Section 1: Owner Details */}
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-3 pb-1 border-b border-slate-100">
              Owner Credentials
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-heading mb-1.5">
                  Owner Full Name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand text-slate-heading"
                  />
                  <User className="absolute left-3 top-3 text-slate-400" size={16} />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-heading mb-1.5">
                  Owner Email Address
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="john@kitchen.com"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand text-slate-heading"
                  />
                  <Mail className="absolute left-3 top-3 text-slate-400" size={16} />
                </div>
              </div>
            </div>

            <div className="mt-3">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-heading mb-1.5">
                Dashboard Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand text-slate-heading"
                />
                <Lock className="absolute left-3 top-3 text-slate-400" size={16} />
              </div>
            </div>
          </div>

          {/* Section 2: Restaurant Details */}
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-3 pb-1 border-b border-slate-100">
              Kitchen Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-heading mb-1.5">
                  Kitchen / Brand Name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={restaurantName}
                    onChange={(e) => setRestaurantName(e.target.value)}
                    placeholder="Spice Garden"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand text-slate-heading"
                  />
                  <Store className="absolute left-3 top-3 text-slate-400" size={16} />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-heading mb-1.5">
                  Cuisine Specialties
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={cuisineType}
                    onChange={(e) => setCuisineType(e.target.value)}
                    placeholder="Indian, Chinese, Pizza"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand text-slate-heading"
                  />
                  <Utensils className="absolute left-3 top-3 text-slate-400" size={16} />
                </div>
              </div>
            </div>

            <div className="mt-3">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-heading mb-1.5">
                Physical Shop Address
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="G-12, Sector 15, Connaught Place, New Delhi"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand text-slate-heading"
                />
                <MapPin className="absolute left-3 top-3 text-slate-400" size={16} />
              </div>
            </div>

            {/* Logo Image File Selector */}
            <div className="mt-4">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-heading mb-2">
                Restaurant Logo / Brand Banner
              </label>
              <div className="flex flex-col sm:flex-row gap-4 items-center p-4 bg-slate-50 border border-dashed border-slate-200 rounded-2xl">
                {logoPreview ? (
                  <div className="w-20 h-20 bg-white rounded-xl overflow-hidden shadow-sm border border-slate-100 flex-shrink-0">
                    <img src={logoPreview} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="w-20 h-20 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 flex-shrink-0 border border-slate-200 shadow-inner">
                    <Image size={24} />
                  </div>
                )}
                
                <div className="flex-1 w-full text-center sm:text-left">
                  <input
                    type="file"
                    accept="image/*"
                    id="logo-upload"
                    onChange={handleLogoChange}
                    className="hidden"
                  />
                  <label
                    htmlFor="logo-upload"
                    className="cursor-pointer inline-flex px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-heading hover:bg-slate-50 transition-colors shadow-sm"
                  >
                    Choose Logo File
                  </label>
                  <p className="text-[10px] text-slate-body font-semibold mt-1.5">
                    JPG, PNG or WEBP formats up to 5MB are allowed.
                  </p>
                </div>
              </div>
            </div>

          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-brand text-white font-bold rounded-full hover:bg-brand-hover transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 text-sm disabled:opacity-50"
          >
            {submitting ? "Submitting Application..." : "Submit Partner Application"}
          </button>
        </form>

        <div className="mt-8 text-center text-sm font-medium text-slate-body">
          Already registered?{" "}
          <Link to="/login" className="text-brand hover:underline font-bold">
            Sign In Here
          </Link>
        </div>

      </div>
    </div>
  );
};

export default Signup;
