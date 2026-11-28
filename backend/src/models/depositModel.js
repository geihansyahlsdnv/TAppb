import { supabase } from '../config/supabaseClient.js';

export const depositModel = {
  async getAll(status) {
    let query = supabase
      .from('deposits')
      .select('*, waste_categories(id, name)')
      .order('deposit_date', { ascending: false });

    if (status) query = query.eq('status', status);

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  async getById(id) {
    const { data, error } = await supabase
      .from('deposits')
      .select('*, waste_categories(id, name), audits(id, category_id, auditor_name, actual_weight_kg, notes, audited_at, audited_category:waste_categories!audits_category_id_fkey(id, name))')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async create(payload) {
    const { data, error } = await supabase
      .from('deposits')
      .insert(payload)
      .select('*, waste_categories(id, name)')
      .single();
    if (error) throw error;
    return data;
  },

  async update(id, payload) {
    const { data, error } = await supabase
      .from('deposits')
      .update(payload)
      .eq('id', id)
      .select('*, waste_categories(id, name)')
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async setClassification(id, categoryId, status) {
    const { data, error } = await supabase
      .from('deposits')
      .update({ category_id: categoryId, status })
      .eq('id', id)
      .select()
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async remove(id) {
    const { data, error } = await supabase
      .from('deposits')
      .delete()
      .eq('id', id)
      .select()
      .maybeSingle();
    if (error) throw error;
    return data;
  }
};
