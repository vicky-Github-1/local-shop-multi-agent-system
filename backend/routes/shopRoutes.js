const express = require("express");
const router = express.Router();
const {
  getShops,
  searchItem,
  updateInventory,
  searchByLocation,
  searchItemByLocation
} = require("../controllers/shopController");

router.get("/", getShops); 
router.get("/search", searchItem); 
router.post("/update", updateInventory); 
router.get("/location", searchByLocation);
router.get("/searchByLocation", searchItemByLocation);

module.exports = router;
