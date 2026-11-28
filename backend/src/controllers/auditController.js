import { auditModel } from '../models/auditModel.js';
import { categoryModel } from '../models/categoryModel.js';
import { depositModel } from '../models/depositModel.js';

function validateAudit(body) {
  if (typeof body.deposit_id !== 'string' || !body.deposit_id.trim()) return 'Setoran wajib dipilih';
  if (typeof body.category_id !== 'string' || !body.category_id.trim()) return 'Kategori hasil audit wajib dipilih';
  if (!body.auditor_name || !String(body.auditor_name).trim()) return 'Nama auditor wajib diisi';
  if (body.actual_weight_kg === undefined || body.actual_weight_kg === null || body.actual_weight_kg === '') return 'Berat aktual wajib diisi';
  if (typeof body.actual_weight_kg !== 'number' || Number.isNaN(body.actual_weight_kg) || body.actual_weight_kg < 0) return 'Berat aktual harus berupa angka tidak negatif';
  return null;
}

function snapshotDeposit(deposit) {
  return {
    deposit_id: deposit.id,
    depositor_name: deposit.depositor_name,
    category_id: deposit.category_id,
    category_name: deposit.waste_categories?.name || null,
    weight_kg: deposit.weight_kg,
    deposit_date: deposit.deposit_date,
    notes: deposit.notes
  };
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

      const category = await categoryModel.getById(body.category_id);
      if (!category) return res.status(404).json({ error: 'Kategori hasil audit tidak ditemukan' });

      const existingAudit = await auditModel.getByDepositId(body.deposit_id);
      if (existingAudit) return res.status(400).json({ error: 'Setoran sudah memiliki audit' });

      const payload = {
        deposit_id: body.deposit_id,
        category_id: category.id,
        deposit_snapshot: snapshotDeposit(deposit),
        auditor_name: body.auditor_name.trim(),
        actual_weight_kg: Number(body.actual_weight_kg),
        notes: body.notes || null
      };
      const audit = await auditModel.create(payload);
      const updatedDeposit = await depositModel.setClassification(body.deposit_id, category.id, 'audited');
      if (!updatedDeposit) throw new Error('Setoran tidak ditemukan saat menyimpan hasil audit');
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

      const deposit = await depositModel.getById(body.deposit_id);
      if (!deposit) return res.status(404).json({ error: 'Setoran tidak ditemukan' });

      const category = await categoryModel.getById(body.category_id);
      if (!category) return res.status(404).json({ error: 'Kategori hasil audit tidak ditemukan' });

      if (body.deposit_id !== currentAudit.deposit_id) {
        const existingAudit = await auditModel.getByDepositId(body.deposit_id);
        if (existingAudit && existingAudit.id !== req.params.id) {
          return res.status(400).json({ error: 'Setoran sudah memiliki audit' });
        }
      }

      const payload = {
        deposit_id: body.deposit_id,
        category_id: category.id,
        deposit_snapshot: body.deposit_id === currentAudit.deposit_id
          ? currentAudit.deposit_snapshot
          : snapshotDeposit(deposit),
        auditor_name: body.auditor_name.trim(),
        actual_weight_kg: Number(body.actual_weight_kg),
        notes: body.notes || null
      };
      const audit = await auditModel.update(req.params.id, payload);
      if (!audit) return res.status(404).json({ error: 'Audit tidak ditemukan' });

      if (body.deposit_id !== currentAudit.deposit_id) {
        if (currentAudit.deposit_id) {
          const originalCategoryId = currentAudit.deposit_snapshot?.category_id;
          if (originalCategoryId) {
            await depositModel.setClassification(currentAudit.deposit_id, originalCategoryId, 'pending');
          }
        }
      }
      const updatedDeposit = await depositModel.setClassification(body.deposit_id, category.id, 'audited');
      if (!updatedDeposit) throw new Error('Setoran tidak ditemukan saat menyimpan hasil audit');
      res.status(200).json(audit);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async remove(req, res) {
    try {
      const audit = await auditModel.remove(req.params.id);
      if (!audit) return res.status(404).json({ error: 'Audit tidak ditemukan' });
      if (audit.deposit_id) {
        const originalCategoryId = audit.deposit_snapshot?.category_id;
        if (originalCategoryId) {
          await depositModel.setClassification(audit.deposit_id, originalCategoryId, 'pending');
        }
      }
      res.status(200).json(audit);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
};
