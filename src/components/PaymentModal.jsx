import React, { useState } from 'react';
import { formatCurrency } from '../utils/format.js';

const PaymentModal = ({ open, onClose, onSuccess, amount }) => {
  const [name, setName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);

  if (!open) return null;

  const handlePay = async () => {
    setError(null);
    if (!name || !cardNumber) {
      setError('Please enter name and card number (simulated)');
      return;
    }

    setProcessing(true);
    try {
      // Simulate payment delay
      await new Promise((res) => setTimeout(res, 1200));
      // For simulation, consider card numbers starting with 4 as success, others fail
      if (!cardNumber.replace(/\s+/g, '').startsWith('4')) {
        throw new Error('Payment declined (simulated)');
      }
      onSuccess && onSuccess({ payerName: name, cardLast4: cardNumber.slice(-4), amount });
    } catch (err) {
      setError(err.message || 'Payment failed');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="modal modal-open">
      <div className="modal-box">
  <h3 className="font-bold text-lg">Payment (simulated)</h3>
        {error && (
          <div className="alert alert-error mt-3">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
            <span>{error}</span>
          </div>
        )}
        <div className="form-control mt-4">
          <label className="label">
            <span className="label-text">Name on card</span>
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Jane Doe"
            className="input input-bordered"
          />
        </div>
        <div className="form-control mt-3">
          <label className="label">
            <span className="label-text">Card number</span>
          </label>
          <input
            value={cardNumber}
            onChange={(e) => setCardNumber(e.target.value)}
            placeholder="Use 4xxx… to simulate success"
            className="input input-bordered"
          />
        </div>
        <div className="mt-3 text-sm text-muted">Amount: {formatCurrency(amount)}</div>        <div className="modal-action">
          <button onClick={onClose} className="btn btn-ghost">Cancel</button>
          <button
            onClick={handlePay}
            disabled={processing}
            className={`btn btn-success ${processing ? 'btn-disabled' : ''}`}
          >
            {processing ? 'Processing…' : 'Pay'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
