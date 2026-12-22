const router = require("express").Router();
const auth = require("../middlewares/auth");
const c = require("../controllers/appointment.controller");

router.use(auth);
router.get("/", c.list);
router.get("/slots", c.slots); // avant "/:id"
router.get("/:id", c.getOne);
router.post("/", c.create);
router.put("/:id", c.update);
router.delete("/:id", c.cancel);

module.exports = router;
