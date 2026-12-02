import React, { useState, useRef } from 'react';
import { Send, MapPin, Mail, CheckCircle2 } from 'lucide-react';
import { BRAND_INFO } from '../data/products';
import { useRevealOnScroll } from '../utils/scroll';

export default function ContactSection() {
  const sectionRef = useRef(null);
  useRevealOnScroll(sectionRef);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <section 
      ref={sectionRef}
      id="razo-contact"
      className="py-24 sm:py-32 bg-[#120719] text-[#F6F1E8] border-b border-[#E5C99B]/15 scroll-mt-20 contact-section"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 contact-container">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16 reveal-fade-up contact-header">
          <span className="text-[10px] sm:text-[11px] font-sans uppercase tracking-[0.3em] text-[#E5C99B] block mb-2 font-semibold contact-eyebrow">
            Atelier Consultation
          </span>
          <h2 className="font-editorial text-3xl sm:text-5xl text-[#F6F1E8] font-light uppercase tracking-wider mb-3 contact-title">
            Contact & Private Viewing
          </h2>
          <p className="text-xs sm:text-sm text-[#F6F1E8]/70 font-sans leading-relaxed contact-subtitle">
            Visit our Kozhikode flagship studio or connect directly with our senior diamond consultants worldwide.
          </p>
        </div>

        {/* 2-Column Clean Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start reveal-fade-up contact-grid">
          
          {/* Left Column: Clean Inquiry Form */}
          <div className="lg:col-span-7 bg-[#1A0A26] border border-[#E5C99B]/20 rounded-3xl p-6 sm:p-10 shadow-lg contact-form-card">
            {submitted ? (
              <div className="text-center py-12 space-y-4 contact-success-state">
                <div className="w-14 h-14 rounded-full bg-[#E5C99B] text-[#120719] flex items-center justify-center mx-auto shadow-md contact-success-icon-badge">
                  <CheckCircle2 className="w-7 h-7 contact-success-icon" />
                </div>
                <h3 className="font-editorial text-2xl sm:text-3xl text-[#F6F1E8] contact-success-title">
                  Enquiry Received
                </h3>
                <p className="text-xs sm:text-sm text-[#F6F1E8]/70 max-w-md mx-auto leading-relaxed contact-success-text">
                  Thank you, <strong className="text-[#E5C99B] contact-client-name">{formData.name}</strong>. Our senior consultant will respond promptly to coordinate your appointment.
                </p>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({ name: '', email: '', phone: '', message: '' });
                  }}
                  className="px-6 py-2 rounded-full border border-[#E5C99B]/40 text-xs text-[#E5C99B] uppercase tracking-wider hover:bg-[#E5C99B] hover:text-[#120719] transition-all contact-reset-btn"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5 contact-form">
                <div className="form-group form-group-name">
                  <label className="text-xs font-semibold text-[#E5C99B] uppercase tracking-wider block mb-1.5 form-label">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rohith Nambiar"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-[#120719] border border-[#E5C99B]/25 text-sm text-[#F6F1E8] focus:border-[#E5C99B] focus:outline-none form-input"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 form-row-two-col">
                  <div className="form-group form-group-email">
                    <label className="text-xs font-semibold text-[#E5C99B] uppercase tracking-wider block mb-1.5 form-label">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="vip@domain.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-[#120719] border border-[#E5C99B]/25 text-sm text-[#F6F1E8] focus:border-[#E5C99B] focus:outline-none form-input"
                    />
                  </div>

                  <div className="form-group form-group-phone">
                    <label className="text-xs font-semibold text-[#E5C99B] uppercase tracking-wider block mb-1.5 form-label">
                      Phone Number (Optional)
                    </label>
                    <input
                      type="tel"
                      placeholder="+91 98470..."
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-[#120719] border border-[#E5C99B]/25 text-sm text-[#F6F1E8] focus:border-[#E5C99B] focus:outline-none form-input"
                    />
                  </div>
                </div>

                <div className="form-group form-group-message">
                  <label className="text-xs font-semibold text-[#E5C99B] uppercase tracking-wider block mb-1.5 form-label">
                    Message / Custom Request *
                  </label>
                  <textarea
                    rows="4"
                    required
                    placeholder="Describe the piece, carat weight, gemstone preference, or preferred consultation date..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-[#120719] border border-[#E5C99B]/25 text-sm text-[#F6F1E8] focus:border-[#E5C99B] focus:outline-none resize-none form-textarea"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#E5C99B] hover:bg-[#F2DFBE] text-[#120719] text-xs font-sans font-semibold uppercase tracking-[0.2em] transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer form-submit-btn"
                >
                  <Send className="w-3.5 h-3.5 form-submit-icon" />
                  <span className="form-submit-text">Send Enquiry</span>
                </button>
              </form>
            )}
          </div>

          {/* Right Column: Address & Direct Channels */}
          <div className="lg:col-span-5 space-y-6 contact-info-col">
            <div className="p-6 rounded-3xl bg-[#1A0A26] border border-[#E5C99B]/20 space-y-4 contact-studio-card">
              <h3 className="font-cinzel text-base font-bold text-[#F6F1E8] contact-studio-title">
                RAZO Flagship Atelier
              </h3>
              
              <div className="flex items-start gap-3 text-xs sm:text-sm text-[#F6F1E8]/75 leading-relaxed font-sans contact-address-item">
                <MapPin className="w-4 h-4 text-[#E5C99B] flex-shrink-0 mt-1 contact-map-icon" />
                <span className="contact-address-text">
                  {BRAND_INFO.address.line1}, {BRAND_INFO.address.line2},<br />
                  {BRAND_INFO.address.city}, {BRAND_INFO.address.state} — {BRAND_INFO.address.pincode}
                </span>
              </div>

              <div className="flex items-center gap-3 text-xs sm:text-sm contact-email-item">
                <Mail className="w-4 h-4 text-[#E5C99B] flex-shrink-0 contact-mail-icon" />
                <a href={`mailto:${BRAND_INFO.email}`} className="text-[#E5C99B] hover:underline contact-email-link">
                  {BRAND_INFO.email}
                </a>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
