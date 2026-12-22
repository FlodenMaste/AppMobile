const router = require("express").Router();
const auth = require("../middlewares/auth");
const c = require("../controllers/service.controller");

router.get("/", auth, c.list);

module.exports = router;
