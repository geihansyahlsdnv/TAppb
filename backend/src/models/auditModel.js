import { supabase } from '../config/supabaseClient.js';

const auditSelect = 'id, deposit_id, category_id, deposit_snapshot, auditor_name, actual_weight_kg, notes, audited_at, audited_category:waste_categories!audits_category_id_fkey(id, name), deposits(*, waste_categories(id, name))';

export const auditModel = {
  async getAll() {
    const { data, error } = await supabase
      .from('audits')
      .select(auditSelect)
      .order('audited_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  async getById(id) {
    const { data, error } = await supabase
      .from('audits')
      .select(auditSelect)
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async getByDepositId(depositId) {
    const { data, error } = await supabase
      .from('audits')
      .select('id, deposit_id')
      .eq('deposit_id', depositId)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async create(payload) {
    const { data, error } = await supabase
      .from('audits')
      .insert(payload)
      .select(auditSelect)
      .single();
    if (error) throw error;
    return data;
  },

  async update(id, payload) {
    const { data, error } = await supabase
      .from('audits')
      .update(payload)
      .eq('id', id)
      .select(auditSelect)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async remove(id) {
    const { data, error } = await supabase
      .from('audits')
      .delete()
      .eq('id', id)
      .select('deposit_id, category_id, deposit_snapshot')
      .maybeSingle();
    if (error) throw error;
    return data;
  }
};
