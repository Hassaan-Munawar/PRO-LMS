import { Category } from "../models/category.model.js";

export class CategoryRepository {
  create(payload) {
    return Category.create(payload);
  }

  findActive() {
    return Category.find({ isActive: true }).sort("name");
  }

  findById(id) {
    return Category.findById(id);
  }

  findBySlug(slug) {
    return Category.findOne({ slug });
  }

  save(category) {
    return category.save();
  }

  update(id, payload) {
    return Category.findByIdAndUpdate(id, { $set: payload }, { new: true, runValidators: true });
  }

  delete(id) {
    return Category.findByIdAndDelete(id);
  }
}

export const categoryRepository = new CategoryRepository();
