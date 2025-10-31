const Product = require('../models/product.model');

exports.getAll = async (req, res) => res.json(await Product.find());
exports.getOne = async (req, res) => res.json(await Product.findById(req.params.id));
exports.create = async (req, res) => res.json(await Product.create(req.body));
exports.update = async (req, res) => res.json(await Product.findByIdAndUpdate(req.params.id, req.body, { new: true }));
exports.remove = async (req, res) => res.json(await Product.findByIdAndDelete(req.params.id));
