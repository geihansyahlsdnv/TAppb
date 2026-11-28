import { depositModel } from '../models/depositModel.js';

function validateDeposit(body) {
  if (!body.depositor_name || !String(body.depositor_name).trim()) return 'Nama penyetor wajib diisi';
  if (!body.category_id) return 'Kategori wajib dipilih';
  if (body.weight_kg === undefined || body.weight_kg === null || body.weight_kg === '') return 'Berat setoran wajib diisi';
  if (typeof body.weight_kg !== 'number' || Number.isNaN(body.weight_kg) || body.weight_kg <= 0) return 'Berat setoran harus berupa angka lebih besar dari 0';
  if (body.status && !['pending', 'audited'].includes(body.status)) return 'Status tidak valid';
  return null;
}

export const depositController = {
  async getAll(req, res) {
    try {
      const { status } = req.query;
      if (status && !['pending', 'audited'].includes(status)) {
        return res.status(400).json({ error: 'Status tidak valid' });
      }
      res.status(200).json(await depositModel.getAll(status));
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async getById(req, res) {
    try {
      const deposit = await depositModel.getById(req.params.id);
      if (!deposit) return res.status(404).json({ error: 'Setoran tidak ditemukan' });
      res.status(200).json(deposit);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async create(req, res) {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const validationError = validateDeposit(body);
      if (validationError) return res.status(400).json({ error: validationError });

      const payload = {
        depositor_name: body.depositor_name.trim(),
        category_id: body.category_id,
        weight_kg: Number(body.weight_kg),
        deposit_date: body.deposit_date || undefined,
        status: body.status || 'pending',
        notes: body.notes || null
      };
      res.status(201).json(await depositModel.create(payload));
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async update(req, res) {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const validationError = validateDeposit(body);
      if (validationError) return res.status(400).json({ error: validationError });

      const payload = {
        depositor_name: body.depositor_name.trim(),
        category_id: body.category_id,
        weight_kg: Number(body.weight_kg),
        deposit_date: body.deposit_date,
        status: body.status,
        notes: body.notes || null
      };
      const deposit = await depositModel.update(req.params.id, payload);
      if (!deposit) return res.status(404).json({ error: 'Setoran tidak ditemukan' });
      res.status(200).json(deposit);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async remove(req, res) {
    try {
      const deposit = await depositModel.remove(req.params.id);
      if (!deposit) return res.status(404).json({ error: 'Setoran tidak ditemukan' });
      res.status(200).json(deposit);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
};
