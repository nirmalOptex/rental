import { Request, Response } from "express";
import { AppDataSource } from "../../config/data-source";
import { Item } from "./items.entity";
import { User } from "../users/user.entity";

export class ItemController {
  static itemRepo = AppDataSource.getRepository(Item);
  static userRepo = AppDataSource.getRepository(User);

  // Create item (Owner only)
  static async create(req: Request, res: Response) {
    try {
      const userId = (req as any).userId;
      const owner = await ItemController.userRepo.findOne({
        where: { id: userId },
      });

      if (!owner)
        return res
          .status(404)
          .json({ success: false, message: "User not found" });

      const {
        title,
        description,
        category,
        pricePerDay,
        securityDeposit,
        location,
      } = req.body;

      const item = ItemController.itemRepo.create({
        title,
        description,
        category,
        pricePerDay,
        securityDeposit,
        location,

        owner,
      });

      await ItemController.itemRepo.save(item);

      res.status(201).json({
        success: true,
        data: item,
      });
    } catch (error) {
      res
        .status(500)
        .json({ success: false, message: "Failed to create item", error });
    }
  }

  // Get all active items (public)
  static async getAll(req: Request, res: Response) {
    const items = await ItemController.itemRepo.find({
      where: { isActive: true },
      relations: ["owner"],
    });

    res.json({ success: true, data: items });
  }

  // Get single item by ID
  static async getOne(req: Request, res: Response) {
    const { id } = req.params as any;
    const item = await ItemController.itemRepo.findOne({
      where: { id },
      relations: ["owner"],
    });

    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });

    res.json({ success: true, data: item });
  }

  // Update item (Owner only)
  static async update(req: Request, res: Response) {
    try {
      const { id } = req.params as any;
      const userId = (req as any).userId;
      const item = await ItemController.itemRepo.findOne({
        where: { id },
        relations: ["owner"],
      });

      if (!item)
        return res
          .status(404)
          .json({ success: false, message: "Item not found" });
      if (item.owner.id !== userId)
        return res.status(403).json({ success: false, message: "Forbidden" });

      ItemController.itemRepo.merge(item, req.body);
      await ItemController.itemRepo.save(item);

      res.json({ success: true, data: item });
    } catch (error) {
      res
        .status(500)
        .json({ success: false, message: "Failed to update item", error });
    }
  }

  // Delete item (Owner only)
  static async delete(req: Request, res: Response) {
    try {
      const { id } = req.params   as any;
      const userId = (req as any).userId;
      const item = await ItemController.itemRepo.findOne({
        where: { id },
        relations: ["owner"],
      });

      if (!item)
        return res
          .status(404)
          .json({ success: false, message: "Item not found" });
      if (item.owner.id !== userId)
        return res.status(403).json({ success: false, message: "Forbidden" });

      await ItemController.itemRepo.remove(item);

      res.json({ success: true, message: "Item deleted successfully" });
    } catch (error) {
      res
        .status(500)
        .json({ success: false, message: "Failed to delete item", error });
    }
  }
}
