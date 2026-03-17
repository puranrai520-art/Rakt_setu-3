import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { X, Download, Printer, FileText, Heart, MapPin, Phone, User, Droplets, Clock, AlertTriangle } from 'lucide-react';
import { jsPDF } from 'jspdf';

const genderLabels = { male: 'Male', female: 'Female', other: 'Other' };
const urgencyLabels = { critical: 'CRITICAL', urgent: 'URGENT', normal: 'NORMAL' };

export default function PatientReport({ request, onClose }) {
    const reportRef = useRef(null);

    if (!request) return null;

    const reportDate = new Date().toLocaleDateString('en-IN', {
        year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });
    const requestDate = request.created_date
        ? new Date(request.created_date).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })
        : 'N/A';

    const generatePDF = () => {
        const doc = new jsPDF();
        const w = doc.internal.pageSize.getWidth();
        let y = 15;

        // Header
        doc.setFillColor(200, 16, 46);
        doc.rect(0, 0, w, 35, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(22);
        doc.setFont('helvetica', 'bold');
        doc.text('RaktSetu', 14, 18);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text('Blood Donation Network — Kanpur', 14, 25);
        doc.text('PATIENT EMERGENCY REPORT', 14, 31);
        doc.setFontSize(9);
        doc.text(`Report Generated: ${reportDate}`, w - 14, 25, { align: 'right' });
        doc.text(`Report ID: RPT-${(request.id || '').substring(0, 8).toUpperCase()}`, w - 14, 31, { align: 'right' });

        y = 45;

        // Patient details section
        doc.setTextColor(200, 16, 46);
        doc.setFontSize(13);
        doc.setFont('helvetica', 'bold');
        doc.text('PATIENT INFORMATION', 14, y);
        y += 2;
        doc.setDrawColor(200, 16, 46);
        doc.setLineWidth(0.5);
        doc.line(14, y, w - 14, y);
        y += 8;

        doc.setTextColor(60, 60, 60);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');

        const addField = (label, value) => {
            if (!value && value !== 0) return;
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(100, 100, 100);
            doc.text(`${label}:`, 14, y);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(30, 30, 30);
            doc.text(String(value), 70, y);
            y += 7;
        };

        addField('Patient Name', request.patient_name);
        addField('Gender', genderLabels[request.gender] || request.gender || 'Not specified');
        addField('Blood Group', request.blood_group);
        addField('Units Needed', `${request.units_needed || 1} unit(s)`);
        addField('Hemoglobin', request.hemoglobin ? `${request.hemoglobin} g/dL` : 'Not provided');
        addField('Weight', request.weight ? `${request.weight} kg` : 'Not provided');
        addField('Urgency', urgencyLabels[request.urgency] || request.urgency);
        addField('Status', (request.status || 'open').toUpperCase());

        y += 5;

        // Hospital details
        doc.setTextColor(200, 16, 46);
        doc.setFontSize(13);
        doc.setFont('helvetica', 'bold');
        doc.text('HOSPITAL & LOCATION', 14, y);
        y += 2;
        doc.line(14, y, w - 14, y);
        y += 8;

        addField('Hospital', request.hospital_name);
        addField('Contact Phone', request.contact_phone || 'Not provided');
        if (request.latitude && request.longitude) {
            addField('GPS Location', `${request.latitude.toFixed(6)}, ${request.longitude.toFixed(6)}`);
            addField('Google Maps', `maps.google.com/?q=${request.latitude},${request.longitude}`);
        }

        y += 5;

        // Additional notes
        if (request.notes) {
            doc.setTextColor(200, 16, 46);
            doc.setFontSize(13);
            doc.setFont('helvetica', 'bold');
            doc.text('ADDITIONAL NOTES', 14, y);
            y += 2;
            doc.line(14, y, w - 14, y);
            y += 8;

            doc.setTextColor(60, 60, 60);
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            const noteLines = doc.splitTextToSize(request.notes, w - 28);
            doc.text(noteLines, 14, y);
            y += noteLines.length * 6 + 5;
        }

        // Request timeline
        doc.setTextColor(200, 16, 46);
        doc.setFontSize(13);
        doc.setFont('helvetica', 'bold');
        doc.text('TIMELINE', 14, y);
        y += 2;
        doc.line(14, y, w - 14, y);
        y += 8;

        addField('Request Created', requestDate);
        addField('Report Generated', reportDate);

        // Footer
        const footerY = doc.internal.pageSize.getHeight() - 20;
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.3);
        doc.line(14, footerY, w - 14, footerY);
        doc.setTextColor(150, 150, 150);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.text('This report is generated by RaktSetu — Digital Blood Donation Network, Kanpur', 14, footerY + 5);
        doc.text('For emergencies, call 102 (Ambulance) or 108 (Emergency)', 14, footerY + 10);
        doc.text(`Page 1 of 1`, w - 14, footerY + 5, { align: 'right' });

        doc.save(`RaktSetu_Report_${request.patient_name?.replace(/\s+/g, '_') || 'Patient'}_${new Date().toISOString().split('T')[0]}.pdf`);
    };

    const handlePrint = () => {
        const printWin = window.open('', '_blank');
        if (!printWin) return;
        printWin.document.write(`
            <html><head><title>Patient Report — RaktSetu</title>
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; font-family: 'Segoe UI', system-ui, sans-serif; }
                body { padding: 24px; color: #1a1a1a; }
                .header { background: #c8102e; color: white; padding: 20px 24px; border-radius: 12px; margin-bottom: 24px; }
                .header h1 { font-size: 24px; margin-bottom: 4px; }
                .header p { font-size: 12px; opacity: 0.85; }
                .section { margin-bottom: 20px; }
                .section h2 { color: #c8102e; font-size: 14px; border-bottom: 2px solid #c8102e; padding-bottom: 6px; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 1px; }
                .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
                .field { padding: 8px 12px; background: #f8f8f8; border-radius: 8px; }
                .field .label { font-size: 10px; color: #888; text-transform: uppercase; letter-spacing: 0.5px; }
                .field .value { font-size: 13px; font-weight: 600; margin-top: 2px; }
                .urgency-critical { color: #c8102e; }
                .notes { padding: 12px; background: #f8f8f8; border-radius: 8px; font-size: 13px; line-height: 1.6; }
                .footer { margin-top: 30px; padding-top: 12px; border-top: 1px solid #ddd; font-size: 10px; color: #999; }
                @media print { body { padding: 0; } .header { border-radius: 0; } }
            </style></head><body>
            <div class="header">
                <h1>RaktSetu — Patient Report</h1>
                <p>Blood Donation Network — Kanpur, Uttar Pradesh</p>
                <p style="margin-top:4px">Report ID: RPT-${(request.id || '').substring(0, 8).toUpperCase()} | Generated: ${reportDate}</p>
            </div>
            <div class="section">
                <h2>Patient Information</h2>
                <div class="grid">
                    <div class="field"><div class="label">Name</div><div class="value">${request.patient_name || '-'}</div></div>
                    <div class="field"><div class="label">Gender</div><div class="value">${genderLabels[request.gender] || request.gender || '-'}</div></div>
                    <div class="field"><div class="label">Blood Group</div><div class="value" style="color:#c8102e;font-size:16px">${request.blood_group}</div></div>
                    <div class="field"><div class="label">Units Needed</div><div class="value">${request.units_needed || 1}</div></div>
                    <div class="field"><div class="label">Hemoglobin</div><div class="value">${request.hemoglobin ? request.hemoglobin + ' g/dL' : 'Not provided'}</div></div>
                    <div class="field"><div class="label">Weight</div><div class="value">${request.weight ? request.weight + ' kg' : 'Not provided'}</div></div>
                    <div class="field"><div class="label">Urgency</div><div class="value urgency-critical">${(request.urgency || 'normal').toUpperCase()}</div></div>
                    <div class="field"><div class="label">Status</div><div class="value">${(request.status || 'open').toUpperCase()}</div></div>
                </div>
            </div>
            <div class="section">
                <h2>Hospital & Contact</h2>
                <div class="grid">
                    <div class="field"><div class="label">Hospital</div><div class="value">${request.hospital_name || '-'}</div></div>
                    <div class="field"><div class="label">Contact Phone</div><div class="value">${request.contact_phone || '-'}</div></div>
                    ${request.latitude ? `<div class="field"><div class="label">GPS</div><div class="value">${request.latitude.toFixed(4)}, ${request.longitude.toFixed(4)}</div></div>` : ''}
                </div>
            </div>
            ${request.notes ? `<div class="section"><h2>Notes</h2><div class="notes">${request.notes}</div></div>` : ''}
            <div class="section">
                <h2>Timeline</h2>
                <div class="grid">
                    <div class="field"><div class="label">Request Created</div><div class="value">${requestDate}</div></div>
                    <div class="field"><div class="label">Report Generated</div><div class="value">${reportDate}</div></div>
                </div>
            </div>
            <div class="footer">
                <p>This report is generated by RaktSetu — Digital Blood Donation Network, Kanpur</p>
                <p>For emergencies, call 102 (Ambulance) or 108 (Emergency)</p>
            </div>
            </body></html>
        `);
        printWin.document.close();
        setTimeout(() => printWin.print(), 500);
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                className="relative max-w-2xl w-full bg-[#0a0a0a] border border-white/10 rounded-2xl overflow-hidden shadow-2xl my-4 max-h-[95vh] flex flex-col">

                {/* Header */}
                <div className="bg-gradient-to-r from-primary to-red-700 px-6 py-4 flex items-center justify-between flex-shrink-0">
                    <div className="flex items-center gap-3">
                        <FileText className="w-6 h-6 text-white" />
                        <div>
                            <h2 className="text-white font-display font-bold text-lg">Patient Report</h2>
                            <p className="text-red-100 text-xs">RPT-{(request.id || '').substring(0, 8).toUpperCase()}</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={generatePDF}
                            className="flex items-center gap-1.5 bg-white/20 hover:bg-white/30 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors">
                            <Download className="w-3.5 h-3.5" /> PDF
                        </button>
                        <button onClick={handlePrint}
                            className="flex items-center gap-1.5 bg-white/20 hover:bg-white/30 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors">
                            <Printer className="w-3.5 h-3.5" /> Print
                        </button>
                        <button onClick={onClose}
                            className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition-colors">
                            <X className="w-4 h-4 text-white" />
                        </button>
                    </div>
                </div>

                <div ref={reportRef} className="p-6 overflow-y-auto flex-1 space-y-5">
                    {/* Patient Info */}
                    <div>
                        <h3 className="text-primary text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2">
                            <User className="w-3.5 h-3.5" /> Patient Information
                        </h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            <div className="bg-white/5 rounded-lg p-3">
                                <span className="text-white/40 text-[10px] uppercase tracking-wider">Name</span>
                                <p className="text-white font-semibold text-sm mt-0.5">{request.patient_name}</p>
                            </div>
                            <div className="bg-white/5 rounded-lg p-3">
                                <span className="text-white/40 text-[10px] uppercase tracking-wider">Gender</span>
                                <p className="text-white font-semibold text-sm mt-0.5">{genderLabels[request.gender] || request.gender || '-'}</p>
                            </div>
                            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                                <span className="text-white/40 text-[10px] uppercase tracking-wider">Blood Group</span>
                                <p className="text-red-400 font-bold text-lg mt-0.5">{request.blood_group}</p>
                            </div>
                            <div className="bg-white/5 rounded-lg p-3">
                                <span className="text-white/40 text-[10px] uppercase tracking-wider">Units Needed</span>
                                <p className="text-white font-semibold text-sm mt-0.5">{request.units_needed || 1}</p>
                            </div>
                            <div className="bg-white/5 rounded-lg p-3">
                                <span className="text-white/40 text-[10px] uppercase tracking-wider">Hemoglobin</span>
                                <p className="text-white font-semibold text-sm mt-0.5">{request.hemoglobin ? `${request.hemoglobin} g/dL` : '-'}</p>
                            </div>
                            <div className="bg-white/5 rounded-lg p-3">
                                <span className="text-white/40 text-[10px] uppercase tracking-wider">Weight</span>
                                <p className="text-white font-semibold text-sm mt-0.5">{request.weight ? `${request.weight} kg` : '-'}</p>
                            </div>
                            <div className="bg-white/5 rounded-lg p-3">
                                <span className="text-white/40 text-[10px] uppercase tracking-wider">Urgency</span>
                                <p className={`font-bold text-sm mt-0.5 ${request.urgency === 'critical' ? 'text-red-400' : request.urgency === 'urgent' ? 'text-orange-400' : 'text-green-400'}`}>
                                    {(request.urgency || 'normal').toUpperCase()}
                                </p>
                            </div>
                            <div className="bg-white/5 rounded-lg p-3">
                                <span className="text-white/40 text-[10px] uppercase tracking-wider">Status</span>
                                <p className="text-white font-semibold text-sm mt-0.5">{(request.status || 'open').toUpperCase()}</p>
                            </div>
                        </div>
                    </div>

                    {/* Hospital & Location */}
                    <div>
                        <h3 className="text-primary text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2">
                            <MapPin className="w-3.5 h-3.5" /> Hospital & Location
                        </h3>
                        <div className="grid grid-cols-2 gap-2">
                            <div className="bg-white/5 rounded-lg p-3">
                                <span className="text-white/40 text-[10px] uppercase tracking-wider">Hospital</span>
                                <p className="text-white font-semibold text-sm mt-0.5">{request.hospital_name}</p>
                            </div>
                            <div className="bg-white/5 rounded-lg p-3">
                                <span className="text-white/40 text-[10px] uppercase tracking-wider">Contact</span>
                                <p className="text-white font-semibold text-sm mt-0.5">{request.contact_phone || '-'}</p>
                            </div>
                            {request.latitude && request.longitude && (
                                <div className="bg-white/5 rounded-lg p-3 col-span-2">
                                    <span className="text-white/40 text-[10px] uppercase tracking-wider">GPS Coordinates</span>
                                    <p className="text-white font-semibold text-sm mt-0.5">{request.latitude.toFixed(6)}, {request.longitude.toFixed(6)}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Notes */}
                    {request.notes && (
                        <div>
                            <h3 className="text-primary text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2">
                                <AlertTriangle className="w-3.5 h-3.5" /> Additional Notes
                            </h3>
                            <div className="bg-white/5 rounded-lg p-3">
                                <p className="text-white/70 text-sm leading-relaxed">{request.notes}</p>
                            </div>
                        </div>
                    )}

                    {/* Timeline */}
                    <div>
                        <h3 className="text-primary text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5" /> Timeline
                        </h3>
                        <div className="grid grid-cols-2 gap-2">
                            <div className="bg-white/5 rounded-lg p-3">
                                <span className="text-white/40 text-[10px] uppercase tracking-wider">Request Created</span>
                                <p className="text-white font-semibold text-xs mt-0.5">{requestDate}</p>
                            </div>
                            <div className="bg-white/5 rounded-lg p-3">
                                <span className="text-white/40 text-[10px] uppercase tracking-wider">Report Generated</span>
                                <p className="text-white font-semibold text-xs mt-0.5">{reportDate}</p>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="border-t border-white/5 pt-4 text-center">
                        <p className="text-white/20 text-xs">RaktSetu — Digital Blood Donation Network, Kanpur</p>
                        <p className="text-white/15 text-[10px] mt-1">For emergencies, call 102 (Ambulance) or 108 (Emergency)</p>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
}
