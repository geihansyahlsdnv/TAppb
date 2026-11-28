import { supabase } from '../config/supabaseClient.js';

const auditSelect = '*, deposits(*, waste_categories(id, name))';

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
      .select('*')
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
      .select('deposit_id')
      .maybeSingle();
    if (error) throw error;
    return data;
  }
};
