import { Model, Types } from "mongoose";
import { DBRepository } from "./db.repository";
import NotificationModel, { INotification } from "../models/notification.model";

export class NotificationRepository extends DBRepository<INotification>{
    constructor(public readonly model: Model<INotification> = NotificationModel){
        super(model)
    }

    countUnread = async (recipient_id: Types.ObjectId | string)=> 
        this.model.countDocuments({recipient_id, is_read: false});

    markAllAsRead = async (recipient_id: Types.ObjectId | string)=> 
        this.model.updateMany({recipient_id, is_read: false}, {is_read: true});

    deleteOneNotification = async (filter: object)=> 
        this.model.deleteOne(filter);
}