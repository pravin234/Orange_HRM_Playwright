import { Config } from "./config.js";

const config = Config.getInstance().get();

export const appUrl = config.baseURL;

export const TestData = {
  username: process.env.ORANGEHRM_USERNAME ?? "Admin",
  password: process.env.ORANGEHRM_PASSWORD ?? "admin123",
  invalidUsername: process.env.ORANGEHRM_INVALID_USERNAME ?? "invalid_user",
  invalidPassword: process.env.ORANGEHRM_INVALID_PASSWORD ?? "invalid_pass",
  expectedPersonalDetailsHeading:
    process.env.ORANGEHRM_PERSONAL_DETAILS_HEADING ?? "Personal Details",
};
