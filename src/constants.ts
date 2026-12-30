import { MenuItem } from './types';

export const CATEGORIES = ['الكل', 'مشروبات', 'وجبات', 'بيتزا', 'سلطات'];

export const MENU_ITEMS: MenuItem[] = [
  { id: '1', name: 'برجر لحم', category: 'وجبات', price: 25 },
  { id: '2', name: 'بيتزا خضار', category: 'بيتزا', price: 45 },
  { id: '3', name: 'كوكاكولا', category: 'مشروبات', price: 5 },
  { id: '4', name: 'سلطة خضراء', category: 'سلطات', price: 15 },
  { id: '5', name: 'شاورما دجاج', category: 'وجبات', price: 20 },
  { id: '6', name: 'بيتزا بيبيروني', category: 'بيتزا', price: 55 },
  { id: '7', name: 'عصير برتقال', category: 'مشروبات', price: 12 },
  { id: '8', name: 'سلطة سيزر', category: 'سلطات', price: 22 },
];
