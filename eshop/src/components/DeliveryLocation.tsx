import { useDeliveryLocation } from '../delivery/DeliveryLocationContext'
import { INDIAN_STATES_AND_UTS } from '../shared/api-contracts'
import './DeliveryLocation.css'

// Delivery-location capture above the catalogue: state + pincode. Persisted
// so it survives reload and pre-fills the RFQ form. No prices are shown here —
// exact pricing only arrives in the emailed quotation after OTP verification.
export function DeliveryLocation() {
  const { state, pincode, setState, setPincode, complete, clear } =
    useDeliveryLocation()

  return (
    <div className="delivery-location island-glass">
      <div className="delivery-form">
        <div className="delivery-copy">
          <span className="eyebrow">Delivery location</span>
          <p>Set your delivery state and pincode to prefill your quotation request.</p>
        </div>

        <div className="delivery-controls">
          <label className="delivery-state-wrap">
            <span className="visually-hidden">Delivery state</span>
            <select
              className="delivery-state"
              aria-label="Delivery state"
              value={state}
              onChange={(e) => setState(e.target.value)}
            >
              <option value="">Select state / UT</option>
              {INDIAN_STATES_AND_UTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <div className="delivery-input-wrap">
            <svg
              className="delivery-pin"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10Z" />
              <circle cx="12" cy="11" r="2.2" />
            </svg>
            <input
              type="text"
              inputMode="numeric"
              pattern="\d{6}"
              maxLength={6}
              placeholder="Delivery pincode"
              aria-label="Delivery pincode"
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            />
          </div>

          {(state || pincode) && (
            <button type="button" className="btn btn-ghost delivery-clear" onClick={clear}>
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="delivery-status" role="status">
        {complete ? (
          <span className="delivery-zone">
            Delivering to
            <span className="delivery-zone-pill">{state}</span>
            <span className="delivery-zone-code mono">{pincode}</span>
          </span>
        ) : (
          <span className="delivery-hint">
            Pricing depends on quantity and delivery location — you'll receive an exact
            quotation by email after verifying your work email.
          </span>
        )}
      </div>
    </div>
  )
}
