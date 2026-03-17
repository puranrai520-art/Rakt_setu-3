import { supabase } from './supabaseClient';
import { KANPUR_HOSPITALS, KANPUR_BLOOD_CENTERS } from './kanpurData';

// ============================================================
// Generic CRUD helpers for Supabase tables
// ============================================================

async function list(table, orderBy = 'created_at', limit = 100, ascending = false) {
    const { data, error } = await supabase
        .from(table)
        .select('*')
        .order(orderBy, { ascending })
        .limit(limit);
    if (error) { console.error(`list ${table}:`, error); return []; }
    return data || [];
}

async function filter(table, filters = {}, orderBy = 'created_at', ascending = false) {
    let query = supabase.from(table).select('*');
    Object.entries(filters).forEach(([key, value]) => {
        query = query.eq(key, value);
    });
    query = query.order(orderBy, { ascending });
    const { data, error } = await query;
    if (error) { console.error(`filter ${table}:`, error); return []; }
    return data || [];
}

async function create(table, record) {
    const { data, error } = await supabase
        .from(table)
        .insert(record)
        .select()
        .single();
    if (error) { console.error(`create ${table}:`, error); throw error; }
    return data;
}

async function update(table, id, updates) {
    const { data, error } = await supabase
        .from(table)
        .update(updates)
        .eq('id', id)
        .select()
        .single();
    if (error) { console.error(`update ${table}:`, error); throw error; }
    return data;
}

async function remove(table, id) {
    const { error } = await supabase
        .from(table)
        .delete()
        .eq('id', id);
    if (error) { console.error(`delete ${table}:`, error); throw error; }
}

async function getById(table, id) {
    const { data, error } = await supabase
        .from(table)
        .select('*')
        .eq('id', id)
        .single();
    if (error) { console.error(`getById ${table}:`, error); return null; }
    return data;
}

// ============================================================
// Entity-specific APIs (match the base44 SDK interface)
// ============================================================

export const BloodRequest = {
    list: (orderBy = 'created_at') => {
        const ascending = !orderBy.startsWith('-');
        const col = orderBy.replace(/^-/, '');
        return list('blood_requests', col, 200, ascending);
    },
    filter: (filters) => filter('blood_requests', filters),
    create: (data) => create('blood_requests', { ...data, created_date: new Date().toISOString() }),
    update: (id, updates) => update('blood_requests', id, updates),
    delete: (id) => remove('blood_requests', id),
    getById: (id) => getById('blood_requests', id),
    subscribe: (callback) => {
        const channel = supabase
            .channel('blood_requests_realtime')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'blood_requests' }, (payload) => {
                callback({
                    type: payload.eventType === 'INSERT' ? 'create' : payload.eventType === 'UPDATE' ? 'update' : 'delete',
                    data: payload.new || payload.old,
                });
            })
            .subscribe();
        return () => supabase.removeChannel(channel);
    },
};

export const Hospital = {
    list: async () => {
        const data = await list('hospitals', 'name', 200, true);
        return data.length > 0 ? data : KANPUR_HOSPITALS;
    },
    filter: (filters) => filter('hospitals', filters),
    create: (data) => create('hospitals', data),
    update: (id, updates) => update('hospitals', id, updates),
    getById: (id) => getById('hospitals', id),
};

export const BloodCenter = {
    list: async () => {
        const data = await list('blood_centers', 'name', 200, true);
        return data.length > 0 ? data : KANPUR_BLOOD_CENTERS;
    },
    filter: (filters) => filter('blood_centers', filters),
    create: (data) => create('blood_centers', data),
    update: (id, updates) => update('blood_centers', id, updates),
    getById: (id) => getById('blood_centers', id),
};

export const EligibilityCheck = {
    list: () => list('eligibility_checks', 'created_at', 100, false),
    create: (data) => create('eligibility_checks', { ...data, created_at: new Date().toISOString() }),
};

export const Donation = {
    list: (orderBy = '-donated_at', limit = 50) => {
        const ascending = !orderBy.startsWith('-');
        const col = orderBy.replace(/^-/, '');
        return list('donations', col, limit, ascending);
    },
    create: (data) => create('donations', data),
    filter: (filters) => filter('donations', filters),
    getByUserId: async (userId) => {
        const { data, error } = await supabase
            .from('donations')
            .select('*')
            .eq('user_id', userId)
            .order('donated_at', { ascending: false });
        if (error) { console.error('getByUserId donations:', error); return []; }
        return data || [];
    },
};

// Convenience namespace
const db = { BloodRequest, Hospital, BloodCenter, EligibilityCheck, Donation };
export default db;
