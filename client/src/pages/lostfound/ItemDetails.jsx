import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../../api/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNotifications } from '../../context/NotificationContext.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import {
  PackageSearch,
  MapPin,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowLeft,
  Sparkles,
  User,
  Phone,
  FileCheck,
  Send,
  HelpCircle,
} from 'lucide-react';

export const ItemDetails = () => {
  const { id } = useParams();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { showToast } = useNotifications();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [potentialMatches, setPotentialMatches] = useState([]);
  const [isReporter, setIsReporter] = useState(false);
  const [userClaim, setUserClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Claim modal state
  const [isClaimModalOpen, setIsClaimModalOpen] = useState(false);
  const [proofDescription, setProofDescription] = useState('');
  const [claimantPhone, setClaimantPhone] = useState('');
  const [submittingClaim, setSubmittingClaim] = useState(false);

  // Review claim modal state
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [reviewStatus, setReviewStatus] = useState('Approved');
  const [reviewNotes, setReviewNotes] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Return item modal state
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [returnedTo, setReturnedTo] = useState('');
  const [returnNotes, setReturnNotes] = useState('');
  const [submittingReturn, setSubmittingReturn] = useState(false);

  const fetchItemData = async () => {
    try {
      const res = await api.get(`/lost-found/${id}`);
      if (res.success) {
        setItem(res.item);
        setPotentialMatches(res.potentialMatches || []);
        setIsReporter(res.isReporter);
        setUserClaim(res.userClaim);
      }
    } catch (err) {
      setError(err.message || 'Failed to load item details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItemData();
  }, [id]);

  const handleClaimSubmit = async (e) => {
    e.preventDefault();
    if (!proofDescription.trim()) return;

    setSubmittingClaim(true);
    try {
      const res = await api.post(`/lost-found/${id}/claims`, {
        proofDescription,
        claimantPhone,
      });
      if (res.success) {
        showToast('Claim submitted! The reporter or campus staff will review your details.', 'success');
        setIsClaimModalOpen(false);
        setProofDescription('');
        fetchItemData();
      }
    } catch (err) {
      showToast(err.message || 'Failed to submit claim.', 'error');
    } finally {
      setSubmittingClaim(false);
    }
  };

  const handleReviewClaimSubmit = async (e) => {
    e.preventDefault();
    if (!selectedClaim) return;

    setSubmittingReview(true);
    try {
      const res = await api.patch(`/lost-found/${id}/claims/${selectedClaim._id}`, {
        status: reviewStatus,
        reviewNotes,
      });
      if (res.success) {
        showToast(`Claim marked as ${reviewStatus}!`, 'success');
        setSelectedClaim(null);
        setReviewNotes('');
        fetchItemData();
      }
    } catch (err) {
      showToast(err.message || 'Failed to review claim.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleReturnConfirmSubmit = async (e) => {
    e.preventDefault();
    setSubmittingReturn(true);
    try {
      const res = await api.patch(`/lost-found/${id}/return`, {
        returnedTo,
        notes: returnNotes,
      });
      if (res.success) {
        showToast('Item successfully confirmed as returned!', 'success');
        setIsReturnModalOpen(false);
        fetchItemData();
      }
    } catch (err) {
      showToast(err.message || 'Failed to confirm return.', 'error');
    } finally {
      setSubmittingReturn(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading item details..." />;
  }

  if (error || !item) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <div className="p-6 bg-white rounded-2xl border border-slate-200">
          <p className="text-sm font-semibold text-rose-600 mb-4">{error || 'Item not found.'}</p>
          <Link
            to="/lost-found"
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Lost & Found
          </Link>
        </div>
      </div>
    );
  }

  const canManage = isReporter || isAdmin;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/lost-found')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Listings
        </button>
        <span className="font-mono text-xs font-extrabold bg-slate-100 text-slate-700 px-3 py-1 rounded-lg">
          {item.itemId}
        </span>
      </div>

      {/* Main Item Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 sm:p-8">
          {/* Photo */}
          <div className="space-y-4">
            <div className="h-72 sm:h-80 rounded-2xl bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200 relative">
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-slate-400">
                  <PackageSearch className="w-12 h-12 mb-2" />
                  <span className="text-xs font-semibold">No Image Uploaded</span>
                </div>
              )}
              <span
                className={`absolute top-4 left-4 px-3.5 py-1.5 rounded-full text-xs font-black shadow-md ${
                  item.type === 'Lost'
                    ? 'bg-rose-600 text-white'
                    : 'bg-teal-600 text-white'
                }`}
              >
                {item.type.toUpperCase()}
              </span>
            </div>

            {/* Return confirmation banner if returned */}
            {item.status === 'Returned' && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs space-y-1">
                <div className="flex items-center gap-2 font-bold text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Item Confirmed Returned to Owner</span>
                </div>
                <p className="text-emerald-700">
                  Handed over to <strong>{item.returnConfirmation?.returnedTo}</strong> on{' '}
                  {item.returnConfirmation?.returnedDate
                    ? new Date(item.returnConfirmation.returnedDate).toLocaleDateString()
                    : 'Verified'}.
                </p>
                {item.returnConfirmation?.notes && (
                  <p className="text-[11px] text-emerald-600 italic">
                    Note: "{item.returnConfirmation.notes}"
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <StatusBadge status={item.status} />
                <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-lg border border-teal-200">
                  {item.category}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                {item.name}
              </h1>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-teal-600 shrink-0" />
                  <div>
                    <span className="text-slate-400 block text-[10px]">Location</span>
                    <span className="font-bold text-slate-800 truncate block">{item.location}</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-2.5">
                  <Calendar className="w-4 h-4 text-teal-600 shrink-0" />
                  <div>
                    <span className="text-slate-400 block text-[10px]">Date {item.type}</span>
                    <span className="font-bold text-slate-800 truncate block">
                      {new Date(item.dateLostOrFound).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Description
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line bg-slate-50 p-4 rounded-xl border border-slate-100">
                  {item.description}
                </p>
              </div>

              {/* Reported by */}
              <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                <span>
                  Reported by: <strong className="text-slate-700">{item.reporter?.name}</strong> ({item.reporter?.department || 'Student'})
                </span>
                <span>{new Date(item.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              {/* If viewing user is NOT reporter */}
              {!isReporter && (
                <div>
                  {userClaim ? (
                    <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold">Your Ownership Claim Status:</span>
                        <StatusBadge status={userClaim.status} />
                      </div>
                      <p className="text-indigo-700 mt-1">
                        Proof submitted: "{userClaim.proofDescription}"
                      </p>
                      {userClaim.reviewNotes && (
                        <p className="text-xs font-semibold text-indigo-800 pt-1">
                          Reviewer Note: {userClaim.reviewNotes}
                        </p>
                      )}
                    </div>
                  ) : item.status === 'Open' ? (
                    isAuthenticated ? (
                      <button
                        onClick={() => setIsClaimModalOpen(true)}
                        className="w-full py-3 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm shadow-md shadow-teal-700/20 flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        This is My Item &bull; Submit Claim
                      </button>
                    ) : (
                      <Link
                        to="/login"
                        className="w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all"
                      >
                        Log in to Claim Ownership
                      </Link>
                    )
                  ) : (
                    <div className="p-3 bg-slate-100 text-slate-600 rounded-xl text-center text-xs font-semibold">
                      This item is currently {item.status.toLowerCase()} and cannot be claimed.
                    </div>
                  )}
                </div>
              )}

              {/* If viewing user IS reporter or admin */}
              {canManage && item.status !== 'Returned' && (
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setIsReturnModalOpen(true)}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Confirm Return to Owner
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Suggested Matches Section (Section 7 requirement) */}
      {potentialMatches.length > 0 && (
        <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-3xl space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-teal-400" />
            <h2 className="text-lg font-bold text-white tracking-tight">
              Possible Matching {item.type === 'Lost' ? 'Found' : 'Lost'} Listings
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            * Note: These are algorithmically suggested possible matches based on category, keywords, and campus location — not confirmed identities. Please review details carefully.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            {potentialMatches.map((match) => (
              <Link
                key={match._id}
                to={`/lost-found/${match._id}`}
                className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700 hover:border-teal-400 hover:bg-slate-800 transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] mb-1.5">
                    <span
                      className={`font-black px-2 py-0.5 rounded-full ${
                        match.type === 'Lost' ? 'bg-rose-900 text-rose-300' : 'bg-teal-900 text-teal-300'
                      }`}
                    >
                      {match.type}
                    </span>
                    <span className="text-slate-400">{match.category}</span>
                  </div>
                  <h4 className="font-bold text-xs text-white group-hover:text-teal-400 transition-colors line-clamp-1">
                    {match.name}
                  </h4>
                  <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-1">
                    <MapPin className="w-3 h-3 text-slate-500" />
                    <span className="truncate">{match.location}</span>
                  </p>
                </div>
                <div className="pt-2 mt-2 border-t border-slate-700/60 flex items-center justify-between text-[10px] text-slate-400">
                  <span>{new Date(match.dateLostOrFound).toLocaleDateString()}</span>
                  <span className="text-teal-400 font-semibold group-hover:underline">View &rarr;</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Claims Management for Reporter or Admin (Section 7 requirement) */}
      {canManage && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-teal-600" />
                Submitted Ownership Claims ({item.claims?.length || 0})
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Review claimant proof and verify ownership before releasing the item
              </p>
            </div>
          </div>

          {(!item.claims || item.claims.length === 0) ? (
            <div className="text-center py-8 text-xs text-slate-500 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              No one has submitted a claim for this item yet.
            </div>
          ) : (
            <div className="space-y-4">
              {item.claims.map((claim) => (
                <div
                  key={claim._id}
                  className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-xs">
                        {claim.claimantName?.charAt(0)}
                      </div>
                      <div>
                        <span className="font-bold text-xs text-slate-900 block">
                          {claim.claimantName}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {claim.claimantEmail} &bull; {claim.claimantPhone || 'No phone'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={claim.status} />
                      <span className="text-[11px] text-slate-400">
                        {new Date(claim.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 bg-white rounded-xl border border-slate-200/80 text-xs text-slate-700">
                    <span className="font-bold text-slate-900 block mb-1">Claimant's Proof Description:</span>
                    <p className="leading-relaxed whitespace-pre-line">{claim.proofDescription}</p>
                  </div>

                  {claim.reviewNotes && (
                    <div className="text-xs text-slate-500 italic">
                      Review Note: "{claim.reviewNotes}"
                    </div>
                  )}

                  {/* Actions for Pending Claims */}
                  {claim.status === 'Pending' && (
                    <div className="flex items-center justify-end gap-2 pt-2">
                      <button
                        onClick={() => {
                          setSelectedClaim(claim);
                          setReviewStatus('Rejected');
                        }}
                        className="px-3.5 py-1.5 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 font-bold text-xs transition-colors"
                      >
                        Reject Claim
                      </button>
                      <button
                        onClick={() => {
                          setSelectedClaim(claim);
                          setReviewStatus('Approved');
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-xs transition-colors"
                      >
                        Approve Claim
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Claim Submission Modal */}
      <Modal
        isOpen={isClaimModalOpen}
        onClose={() => setIsClaimModalOpen(false)}
        title={`Submit Ownership Claim for ${item.name}`}
      >
        <form onSubmit={handleClaimSubmit} className="space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            Please provide specific proof of ownership that only the rightful owner would know (e.g. brand, color shades, distinguishing marks, stickers, password wallpaper, or serial number).
          </p>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Proof of Ownership Details *
            </label>
            <textarea
              required
              rows={4}
              value={proofDescription}
              onChange={(e) => setProofDescription(e.target.value)}
              placeholder="e.g. Inside the wallet is a blue Metro card and student ID ending in 42. Has a scratch on the bottom left corner."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Contact Phone (Optional, for pickup coordination)
            </label>
            <input
              type="tel"
              value={claimantPhone}
              onChange={(e) => setClaimantPhone(e.target.value)}
              placeholder="+1 555-..."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsClaimModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingClaim}
              className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs disabled:opacity-50"
            >
              {submittingClaim ? 'Submitting...' : 'Submit Claim'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Review Claim Modal */}
      <Modal
        isOpen={!!selectedClaim}
        onClose={() => setSelectedClaim(null)}
        title={`${reviewStatus} Claim from ${selectedClaim?.claimantName}`}
      >
        <form onSubmit={handleReviewClaimSubmit} className="space-y-4">
          <p className="text-xs text-slate-600">
            You are marking this claim as <strong className="font-bold">{reviewStatus}</strong>.
          </p>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Review Notes or Instructions (Optional)
            </label>
            <textarea
              rows={3}
              value={reviewNotes}
              onChange={(e) => setReviewNotes(e.target.value)}
              placeholder="e.g. Verified fingerprint and student card. Please meet at Library circulation desk between 2-4 PM."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setSelectedClaim(null)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingReview}
              className={`px-5 py-2 rounded-xl text-white text-xs font-bold shadow-xs disabled:opacity-50 ${
                reviewStatus === 'Approved' ? 'bg-teal-600 hover:bg-teal-700' : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              {submittingReview ? 'Saving...' : `Confirm ${reviewStatus}`}
            </button>
          </div>
        </form>
      </Modal>

      {/* Return Confirmation Modal */}
      <Modal
        isOpen={isReturnModalOpen}
        onClose={() => setIsReturnModalOpen(false)}
        title="Confirm Item Return to Owner"
      >
        <form onSubmit={handleReturnConfirmSubmit} className="space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            Record the final handover of this item. This will mark the item status permanently as <strong>Returned</strong>.
          </p>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Returned To (Owner Full Name) *
            </label>
            <input
              type="text"
              required
              value={returnedTo}
              onChange={(e) => setReturnedTo(e.target.value)}
              placeholder="e.g. Alex Rivera"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Return Verification Notes
            </label>
            <textarea
              rows={3}
              value={returnNotes}
              onChange={(e) => setReturnNotes(e.target.value)}
              placeholder="e.g. Owner verified student ID and confirmed laptop serial number."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsReturnModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingReturn}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs disabled:opacity-50"
            >
              {submittingReturn ? 'Confirming...' : 'Complete Return'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
