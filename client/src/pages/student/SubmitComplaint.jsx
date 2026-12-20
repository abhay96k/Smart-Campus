import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/api.js';
import { useNotifications } from '../../context/NotificationContext.jsx';
import {
  Wrench,
  Upload,
  AlertTriangle,
  MapPin,
  CheckCircle,
  X,
  ArrowRight,
  Info,
} from 'lucide-react';

export const SubmitComplaint = () => {
  const [formData, setFormData] = useState({
    title: '',
    category: 'Electrical',
    location: 'Engineering Block B',
    roomNumber: '',
    priority: 'Medium',
    description: '',
    imageUrl: '',
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Repeat issue detection state
  const [repeatInfo, setRepeatInfo] = useState(null);
  const [checkingRepeat, setCheckingRepeat] = useState(false);

  const { showToast } = useNotifications();
  const navigate = useNavigate();

  const categories = [
    'Electrical',
    'Plumbing',
    'Cleaning',
    'Furniture',
    'Internet',
    'Classroom',
    'Other',
  ];

  const campusLocations = [
    'Engineering Block B',
    'Science Complex',
    'Central Library',
    'Student Activity Center',
    'Dining Hall / Cafeteria',
    'Gymnasium & Sports Complex',
    'Hostel Block A',
    'Hostel Block B',
    'Main Administrative Block',
    'Auditorium',
  ];

  // Check for repeated complaints dynamically
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (formData.location && formData.category) {
        setCheckingRepeat(true);
        try {
          const res = await api.get(
            `/complaints/check-repeat?location=${encodeURIComponent(
              formData.location
            )}&category=${encodeURIComponent(formData.category)}`
          );
          if (res.success && res.isRepeated) {
            setRepeatInfo(res);
          } else {
            setRepeatInfo(null);
          }
        } catch (err) {
          // Silent catch for repeat check
        } finally {
          setCheckingRepeat(false);
        }
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [formData.location, formData.category]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size exceeds 5MB limit.');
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

    if (!formData.title.trim() || !formData.description.trim()) {
      setError('Please provide a title and detailed description.');
      return;
    }

    setSubmitting(true);

    try {
      let finalImageUrl = formData.imageUrl;

      // Upload file if selected
      if (imageFile) {
        setUploadingImage(true);
        const uploadRes = await api.uploadFile(imageFile);
        if (uploadRes.success && uploadRes.url) {
          finalImageUrl = uploadRes.url;
        }
        setUploadingImage(false);
      }

      const res = await api.post('/complaints', {
        ...formData,
        imageUrl: finalImageUrl,
      });

      if (res.success) {
        showToast('Complaint submitted successfully!', 'success');
        navigate(`/student/complaints/${res.complaint._id}`);
      }
    } catch (err) {
      setError(err.message || 'Failed to submit complaint. Please try again.');
    } finally {
      setSubmitting(false);
      setUploadingImage(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <Wrench className="w-6 h-6 text-teal-600" />
          Submit Facility Maintenance Complaint
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Report broken lights, plumbing leaks, equipment faults or cleaning issues directly to facility administrators.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Repeat Issue Detection Banner */}
      {repeatInfo && repeatInfo.isRepeated && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300/80 text-amber-900 text-xs sm:text-sm space-y-1 shadow-2xs animate-in fade-in">
          <div className="flex items-center gap-2 font-bold text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Recurring Issue Detected in This Location</span>
          </div>
          <p className="text-amber-800 leading-relaxed text-xs">
            There {repeatInfo.count === 1 ? 'is' : 'are'} already{' '}
            <strong className="font-bold">{repeatInfo.count} active complaint(s)</strong> for{' '}
            <strong>{formData.category}</strong> at <strong>{formData.location}</strong>. Your complaint will be automatically linked and flagged as a repeated problem to expedite resolution.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
        {/* Title */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Complaint Title *
          </label>
          <input
            type="text"
            name="title"
            required
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g., Water cooler leaking on 2nd floor, Projector flickering in Room 204"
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
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Campus Location / Building *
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

        {/* Room & Priority */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Room / Area Detail (Optional)
            </label>
            <input
              type="text"
              name="roomNumber"
              value={formData.roomNumber}
              onChange={handleChange}
              placeholder="e.g., Room 302, Washroom near stairs, Lab 4"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Urgency / Priority
            </label>
            <select
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white"
            >
              <option value="Low">Low (General maintenance)</option>
              <option value="Medium">Medium (Standard priority)</option>
              <option value="High">High (Affects ongoing class/activity)</option>
              <option value="Urgent">Urgent (Safety or water/electrical hazard)</option>
            </select>
          </div>
        </div>

        {/* Detailed Description */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Detailed Problem Description *
          </label>
          <textarea
            name="description"
            required
            rows={4}
            value={formData.description}
            onChange={handleChange}
            placeholder="Please provide exact details on what is broken, when it started, and any symptoms (e.g. spark, water pooling, smell, error codes)..."
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all"
          />
        </div>

        {/* Photo Upload with preview */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Attach Photo (Optional, Max 5MB)
          </label>

          {imagePreview ? (
            <div className="relative inline-block border border-slate-200 rounded-xl overflow-hidden group">
              <img
                src={imagePreview}
                alt="Complaint preview"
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
              <span className="text-xs font-bold text-slate-700">Click to upload photo evidence</span>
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
            {submitting ? 'Submitting Report...' : 'Submit Complaint'}
            {!submitting && <ArrowRight className="w-4 h-4" />}
          </button>
        </div>
      </form>
    </div>
  );
};
