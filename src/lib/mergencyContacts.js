// Emergency contacts management
const STORAGE_KEY = 'raktsetu_emergency_contacts';

export function getContacts() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
        return [];
    }
}

export function saveContacts(contacts) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
}

export function addContact(contact) {
    const contacts = getContacts();
    const updated = [...contacts, { ...contact, id: Date.now().toString() }];
    saveContacts(updated);
    return updated;
}

export function removeContact(id) {
    const updated = getContacts().filter(c => c.id !== id);
    saveContacts(updated);
    return updated;
}

export const EMERGENCY_NUMBERS = [
    { label: 'Ambulance (108)', number: '108', icon: '🚑' },
    { label: 'Police (100)', number: '100', icon: '👮' },
    { label: 'Emergency (112)', number: '112', icon: '🆘' },
];

export function initiateCall(number) {
    window.location.href = `tel:${number}`;
}

export function getDonorSinceLastDonation(lastDonatedDate) {
    if (!lastDonatedDate) return null;
    const last = new Date(lastDonatedDate);
    const now = new Date();
    const diffDays = Math.floor((now - last) / (1000 * 60 * 60 * 24));
    const nextEligible = new Date(last);
    nextEligible.setDate(nextEligible.getDate() + 90);
    const daysLeft = Math.max(0, Math.ceil((nextEligible - now) / (1000 * 60 * 60 * 24)));
    return { diffDays, daysLeft, nextEligible, isEligible: daysLeft === 0 };
}