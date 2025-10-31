import { Repository } from "@aathiraa/common/dist/utils/Repository";
import { IUser, User } from "../models/user.model";
import { IUserNotification, UserNotification } from "../models/user.notification.modal";
import { IUserNotificationSetting, UserNotificationSetting } from "../models/user.notification.setting.model";
import { INotificationSetting, NotificationSetting } from "../models/notification.setting.model";
import { HttpError } from "@aathiraa/common/dist/middlewares/error.middleware";

export class UserRepository extends Repository<IUser> {
  constructor() {
    super(User, []);
  }

  async userCount(){
    try{
    const userCount:any =await User.countDocuments();
    return userCount;
    }catch(error:any){
      throw new HttpError("database error",error);
    }
  }

  async adminUserCount(id:string){
    try{
    const userCount:any =await User.countDocuments({admin_id:id});
    return userCount;
    }catch(error:any){
      throw new HttpError("database error",error);
    }
  }
}


export class UserNotificationRepository extends Repository<IUserNotification> {
  constructor() {
    super(UserNotification, []);
  }
  async bulkCreate(data: any = []) {
    return await UserNotification.insertMany(data);
  }
  async updateAll(where: { [key: string]: any }, updateData: { [key: string]: any }) {
    return await UserNotification.updateMany(where, updateData);
  }
  async deleteAll(where: any): Promise<{ deletedCount?: number }> {
    return await UserNotification.deleteMany(where);
  }
}
export class UserNotificationSettingsRepository extends Repository<IUserNotificationSetting> {
  constructor() {
    super(UserNotificationSetting, []);
  }
}
export class NotificationSettingRepository extends Repository<INotificationSetting> {
  constructor() {
    super(NotificationSetting, []);
  }
}
