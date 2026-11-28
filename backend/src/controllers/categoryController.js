import { categoryModel } from '../models/categoryModel.js';

export const categoryController = {
  async getAll(req, res) {
    try {
      res.status(200).json(await categoryModel.getAll());
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async getById(req, res) {
    try {
      const category = await categoryModel.getById(req.params.id);
      if (!category) return res.status(404).json({ error: 'Kategori tidak ditemukan' });
      res.status(200).json(category);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async create(req, res) {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      if (!name) return res.status(400).json({ error: 'Nama kategori wajib diisi' });
      res.status(201).json(await categoryModel.create({ name }));
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async update(req, res) {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      if (!name) return res.status(400).json({ error: 'Nama kategori wajib diisi' });
      const category = await categoryModel.update(req.params.id, { name });
      if (!category) return res.status(404).json({ error: 'Kategori tidak ditemukan' });
      res.status(200).json(category);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async remove(req, res) {
    try {
      const category = await categoryModel.remove(req.params.id);
      if (!category) return res.status(404).json({ error: 'Kategori tidak ditemukan' });
      res.status(200).json(category);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
};
