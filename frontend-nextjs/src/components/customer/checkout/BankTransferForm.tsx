import React, { useState } from 'react';
import { UploadIcon } from 'lucide-react';
import { Spinner } from '@/components/ui/Spinner';

interface BankTransferFormProps {
  onSubmit: (reference: string, slipUrl: string) => Promise<void>;
  isSubmitting?: boolean;
}

export const BankTransferForm: React.FC<BankTransferFormProps> = ({ onSubmit, isSubmitting = false }) => {
  const [reference, setReference] = useState('');
  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [isSimulatingUpload, setIsSimulatingUpload] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSlipFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reference.trim()) {
      setError('Please enter the bank transfer reference number.');
      return;
    }
    if (!slipFile) {
      setError('Please upload a picture of your transfer slip.');
      return;
    }

    setIsSimulatingUpload(true);
    setError(null);

    try {
      // TODO: Implement actual Cloudinary or local file upload here
      // Simulating an upload delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      const dummySlipUrl = `https://dummy.cloudinary.com/slip_${Date.now()}.jpg`;

      await onSubmit(reference.trim(), dummySlipUrl);
    } catch (err) {
      const error = err as Error;
      setError(error?.message || 'Failed to submit bank transfer details.');
    } finally {
      setIsSimulatingUpload(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-base-100 p-6 rounded-xl border border-base-200 shadow-sm flex flex-col gap-4">
      <h3 className="text-lg font-medium">Submit Bank Transfer Details</h3>
      <p className="text-sm text-base-content/70">
        Please upload the slip or screenshot of your bank transfer to confirm payment. 
      </p>

      {error && (
        <div className="alert alert-error text-sm rounded-lg p-3">
          <span>{error}</span>
        </div>
      )}

      <div className="form-control">
        <label className="label">
          <span className="label-text font-medium">Transfer Reference Number</span>
        </label>
        <input 
          type="text" 
          className="input input-bordered w-full" 
          placeholder="e.g. TR-123456789"
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          disabled={isSubmitting || isSimulatingUpload}
        />
      </div>

      <div className="form-control">
        <label className="label">
          <span className="label-text font-medium">Upload Transfer Slip</span>
        </label>
        <div className="border-2 border-dashed border-base-300 rounded-lg p-6 flex flex-col items-center justify-center gap-2 hover:bg-base-50 transition-colors relative">
          <UploadIcon className="w-8 h-8 text-base-content/40" />
          <span className="text-sm text-base-content/70">
            {slipFile ? slipFile.name : 'Click to select or drag and drop image'}
          </span>
          <input 
            type="file" 
            accept="image/*"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            onChange={handleFileChange}
            disabled={isSubmitting || isSimulatingUpload}
          />
        </div>
      </div>

      <button 
        type="submit" 
        className="btn btn-primary mt-4"
        disabled={isSubmitting || isSimulatingUpload}
      >
        {(isSubmitting || isSimulatingUpload) ? <Spinner size="sm" /> : 'Submit Payment Details'}
      </button>
    </form>
  );
};
