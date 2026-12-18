import { Router } from "express";
import  NotificationServices  from "./notification.service.js";
import { authentication } from './../../common/middleware/authentication';

export const notificationRouter = Router();

notificationRouter.get("/", authentication, NotificationServices.getAll);
notificationRouter.patch("/read-all", authentication, NotificationServices.readAll); // قبل /:id
notificationRouter.patch("/:id/read", authentication, NotificationServices.readOne);
notificationRouter.delete("/:id", authentication, NotificationServices.remove);

export default notificationRouter;