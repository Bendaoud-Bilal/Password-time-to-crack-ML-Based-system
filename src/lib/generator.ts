export interface GeneratorOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
}

const UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
const NUMBERS = "0123456789";
const SYMBOLS = "!@#$%^&*()_+-=[]{}|;:,.<>?";

export function generatePassword(options: GeneratorOptions): string {
  let chars = "";
  let password = "";
  
  if (options.uppercase) chars += UPPERCASE;
  if (options.lowercase) chars += LOWERCASE;
  if (options.numbers) chars += NUMBERS;
  if (options.symbols) chars += SYMBOLS;
  
  if (chars.length === 0) chars = LOWERCASE;
  
  const required: string[] = [];
  if (options.uppercase) required.push(UPPERCASE[Math.floor(Math.random() * UPPERCASE.length)]);
  if (options.lowercase) required.push(LOWERCASE[Math.floor(Math.random() * LOWERCASE.length)]);
  if (options.numbers) required.push(NUMBERS[Math.floor(Math.random() * NUMBERS.length)]);
  if (options.symbols) required.push(SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]);
  
  for (let i = required.length; i < options.length; i++) {
    password += chars[Math.floor(Math.random() * chars.length)];
  }
  
  const arr = (password + required.join("")).split("");
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  
  return arr.join("").slice(0, options.length);
}
