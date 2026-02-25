// مسیر فایل: src/tools/index.ts

// @ts-ignore
//import { getWeather } from "./weather.ts";
// @ts-ignore
import { readFile, writeFile, listFiles, deleteFile } from "./file.ts";

// تمام ابزارهای ایجنت در این شیء جمع می‌شوند
export const tools = {
  //getWeather,
  readFile,
  writeFile,
  listFiles,
  deleteFile,
};

// برای استفاده در امتحانات، ابزارها را به صورت دسته‌بندی‌شده هم اکسپورت می‌کنیم
export const fileTools = {
  readFile,
  writeFile,
  listFiles,
  deleteFile,
};