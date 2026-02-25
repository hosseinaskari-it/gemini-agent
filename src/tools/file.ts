// مسیر فایل: src/tools/file.ts

import { tool } from "ai";
import { z } from "zod";
import fs from "fs/promises";
import path from "path";

/**
 * ۱. ابزار خواندن فایل
 */
export const readFile = tool({
  description: "Read the contents of a file at the specified path. Use this to examine file contents.",
  parameters: z.object({
    path: z.string().describe("The path to the file to read"),
  }),
  // @ts-ignore : دور زدن باگ‌های Overload در تایپ‌اسکریپت
  execute: async ({ path }: { path: string }): Promise<string> => {
    try {
      return await fs.readFile(path, "utf-8");
    } catch (error: any) {
      if (error.code === "ENOENT") return `Error: File not found: ${path}`;
      return `Error reading file: ${error.message}`;
    }
  },
});

/**
 * ۲. ابزار نوشتن فایل
 */
export const writeFile = tool({
  description: "Write content to a file at the specified path. Creates the file if it doesn't exist, overwrites if it does.",
  parameters: z.object({
    path: z.string().describe("The path to the file to write"),
    content: z.string().describe("The content to write to the file"),
  }),
  // @ts-ignore
  execute: async ({ path: filePath, content }: { path: string; content: string }): Promise<string> => {
    try {
      const dir = path.dirname(filePath);
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(filePath, content, "utf-8");
      return `Successfully wrote ${content.length} characters to ${filePath}`;
    } catch (error: any) {
      return `Error writing file: ${error.message}`;
    }
  },
});

/**
 * ۳. ابزار دیدن محتویات پوشه‌ها
 */
export const listFiles = tool({
  description: "List all files and directories in the specified directory path.",
  parameters: z.object({
    directory: z.string().describe("The directory path to list contents of").default("."),
  }),
  // @ts-ignore
  execute: async ({ directory }: { directory: string }): Promise<string> => {
    try {
      const entries = await fs.readdir(directory, { withFileTypes: true });
      const items = entries.map((entry) => {
        const type = entry.isDirectory() ? "[dir]" : "[file]";
        return `${type} ${entry.name}`;
      });
      return items.length > 0 ? items.join("\n") : `Directory ${directory} is empty`;
    } catch (error: any) {
      if (error.code === "ENOENT") return `Error: Directory not found: ${directory}`;
      return `Error listing directory: ${error.message}`;
    }
  },
});

/**
 * ۴. ابزار پاک کردن فایل
 */
export const deleteFile = tool({
  description: "Delete a file at the specified path. Use with caution as this is irreversible.",
  parameters: z.object({
    path: z.string().describe("The path to the file to delete"),
  }),
  // @ts-ignore
  execute: async ({ path: filePath }: { path: string }): Promise<string> => {
    try {
      await fs.unlink(filePath);
      return `Successfully deleted ${filePath}`;
    } catch (error: any) {
      if (error.code === "ENOENT") return `Error: File not found: ${filePath}`;
      return `Error deleting file: ${error.message}`;
    }
  },
});