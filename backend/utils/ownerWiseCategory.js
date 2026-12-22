let Cat = require("../models/categorySchema");
let SubCat = require("../models/subCategorySchema");

let promiseOwnerCategory = async (id) => {
  // promise start
  let data = await Cat.find({ owner: id }).lean();

  let cat = await Promise.all(
    data.map(async (item) => {
      let allData = await SubCat.find({ parentCategory: item._id });
      return {
        ...item,
        subCategory: allData,
      };
    }),
  );

  return cat;
  // promise end
};

module.exports = promiseOwnerCategory;
