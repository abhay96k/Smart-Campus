import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/api.js';
import { useNotifications } from '../../context/NotificationContext.jsx';
import {
  PackageSearch,
  Upload,
  MapPin,
  Calendar,
  X,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

export const ReportItem = () => {
  const [formData, setFormData] = useState({
    name: '',
    type: 'Lost',
    category: 'Electronics',
    description: '',
    location: 'Central Library',
    dateLostOrFound: new Date().toISOString().split('T')[0],
    imageUrl: '',
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { showToast } = useNotifications();
  const navigate = useNavigate();

  const categories = [
    'Electronics',
    'Documents/IDs',
    'Keys',
    'Accessories/Bags',
    'Books/Notes',
    'Clothing',
    'Other',
  ];

  const campusLocations = [
    'Central Library',
    'Engineering Block B',
    'Science Complex',
    'Dining Hall / Cafeteria',
    'Student Activity Center',
    'Gymnasium & Sports Complex',
    'Hostel Block A',
    'Hostel Block B',
    'Main Administrative Block',
    'Auditorium',
  ];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Image file exceeds 5MB limit.');
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setError('');
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setFormData({ ...formData, imageUrl: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim() || !formData.description.trim() || !formData.location.trim()) {
      setError('Please fill in item name, location, and description.');
      return;
    }

    setSubmitting(true);

    try {
      let finalImageUrl = formData.imageUrl;

      if (imageFile) {
        setUploadingImage(true);
        const uploadRes = await api.uploadFile(imageFile);
        if (uploadRes.success && uploadRes.url) {
          finalImageUrl = uploadRes.url;
        }
        setUploadingImage(false);
      }

      const res = await api.post('/lost-found', {
        ...formData,
        imageUrl: finalImageUrl,
      });

      if (res.success) {
        showToast(
          `${formData.type} item reported successfully! ${
            res.matchesCount > 0 ? `(${res.matchesCount} potential matches found!)` : ''
          }`,
          'success'
        );
        navigate(`/lost-found/${res.item._id}`);
      }
    } catch (err) {
      setError(err.message || 'Failed to submit report.');
    } finally {
      setSubmitting(false);
      setUploadingImage(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <PackageSearch className="w-6 h-6 text-teal-600" />
          Report Lost or Found Belonging
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Post an item to alert students and campus facility officers. Our algorithm checks for potential matches.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Privacy Notice Card */}
      <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-200 text-teal-900 text-xs flex items-center gap-3">
        <ShieldCheck className="w-5 h-5 text-teal-700 shrink-0" />
        <p className="leading-relaxed">
          <strong>Privacy Protected:</strong> Your email and phone number are kept private and never exposed publicly on the campus listing. Claims are handled through verified in-app requests.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
        {/* Type selector (Lost vs Found) */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            Are you reporting a Lost or Found item? *
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, type: 'Lost' })}
              className={`py-3 px-4 rounded-xl font-bold text-sm border-2 transition-all flex items-center justify-center gap-2 ${
                formData.type === 'Lost'
                  ? 'border-rose-600 bg-rose-50 text-rose-700 shadow-xs'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-rose-600" />
              I Lost Something
            </button>

            <button
              type="button"
              onClick={() => setFormData({ ...formData, type: 'Found' })}
              className={`py-3 px-4 rounded-xl font-bold text-sm border-2 transition-all flex items-center justify-center gap-2 ${
                formData.type === 'Found'
                  ? 'border-teal-600 bg-teal-50 text-teal-700 shadow-xs'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-teal-600" />
              I Found Something
            </button>
          </div>
        </div>

        {/* Item Name */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Item Name *
          </label>
          <input
            type="text"
            name="name"
            required
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g. Dell XPS Laptop, Blue Water Bottle, Black Leather Wallet"
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all"
          />
        </div>

        {/* Category & Location */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Category *
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Campus Location *
            </label>
            <select
              name="location"
              value={formData.location}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white"
            >
              {campusLocations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Date lost or found */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Date {formData.type === 'Lost' ? 'Lost' : 'Found'} *
          </label>
          <input
            type="date"
            name="dateLostOrFound"
            required
            value={formData.dateLostOrFound}
            onChange={handleChange}
            max={new Date().toISOString().split('T')[0]}
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Description & Key Identifying Details *
          </label>
          <textarea
            name="description"
            required
            rows={4}
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe color, brand, distinct scratches, stickers, or contents. (Tip: Keep 1 or 2 secret details to verify true ownership when someone claims it!)"
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all"
          />
        </div>

        {/* Photo Upload with preview */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Attach Photo (Recommended, Max 5MB)
          </label>

          {imagePreview ? (
            <div className="relative inline-block border border-slate-200 rounded-xl overflow-hidden group">
              <img
                src={imagePreview}
                alt="Item preview"
                className="w-48 h-36 object-cover"
              />
              <button
                type="button"
                onClick={removeImage}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-slate-900/80 text-white hover:bg-rose-600 transition-colors"
                title="Remove image"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <label className="border-2 border-dashed border-slate-300 hover:border-teal-500 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer bg-slate-50/50 hover:bg-teal-50/20 transition-colors">
              <Upload className="w-6 h-6 text-slate-400 mb-2" />
              <span className="text-xs font-bold text-slate-700">Click to upload photo of item</span>
              <span className="text-[11px] text-slate-400 mt-1">PNG, JPG, WEBP up to 5MB</span>
              <input
                type="file"
                accept="image/png, image/jpeg, image/jpg, image/webp"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
          )}
        </div>

        {/* Form Actions */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-5 py-2.5 rounded-xl border border-slate-200 font-bold text-xs text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || uploadingImage}
            className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-teal-700/20 flex items-center gap-2 transition-all disabled:opacity-50"
          >
            {submitting ? 'Publishing Report...' : `Publish ${formData.type} Item`}
            {!submitting && <ArrowRight className="w-4 h-4" />}
          </button>
        </div>
      </form>
    </div>
  );
};
