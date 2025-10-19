import React from 'react';

const FAQ = () => {
  return (
    <div style={{ padding: 20 }}>
      <h2>Frequently Asked Questions</h2>
      <div>
        <h4>How do I manage my VPS?</h4>
        <p>Navigate to Dashboard → VPS and select Manage on your service.</p>
      </div>
      <div>
        <h4>How are payments handled?</h4>
        <p>Payments are processed via Razorpay (integration placeholder). Check Billing → Payment Methods.</p>
      </div>
      <div>
        <h4>Can I change my OS later?</h4>
        <p>OS changes require a rebuild. You can select OS during provisioning in the VPS Plans wizard.</p>
      </div>
    </div>
  );
};

export default FAQ;