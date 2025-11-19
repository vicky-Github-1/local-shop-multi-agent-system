const shops = require("../data/shops.json");
const { saveShops } = require("../utils/fileHandler");

// Get all shops
exports.getShops = (req, res) => {
  res.json(shops);
};



// Helper for fuzzy match
function fuzzyMatch(text, query) {
  return text.toLowerCase().includes(query.toLowerCase());
}

exports.searchItem = (req, res) => {
  let query = req.query.q?.toLowerCase();
  
  if (!query) return res.status(400).json({ message: "Query missing" });
  query = query.replace(/["']/g, "").toLowerCase();
  const results = [];

  shops.forEach((shop) => {
    shop.inventory.forEach((product) => {
      if (fuzzyMatch(product.item, query)) {
        results.push({
          shopId: shop.id,
          shopName: shop.name,
          location: shop.location,
          item: product.item,
          price: product.price,
          qty: product.qty,
          matchScore: product.item.toLowerCase() === query ? 2 : 1
        });
      }
    });
  });

  // Sort by matchScore + cheapest price
  const sorted = results.sort((a, b) => {
    if (a.matchScore !== b.matchScore) {
      return b.matchScore - a.matchScore;
    }
    return a.price - b.price;  
  });

  res.json({ count: sorted.length, results: sorted });
};


// Update inventory (Shop owner)
exports.updateInventory = (req, res) => {
  let { shopId, item, price, qty } = req.body;

  console.log("Update inventory:", req.body);

  // Convert shopId to number safely
  shopId = Number(shopId);

  const shop = shops.find((s) => s.id === shopId);
  if (!shop) {
    return res.status(404).json({ error: "Shop not found", shopId });
  }

  const existing = shop.inventory.find(
    (i) => i.item.toLowerCase() === item.toLowerCase()
  );

  if (existing) {
    // Only update fields that were sent
    if (price !== undefined) existing.price = price;
    if (qty !== undefined) existing.qty = qty;
  } else {
    // Only include fields that exist
    const newItem = { item };
    if (price !== undefined) newItem.price = price;
    if (qty !== undefined) newItem.qty = qty;

    shop.inventory.push(newItem);
  }

  // Save safely
  saveShops(shops);

  return res.json({
    message: "Inventory updated successfully",
    updatedItem: {
      item,
      price: price !== undefined ? price : existing?.price,
      qty: qty !== undefined ? qty : existing?.qty
    },
    shop
  });
};



exports.searchByLocation = (req, res) => {
  const location = req.query.location?.toLowerCase();
  console.log("Search query:", location);
  if (!location) return res.status(400).json({ message: "Location missing" });

  const filtered = shops.filter((shop) =>
    shop.location.toLowerCase().includes(location)
  );

  res.json(filtered);
};

exports.searchItemByLocation = (req, res) => {
  const item = req.query.item?.toLowerCase();
  const location = req.query.location?.toLowerCase();

  if (!item || !location)
    return res.status(400).json({ message: "Item or location missing" });

  const filtered = shops
    .filter((shop) => shop.location.toLowerCase().includes(location))
    .flatMap((shop) => {
      const list = shop.inventory || [];

      return list
        .filter((i) => i.item.toLowerCase().includes(item))
        .map((i) => ({
          shopId: shop.id,
          shopName: shop.name,
          location: shop.location,
          item: i.item,
          price: i.price,
          qty: i.qty,
        }));
    });

  res.json(filtered);
};
