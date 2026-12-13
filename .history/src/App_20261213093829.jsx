import React from 'react';
import { useMemo, useState } from 'react';

const formatINR = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);

function calculateEMI(principal, annualRate, months) {
  const monthlyRate = annualRate / 12 / 100;
  if (monthlyRate === 0) return principal / months;

  const factor = Math.pow(1 + monthlyRate, months);
  return (principal * monthlyRate * factor) / (factor - 1);
}

export default function App() {
  const [amount, setAmount] = useState('500000');
  const [rate, setRate] = useState('10');
  const [tenure, setTenure] = useState('5');
  const [tenureUnit, setTenureUnit] = useState('years');
  const [submitted, setSubmitted] = useState(true);

  const errors = useMemo(() => {
    const next = {};
    const principal = Number(amount);
    const interest = Number(rate);
    const duration = Number(tenure);

    if (amount.trim() === '' || !Number.isFinite(principal) || principal <= 0) {
      next.amount = 'Enter a loan amount greater than 0.';
    } else if (principal > 1000000000) {
      next.amount = 'Loan amount must be ₹1,000 crore or less.';
    }

    if (rate.trim() === '' || !Number.isFinite(interest) || interest < 0 || interest > 100) {
      next.rate = 'Enter an annual rate between 0% and 100%.';
    }

    if (tenure.trim() === '' || !Number.isInteger(duration) || duration <= 0) {
      next.tenure = 'Enter a whole number greater than 0.';
    } else if (tenureUnit === 'years' && duration > 30) {
      next.tenure = 'Tenure cannot exceed 30 years.';
    } else if (tenureUnit === 'months' && duration > 360) {
      next.tenure = 'Tenure cannot exceed 360 months.';
    }
    return next;
  }, [amount, rate, tenure, tenureUnit]);

  const results = useMemo(() => {
    if (Object.keys(errors).length) return null;
    const principal = Number(amount);
    const months = Number(tenure) * (tenureUnit === 'years' ? 12 : 1);
    const emi = calculateEMI(principal, Number(rate), months);
    const totalPayment = emi * months;
    return { emi, totalInterest: totalPayment - principal, totalPayment, months };
  }, [amount, rate, tenure, tenureUnit, errors]);

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
  };

  const update = (setter) => (event) => {
    setter(event.target.value);
    setSubmitted(true);
  };

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="EMI Calculator home">
          <span className="brand-mark">₹</span>
          <span>Simple<span className="brand-light">Finance</span></span>
        </a>
        <span className="top-note">LOAN PLANNING TOOL</span>
      </header>

      <section className="intro">
        <p className="eyebrow">PLAN WITH CLARITY</p>
        <h1>Loan EMI <span>Calculator</span></h1>
        <p className="intro-copy">Estimate your monthly payments and understand the total cost of your loan.</p>
      </section>

      <section className="calculator-card" aria-label="Loan EMI calculator">
        <form className="form-panel" onSubmit={handleSubmit} noValidate>
          <div className="section-heading">
            <div>
              <p className="eyebrow">YOUR LOAN DETAILS</p>
              <h2>Adjust your numbers</h2>
            </div>
            <span className="step-tag">01 / INPUT</span>
          </div>

          <div className="field">
            <label htmlFor="amount">Loan amount</label>
            <div className="input-wrap">
              <span className="prefix">₹</span>
              <input id="amount" type="number" min="1" max="1000000000" step="1000"
                value={amount} onChange={update(setAmount)} aria-invalid={!!errors.amount}
                aria-describedby={errors.amount ? 'amount-error' : undefined} />
            </div>
            {submitted && errors.amount && <p className="error" id="amount-error">{errors.amount}</p>}
            <div className="range-label"><span>₹1</span><span>₹1,000 crore</span></div>
          </div>

          <div className="field">
            <div className="label-line">
              <label htmlFor="rate">Interest rate</label>
              <span className="unit-note">Per annum</span>
            </div>
            <div className="input-wrap">
              <input id="rate" type="number" min="0" max="100" step="0.1"
                value={rate} onChange={update(setRate)} aria-invalid={!!errors.rate}
                aria-describedby={errors.rate ? 'rate-error' : undefined} />
              <span className="suffix">%</span>
            </div>
            {submitted && errors.rate && <p className="error" id="rate-error">{errors.rate}</p>}
          </div>

          <div className="field">
            <div className="label-line">
              <label htmlFor="tenure">Loan tenure</label>
              <div className="unit-toggle" role="group" aria-label="Tenure unit">
                <button type="button" className={tenureUnit === 'years' ? 'active' : ''}
                  onClick={() => setTenureUnit('years')}>Years</button>
                <button type="button" className={tenureUnit === 'months' ? 'active' : ''}
                  onClick={() => setTenureUnit('months')}>Months</button>
              </div>
            </div>
            <div className="input-wrap">
              <input id="tenure" type="number" min="1" max={tenureUnit === 'years' ? '30' : '360'} step="1"
                value={tenure} onChange={update(setTenure)} aria-invalid={!!errors.tenure}
                aria-describedby={errors.tenure ? 'tenure-error' : undefined} />
              <span className="suffix">{tenureUnit === 'years' ? 'Yr' : 'Mo'}</span>
            </div>
            {submitted && errors.tenure && <p className="error" id="tenure-error">{errors.tenure}</p>}
            <p className="helper">Maximum tenure: {tenureUnit === 'years' ? '30 years' : '360 months'}.</p>
          </div>

          <button className="calculate-button" type="submit">Calculate EMI <span>↗</span></button>
          <p className="form-footnote">Change any value to update your estimate.</p>
        </form>

        <div className="result-panel" aria-live="polite">
          <div className="result-top">
            <div>
              <p className="eyebrow light">YOUR ESTIMATE</p>
              <h2>Monthly EMI</h2>
            </div>
            <span className="result-icon">↗</span>
          </div>
          {results ? (
            <>
              <p className="emi-value">{formatINR(results.emi)}<span> / month</span></p>
              <div className="result-divider" />
              <div className="metric-row">
                <span>Total interest</span>
                <strong>{formatINR(results.totalInterest)}</strong>
              </div>
              <div className="metric-row">
                <span>Total payment</span>
                <strong>{formatINR(results.totalPayment)}</strong>
              </div>
              <div className="metric-row">
                <span>Loan duration</span>
                <strong>{results.months} months</strong>
              </div>
              <div className="payment-breakdown">
                <div className="breakdown-label"><span>Principal</span><span>Interest</span></div>
                <div className="breakdown-bar" aria-label="Principal and interest breakdown">
                  <span style={{ width: `${(Number(amount) / results.totalPayment) * 100}%` }} />
                </div>
                <p>Principal is {((Number(amount) / results.totalPayment) * 100).toFixed(1)}% of your total payment.</p>
              </div>
            </>
          ) : (
            <div className="empty-state">
              <span className="empty-icon">!</span>
              <h3>Check your loan details</h3>
              <p>Enter valid values in all fields to see your EMI estimate.</p>
            </div>
          )}
          <p className="disclaimer">This is an estimate for planning purposes. Actual payments may vary based on lender terms, fees and rounding.</p>
        </div>
      </section>

      <footer className="footer">
        <span>SimpleFinance · Loan EMI Calculator</span>
        <span>Made for clear financial decisions</span>
      </footer>
    </main>
  );
}
