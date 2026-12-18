import { NextFunction, Request, Response } from "express";
import { Types } from "mongoose";
import { NotificationRepository } from "../../DB/repositories/notification.repository";
import { NotificationTargetEnum, NotificationTypeEnum } from "../../common/enum/notification.enum"; 
import { AppError } from "../../common/utilities/globalErrorHandeling";

interface ICreateNotification {
  sender_id: Types.ObjectId;
  recipient_id: Types.ObjectId;
  type: NotificationTypeEnum;
  target_id: Types.ObjectId;
  target_model: NotificationTargetEnum;
}

/*

3)Notification CRUD (with Seen Mark) : 

           *  Create: Auto-triggered on comment/reply creation (if sender_id != recipient_id).

           *  Read: Fetch user notifications + count where is_seen = false.

           *  Update (Seen): Set is_seen = true for a single notification on click, or all notifications at once.

           *  Delete: Manual delete by user, or auto-delete if the original comment is deleted.



*/

export class NotificationServices {
  private readonly notificationRepo = new NotificationRepository();


  createNotification = async (data: ICreateNotification) => {
    if (data.sender_id.toString() === data.recipient_id.toString()) return null;
    return await this.notificationRepo.model.create({ ...data, is_read: false });
  };


  deleteByTargets = async (targetIds: Types.ObjectId[]) => {
    return await this.notificationRepo.deleteMany({
      filter: { target_id: { $in: targetIds } },
    });
  };


  getAll = async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user!._id;

    const [notifications, unreadCount] = await Promise.all([
      this.notificationRepo.model
        .find({ recipient_id: userId })
        .sort({ createdAt: -1 })
        .populate("sender_id", "name avatar")
        .lean(),
      this.notificationRepo.countUnread(userId),
    ]);

            res.locals.response = {
            statusCode:200,
            data: {unreadCount, notifications}
        };
        next();

  };


  readOne = async (req: Request, res: Response, next: NextFunction) => {
    const notification = await this.notificationRepo.findOneAndUpdate({
      filter: { _id: req.params.id, recipient_id: req.user!._id },
      update: { is_read: true },
    });

    if (!notification) {
      return new AppError("Notification not found",404)
    }

            res.locals.response = {
            statusCode:200,
            data: notification
        };
        next();

  };


  readAll = async (req: Request, res: Response, next: NextFunction) => {
    await this.notificationRepo.markAllAsRead(req.user!._id);

    res.locals.response ={
            statusCode:200,
            message:"Success",       
    };

    next();

  };


  remove = async (req: Request, res: Response, next: NextFunction) => {
    const result = await this.notificationRepo.deleteOneNotification({
      _id: req.params.id,
      recipient_id: req.user!._id,
    });

    if (!result.deletedCount) {
      return res.status(404).json({ message: "Notification not found" });
    }

        res.locals.response ={
            statusCode:200,
            message:"Success",       
    };

    next();
  };
}

export default new NotificationServices();