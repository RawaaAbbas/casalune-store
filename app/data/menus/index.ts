import { lunaBagMenu } from "./luna-bag";
import { newInMenu } from "./new-in";
import { bagsMenu } from "./bags";
import { womenMenu } from "./women";
import { menMenu } from "./men";
import { giftsMenu } from "./gifts";
import { exploreMenu } from "./explore";
import type { Category } from "./types";

export type { Category };

export const megaMenus: Record<string, Category[]> = {
  "The Luna Bag": lunaBagMenu,
  "New In": newInMenu,
  Bags: bagsMenu,
  Women: womenMenu,
  Men: menMenu,
  Gifts: giftsMenu,
  Explore: exploreMenu,
};
