import { supabase } from '../config/supabaseClient.js';

export async function getSummary(req, res) {
  try {
    const { data: deposits, error } = await supabase
      .from('deposits')
      .select('weight_kg, status, waste_categories(id, name)');
    if (error) throw error;

    const pendingCount = deposits.filter((item) => item.status === 'pending').length;
    const auditedCount = deposits.filter((item) => item.status === 'audited').length;
    const totalWeight = deposits.reduce((sum, item) => sum + Number(item.weight_kg), 0);
    const categoryMap = new Map();

    for (const deposit of deposits) {
      const category = deposit.waste_categories;
      if (!category) continue;
      const current = categoryMap.get(category.id) || {
        name: category.name,
        count: 0,
        total_weight_kg: 0
      };
      current.count += 1;
      current.total_weight_kg += Number(deposit.weight_kg);
      categoryMap.set(category.id, current);
    }

    res.status(200).json({
      total_deposits: deposits.length,
      total_weight_kg: Number(totalWeight.toFixed(2)),
      pending_count: pendingCount,
      audited_count: auditedCount,
      categories: Array.from(categoryMap.values()).map((item) => ({
        name: item.name,
        count: item.count,
        total_weight_kg: Number(item.total_weight_kg.toFixed(2))
      }))
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
