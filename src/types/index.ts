export type ItemType = 'note' | 'link' | 'webapp';

export interface Item {
  id: string;
  type: ItemType;
  title: string; // Encrypted
  content: string; // Encrypted
  tags: string[];
  categoryId?: string;
  customFields?: Record<string, any>; // Encrypted
  ownerId: string;
  collaborators: string[];
  createdAt: any;
  updatedAt: any;
}

export interface Category {
  id: string;
  name: string; // Encrypted
  ownerId: string;
  collaborators: string[];
  createdAt: any;
}

export interface DecryptedItem extends Omit<Item, 'title' | 'content' | 'customFields'> {
  title: string;
  content: string;
  customFields?: Record<string, any>;
  isDecrypted: boolean;
}

export interface DecryptedCategory extends Omit<Category, 'name'> {
  name: string;
  isDecrypted: boolean;
}

export interface UserSettings {
  language: string;
  darkMode: boolean;
  encryptionKeySet: boolean;
}
