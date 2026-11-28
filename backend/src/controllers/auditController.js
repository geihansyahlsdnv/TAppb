import { auditModel } from '../models/auditModel.js';
import { depositModel } from '../models/depositModel.js';

function validateAudit(body) {
  if (!body.deposit_id) return 'Setoran wajib dipilih';
  if (!body.auditor_name || !String(body.auditor_name).trim()) return 'Nama auditor wajib diisi';
  if (body.actual_weight_kg === undefined || body.actual_weight_kg === null || body.actual_weight_kg === '') return 'Berat aktual wajib diisi';
  if (typeof body.actual_weight_kg !== 'number' || Number.isNaN(body.actual_weight_kg) || body.actual_weight_kg < 0) return 'Berat aktual harus berupa angka tidak negatif';
  if (!['sesuai', 'selisih', 'ditolak'].includes(body.result)) return 'Hasil audit tidak valid';
  return null;
}

export const auditController = {
  async getAll(req, res) {
    try {
      res.status(200).json(await auditModel.getAll());
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async getById(req, res) {
    try {
      const audit = await auditModel.getById(req.params.id);
      if (!audit) return res.status(404).json({ error: 'Audit tidak ditemukan' });
      res.status(200).json(audit);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async create(req, res) {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const validationError = validateAudit(body);
      if (validationError) return res.status(400).json({ error: validationError });

      const deposit = await depositModel.getById(body.deposit_id);
      if (!deposit) return res.status(404).json({ error: 'Setoran tidak ditemukan' });

      const existingAudit = await auditModel.getByDepositId(body.deposit_id);
      if (existingAudit) return res.status(400).json({ error: 'Setoran sudah memiliki audit' });

      const payload = {
        deposit_id: body.deposit_id,
        auditor_name: body.auditor_name.trim(),
        actual_weight_kg: Number(body.actual_weight_kg),
        result: body.result,
        notes: body.notes || null
      };
      const audit = await auditModel.create(payload);
      await depositModel.setStatus(body.deposit_id, 'audited');
      res.status(201).json(audit);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async update(req, res) {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const validationError = validateAudit(body);
      if (validationError) return res.status(400).json({ error: validationError });

      const currentAudit = await auditModel.getById(req.params.id);
      if (!currentAudit) return res.status(404).json({ error: 'Audit tidak ditemukan' });

      if (body.deposit_id !== currentAudit.deposit_id) {
        const deposit = await depositModel.getById(body.deposit_id);
        if (!deposit) return res.status(404).json({ error: 'Setoran tidak ditemukan' });

        const existingAudit = await auditModel.getByDepositId(body.deposit_id);
        if (existingAudit && existingAudit.id !== req.params.id) {
          return res.status(400).json({ error: 'Setoran sudah memiliki audit' });
        }
      }

      const payload = {
        deposit_id: body.deposit_id,
        auditor_name: body.auditor_name.trim(),
        actual_weight_kg: Number(body.actual_weight_kg),
        result: body.result,
        notes: body.notes || null
      };
      const audit = await auditModel.update(req.params.id, payload);
      if (!audit) return res.status(404).json({ error: 'Audit tidak ditemukan' });

      if (body.deposit_id !== currentAudit.deposit_id) {
        await depositModel.setStatus(currentAudit.deposit_id, 'pending');
        await depositModel.setStatus(body.deposit_id, 'audited');
      }
      res.status(200).json(audit);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async remove(req, res) {
    try {
      const audit = await auditModel.remove(req.params.id);
      if (!audit) return res.status(404).json({ error: 'Audit tidak ditemukan' });
      await depositModel.setStatus(audit.deposit_id, 'pending');
      res.status(200).json(audit);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
};
