const Service = require("../models/service.model");
const wrap = require("../utils/wrap");

exports.list = wrap(async (req, res) => res.json(await Service.all()));
