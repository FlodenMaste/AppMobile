const router = require("express").Router();
const auth = require("../middlewares/auth");
const upload = require("../middlewares/upload");
const c = require("../controllers/user.controller");

router.use(auth);
router.get("/me", c.me);
router.put("/me", c.updateMe);
router.post("/me/photo", upload.single("photo"), c.uploadPhoto);

module.exports = router;
