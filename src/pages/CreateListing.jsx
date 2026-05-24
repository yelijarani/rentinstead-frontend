import React from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ListingForm from '../components/ListingForm';
import { createPropertyListing } from '../services/propertyService';

function CreateListing() {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { addToast } = useToast();

  const handleCreateListing = async (formData) => {
    setLoading(true);
    try {
      await createPropertyListing(formData, token);
      addToast('Listing created successfully!', 'success');
      navigate('/my-listings');
    } catch (error) {
      addToast(error.message || 'Failed to create listing.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-white p-8 shadow-xl">
        <h1 className="text-3xl font-semibold text-slate-900">Create Listing</h1>
        <p className="mt-2 text-slate-600">List a new rental item with images, availability, and pricing details.</p>
      </div>
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <ListingForm onSubmit={handleCreateListing} loading={loading} />
      </div>
    </div>
  );
}

export default CreateListing;
