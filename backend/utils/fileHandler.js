const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "../data/shops.json");

exports.saveShops = (data) => {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
};
