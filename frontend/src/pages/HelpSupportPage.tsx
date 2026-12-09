import React, { useState } from 'react';
import {
  HelpCircle,
  Camera,
  MapPin,
  CheckCircle2,
  Clock,
  Layers,
  Send,
  AlertCircle,
  FileQuestion,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Compass,
} from 'lucide-react';

export const HelpSupportPage: React.FC = () => {
  const [activeFaq, setActiveFaq] = useState<number | null>(0);

  // Contact form state
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('REPORTING');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmitInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!subject.trim()) {
      setFormError('Please enter a brief subject line.');
      return;
    }
    if (message.trim().length < 10) {
      setFormError('Please provide more details in your message (at least 10 characters).');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      const ticketNum = `SUP-${Math.floor(10000 + Math.random() * 90000)}`;
      setSubmittedTicket(ticketNum);
      setSubject('');
      setMessage('');
    }, 600);
  };

  const faqs = [
    {
      q: 'How does CivicSense AI detect and verify civic issues?',
      a: 'When you take or upload a photograph of a pothole, open manhole, waterlogging, or damaged streetlight, our YOLOv8 computer vision model analyzes the image pixels in real time. It predicts the defect category, estimates physical dimensions (area and depth), calculates a hazard index using XGBoost, and generates an emergency SLA for municipal field workers.',
    },
    {
      q: 'Why does CivicSense request my GPS location, and how can I enable it?',
      a: 'Automatic GPS coordinates ensure municipal repair crews dispatch precisely to the exact street segment without confusion. If your browser asks for permission, click "Allow". If blocked, look for the lock/tune icon in your browser address bar (top-left on Chrome/Edge/Firefox), set "Location" to "Allow", and refresh. If you are reporting from home about an issue observed elsewhere, simply check the "The issue is at a different location" box.',
    },
    {
      q: 'Why does the camera viewfinder ask for permission on laptop or desktop?',
      a: 'The "Take Photo" feature uses your webcam or phone camera to capture real photos of civic defects directly within the application. You can allow camera access when prompted, switch between front and rear cameras, or use the "Upload from Gallery" button if you already have an image saved.',
    },
    {
      q: 'What do the different complaint statuses mean?',
      a: '• REPORTED: Complaint received and stored.\n• ANALYZING: AI computer vision evaluating defect contours and risk.\n• VERIFIED: Incident validated, confidence verified, and SLA assigned.\n• ASSIGNED: Assigned to a specific municipal field crew (e.g., Crew Alpha).\n• IN_PROGRESS: Repair teams currently on-site executing remediation.\n• RESOLVED: Repairs completed, compacted, and photo evidence verified.',
    },
    {
      q: 'What should I do if an issue is already reported nearby?',
      a: 'Check our "Nearby Issues" or "Civic Map" page before filing. If the incident is already visible with status VERIFIED or ASSIGNED, municipal crews are already notified. You can track its live progress instead of submitting duplicate tickets.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-950">Help & Citizen Support</h1>
        <p className="text-xs text-slate-500 mt-1">
          Everything you need to know about reporting civic hazards, browser permissions, and ticket tracking.
        </p>
      </div>

      {/* Guide Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Step-by-Step Reporting */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle space-y-2">
          <div className="w-10 h-10 rounded-xl bg-civic-navy-100 text-civic-navy-800 flex items-center justify-center">
            <Camera className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">4-Stage Reporting</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            1. Snap or upload photo.<br />
            2. AI automatically acquires GPS fix.<br />
            3. Choose defect category.<br />
            4. Receive verified ticket with SLA.
          </p>
        </div>

        {/* GPS & Permissions Guide */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle space-y-2">
          <div className="w-10 h-10 rounded-xl bg-civic-teal-100 text-civic-teal-800 flex items-center justify-center">
            <MapPin className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">GPS & Camera Guidance</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Ensure browser location permissions are granted for automatic geotagging. Use the optional checkbox if the defect is at an alternative street site.
          </p>
        </div>

        {/* Status Lifecycle */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle space-y-2">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">SLA & Transparency</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Every critical defect receives an automated 24 to 72 hour dispatch window. Track live progress under My Reports or interactive Civic Map.
          </p>
        </div>
      </div>

      {/* Complaint Status Visual Timeline Explanation */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle space-y-4">
        <h3 className="text-sm font-bold text-slate-900">Explanation of Complaint Statuses</h3>
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-center text-xs">
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
            <span className="font-bold text-slate-900 block">REPORTED</span>
            <span className="text-[10px] text-slate-500">Citizen submitted photo & coordinates</span>
          </div>
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg space-y-1">
            <span className="font-bold text-blue-900 block">ANALYZING</span>
            <span className="text-[10px] text-blue-700">YOLOv8 vision calculating depth & volume</span>
          </div>
          <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg space-y-1">
            <span className="font-bold text-purple-900 block">VERIFIED</span>
            <span className="text-[10px] text-purple-700">Validated risk score & mandated SLA</span>
          </div>
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg space-y-1">
            <span className="font-bold text-amber-900 block">ASSIGNED</span>
            <span className="text-[10px] text-amber-700">Assigned to municipal field crew</span>
          </div>
          <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-lg space-y-1">
            <span className="font-bold text-indigo-900 block">IN_PROGRESS</span>
            <span className="text-[10px] text-indigo-700">Field crew on-site repairing defect</span>
          </div>
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg space-y-1">
            <span className="font-bold text-emerald-900 block">RESOLVED</span>
            <span className="text-[10px] text-emerald-700">Repaired & verified with proof photo</span>
          </div>
        </div>
      </div>

      {/* Frequently Asked Questions Accordion */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-subtle overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <h3 className="text-sm font-bold text-slate-900">Frequently Asked Questions</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {faqs.map((faq, idx) => {
            const isOpen = activeFaq === idx;
            return (
              <div key={idx} className="p-4">
                <button
                  type="button"
                  onClick={() => setActiveFaq(isOpen ? null : idx)}
                  className="w-full text-left flex items-center justify-between text-xs font-bold text-slate-800 hover:text-civic-navy-900"
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed whitespace-pre-line pl-1">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Contact & Support Inquiry Form */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle space-y-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Contact Municipal Citizen Helpdesk</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Need assistance with an existing ticket, account inquiry, or municipal escalation? Send a message to our support coordinators.
          </p>
        </div>

        {submittedTicket ? (
          <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-2">
            <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-emerald-950">Support Request Logged</h4>
            <p className="text-xs text-emerald-800">
              Your inquiry has been assigned ticket ID <strong>{submittedTicket}</strong>. A municipal citizen service officer will review and respond within 24 hours.
            </p>
            <button
              onClick={() => setSubmittedTicket(null)}
              className="mt-2 text-xs font-bold text-emerald-900 underline"
            >
              Submit another question
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmitInquiry} className="space-y-4 text-xs">
            {formError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Inquiry Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-civic-navy-700"
                >
                  <option value="REPORTING">Reporting / Camera / GPS Help</option>
                  <option value="TICKET_STATUS">Existing Ticket Status Escalation</option>
                  <option value="WARD_QUESTION">Ward Infrastructure Question</option>
                  <option value="FEEDBACK">Feedback & Suggestion</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Subject Headline</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Question about pothole repair on MG Road"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-civic-navy-700"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Detailed Message</label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Explain your question or provide reference ticket numbers..."
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-civic-navy-700"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2.5 bg-civic-navy-800 hover:bg-civic-navy-900 text-white font-bold rounded-lg shadow-sm flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSubmitting ? 'Submitting...' : 'Send Support Request'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
